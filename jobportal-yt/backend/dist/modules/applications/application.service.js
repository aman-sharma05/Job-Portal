import { AppError } from "../../shared/errors/app-error.js";
import { Application } from "./models/application.model.js";
import { Job } from "../jobs/models/job.model.js";
import { User } from "../users/models/user.model.js";
import { sendApplicationReceivedEmail, sendApplicationStatusEmail, sendInterviewScheduledEmail } from "../notifications/email.service.js";
export const applyToJob = async (applicantId, jobId) => {
    const [applicant, job] = await Promise.all([
        User.findById(applicantId).select("fullname email role"),
        Job.findById(jobId).populate("created_by", "fullname email")
    ]);
    if (!applicant || applicant.role !== "student") {
        throw new AppError(403, "STUDENT_REQUIRED", "Only student accounts can apply for jobs.");
    }
    if (!job)
        throw new AppError(404, "JOB_NOT_FOUND", "Job not found.");
    if (!job.created_by?.email) {
        throw new AppError(409, "RECRUITER_EMAIL_UNAVAILABLE", "The job recruiter does not have a valid email address.");
    }
    const application = await Application.create({ job: job._id, applicant: applicant._id });
    try {
        job.applications.push(application._id);
        await job.save();
    }
    catch (error) {
        await Application.deleteOne({ _id: application._id });
        throw error;
    }
    try {
        await sendApplicationReceivedEmail(job.created_by, applicant, { title: job.title });
    }
    catch (error) {
        console.error("Application was saved but recruiter notification email failed:", error);
        throw new AppError(502, "APPLICATION_EMAIL_FAILED", "Your application was submitted, but we couldn't email the recruiter. Please don't apply again; contact the recruiter or support.", { applicationCreated: true });
    }
};
export const hasApplied = async (applicantId, jobId) => Boolean(await Application.exists({ job: jobId, applicant: applicantId }));
export const listApplicantApplications = async (applicantId, page) => {
    const filter = { applicant: applicantId };
    const [application, total] = await Promise.all([
        Application.find(filter)
            .populate({ path: "job", populate: { path: "company" } })
            .sort({ createdAt: -1 })
            .skip((page.page - 1) * page.limit)
            .limit(page.limit),
        Application.countDocuments(filter)
    ]);
    return {
        application,
        pagination: {
            ...page,
            total,
            totalPages: Math.ceil(total / page.limit)
        }
    };
};
export const listJobApplicants = async (recruiterId, jobId, page) => {
    const job = await Job.findOne({ _id: jobId, created_by: recruiterId }).populate("company");
    if (!job)
        throw new AppError(404, "JOB_NOT_FOUND", "Job not found.");
    const filter = { job: job._id };
    const [applications, total] = await Promise.all([
        Application.find(filter)
            .populate({
            path: "applicant",
            select: "fullname email phoneNumber profile createdAt"
        })
            .sort({ createdAt: -1 })
            .skip((page.page - 1) * page.limit)
            .limit(page.limit),
        Application.countDocuments(filter)
    ]);
    return {
        job: { ...job.toObject(), applications },
        pagination: {
            ...page,
            total,
            totalPages: Math.ceil(total / page.limit)
        }
    };
};
export const changeApplicationStatus = async (recruiterId, applicationId, status) => {
    const application = await Application.findById(applicationId);
    if (!application)
        throw new AppError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    const [job, recruiter, applicant] = await Promise.all([
        Job.findById(application.job).populate("company", "name"),
        User.findById(recruiterId).select("fullname email role"),
        User.findById(application.applicant).select("fullname email")
    ]);
    if (!job || String(job.created_by) !== recruiterId) {
        throw new AppError(403, "APPLICATION_NOT_OWNED", "You can only update applications for your own jobs.");
    }
    if (!recruiter || recruiter.role !== "recruiter") {
        throw new AppError(403, "RECRUITER_REQUIRED", "Only recruiters can update application statuses.");
    }
    if (!applicant)
        throw new AppError(404, "APPLICANT_NOT_FOUND", "The applicant account was not found.");
    const changed = application.status !== status;
    application.status = status;
    await application.save();
    if (changed && status !== "pending") {
        try {
            await sendApplicationStatusEmail(applicant, recruiter, {
                title: job.title,
                company: job.company
            }, status);
        }
        catch (error) {
            console.error("Application status was updated but candidate notification email failed:", error);
            throw new AppError(502, "STATUS_EMAIL_FAILED", `Status changed to ${status}, but we couldn't email the candidate. Verify email configuration and notify them directly.`, { statusUpdated: true, status });
        }
    }
    return { status };
};
export const scheduleInterview = async (recruiterId, applicationId, input) => {
    const application = await Application.findById(applicationId);
    if (!application)
        throw new AppError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    if (application.status !== "accepted") {
        throw new AppError(409, "APPLICATION_NOT_ACCEPTED", "Accept the application before scheduling an interview.");
    }
    const [job, recruiter, applicant] = await Promise.all([
        Job.findById(application.job).populate("company", "name"),
        User.findById(recruiterId).select("fullname email role"),
        User.findById(application.applicant).select("fullname email")
    ]);
    if (!job || String(job.created_by) !== recruiterId) {
        throw new AppError(403, "APPLICATION_NOT_OWNED", "You can only schedule interviews for applicants to your own jobs.");
    }
    if (!recruiter || recruiter.role !== "recruiter") {
        throw new AppError(403, "RECRUITER_REQUIRED", "Only recruiters can schedule interviews.");
    }
    if (!applicant)
        throw new AppError(404, "APPLICANT_NOT_FOUND", "The applicant account was not found.");
    const interview = {
        scheduledAt: new Date(input.scheduledAt),
        timeZone: input.timeZone,
        mode: input.mode,
        location: input.location,
        notes: input.notes,
        scheduledBy: recruiter._id,
        updatedAt: new Date()
    };
    application.interview = interview;
    await application.save();
    const formattedDate = new Intl.DateTimeFormat("en-IN", {
        dateStyle: "full",
        timeStyle: "short",
        timeZone: input.timeZone
    }).format(interview.scheduledAt);
    try {
        await sendInterviewScheduledEmail(applicant, recruiter, {
            title: job.title,
            company: job.company
        }, interview, formattedDate);
    }
    catch (error) {
        console.error("Interview was saved but candidate notification email failed:", error);
        throw new AppError(502, "INTERVIEW_EMAIL_FAILED", "The interview was saved, but we couldn't email the candidate. Verify email configuration and notify them directly.", { interviewScheduled: true, interview });
    }
    return interview;
};
//# sourceMappingURL=application.service.js.map