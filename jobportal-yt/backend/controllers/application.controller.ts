import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import mongoose from "mongoose";
import type { ApiRequest, ApiResponse } from "../types/http.js";
import type { ApplicationStatus, InterviewMode } from "../types/models.js";
import type { JobRecord } from "../types/models.js";

type PopulatedApplication = { job: Pick<JobRecord, "created_by"> };

export const applyJob = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const userId = req.id;
        const jobId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({ message: "Invalid job id.", success: false });
        }
        const user = await User.findById(userId).select("role");
        if (!user || user.role !== "student") {
            return res.status(403).json({ message: "Only student accounts can apply for jobs.", success: false });
        }
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: "Job not found.", success: false });
        }
        const existingApplication = await Application.findOne({ job: jobId, applicant: userId });
        if (existingApplication) {
            return res.status(409).json({ message: "You have already applied for this job.", success: false });
        }

        const newApplication = await Application.create({
            job: jobId,
            applicant: userId,
        });
        job.applications.push(newApplication._id);
        await job.save();
        return res.status(201).json({
            message: "Job applied successfully.",
            success: true
        });
    } catch (error) {
        console.error("Unable to submit job application:", error);
        if (error instanceof Error && "code" in error && error.code === 11000) {
            return res.status(409).json({ message: "You have already applied for this job.", success: false });
        }
        return res.status(500).json({ message: "Unable to submit your application right now.", success: false });
    }
};

export const checkApplication = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const jobId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({ message: "Invalid job id.", success: false });
        }
        const application = await Application.exists({ job: jobId, applicant: req.id });
        return res.status(200).json({ applied: Boolean(application), success: true });
    } catch (error) {
        console.error("Unable to check application status:", error);
        return res.status(500).json({ message: "Unable to check application status.", success: false });
    }
};
export const getAppliedJobs = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const userId = req.id;
        const user = await User.findById(userId).select("role");
        if (!user || user.role !== "student") {
            return res.status(403).json({ message: "Only student accounts can view applied jobs.", success: false });
        }
        const application = await Application.find({applicant:userId}).sort({createdAt:-1}).populate({
            path:'job',
            options:{sort:{createdAt:-1}},
            populate:{
                path:'company',
                options:{sort:{createdAt:-1}},
            }
        });
        if(!application){
            return res.status(404).json({
                message:"No Applications",
                success:false
            })
        };
        return res.status(200).json({
            application,
            success:true
        })
    } catch (error) {
        console.error("Unable to fetch applied jobs:", error);
        return res.status(500).json({ message: "Unable to load your applications.", success: false });
    }
}

export const getApplicants = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const jobId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({ message: "Invalid job id.", success: false });
        }
        const user = await User.findById(req.id).select("role");
        if (!user || user.role !== "recruiter") {
            return res.status(403).json({ message: "Only recruiters can view applicants.", success: false });
        }
        const job = await Job.findOne({ _id: jobId, created_by: req.id }).populate({
            path:'applications',
            options:{sort:{createdAt:-1}},
            populate:{
                path:'applicant',
                select:'fullname email phoneNumber profile createdAt'
            }
        });
        if(!job){
            return res.status(404).json({
                message:'Job not found.',
                success:false
            })
        };
        return res.status(200).json({
            job, 
            success:true
        });
    } catch (error) {
        console.error("Unable to fetch job applicants:", error);
        return res.status(500).json({ message: "Unable to load applicants.", success: false });
    }
}
export const updateStatus = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const {status} = req.body;
        const applicationId = req.params.id;
        if(typeof status !== "string" || !["pending", "accepted", "rejected"].includes(status.toLowerCase())){
            return res.status(400).json({
                message:'Choose a valid application status.',
                success:false
            })
        };
        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({ message: "Invalid application id.", success: false });
        }
        const user = await User.findById(req.id).select("role");
        if (!user || user.role !== "recruiter") {
            return res.status(403).json({ message: "Only recruiters can update application statuses.", success: false });
        }

        const application = await Application.findById(applicationId)
            .populate<PopulatedApplication>("job", "created_by");
        if(!application){
            return res.status(404).json({
                message:"Application not found.",
                success:false
            })
        };
        if (!application.job || String(application.job.created_by) !== String(req.id)) {
            return res.status(403).json({ message: "You can only update applications for your own jobs.", success: false });
        }

        const normalizedStatus = status.toLowerCase() as ApplicationStatus;
        application.status = normalizedStatus;
        await application.save();

        return res.status(200).json({
            message:"Status updated successfully.",
            success:true,
            status:normalizedStatus
        });

    } catch (error) {
        console.error("Unable to update application status:", error);
        return res.status(500).json({ message: "Unable to update application status.", success: false });
    }
}

export const scheduleInterview = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const applicationId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({ message: "Invalid application id.", success: false });
        }

        const scheduledAt = typeof req.body.scheduledAt === "string" ? new Date(req.body.scheduledAt) : null;
        const timeZone = typeof req.body.timeZone === "string" ? req.body.timeZone.trim() : "";
        const mode = req.body.mode;
        const location = typeof req.body.location === "string" ? req.body.location.trim() : "";
        const notes = typeof req.body.notes === "string" ? req.body.notes.trim() : "";
        if (!scheduledAt || Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date() ||
            typeof mode !== "string" || !["online", "in_person"].includes(mode) || !location || location.length > 500 ||
            notes.length > 1000 || !timeZone || timeZone.length > 100) {
            return res.status(400).json({ message: "Enter a future interview date, valid format, location, and time zone.", success: false });
        }
        try {
            new Intl.DateTimeFormat("en", { timeZone }).format(scheduledAt);
        } catch {
            return res.status(400).json({ message: "Enter a valid time zone.", success: false });
        }
        if (mode === "online") {
            let meetingUrl;
            try {
                meetingUrl = new URL(location);
            } catch {
                return res.status(400).json({ message: "Enter a valid HTTPS meeting link.", success: false });
            }
            if (meetingUrl.protocol !== "https:") {
                return res.status(400).json({ message: "Online interview links must use HTTPS.", success: false });
            }
        }

        const recruiter = await User.findById(req.id).select("role");
        if (!recruiter || recruiter.role !== "recruiter") {
            return res.status(403).json({ message: "Only recruiters can schedule interviews.", success: false });
        }
        const application = await Application.findById(applicationId)
            .populate<PopulatedApplication>("job", "created_by");
        if (!application) {
            return res.status(404).json({ message: "Application not found.", success: false });
        }
        if (!application.job || String(application.job.created_by) !== String(req.id)) {
            return res.status(403).json({ message: "You can only schedule interviews for applicants to your own jobs.", success: false });
        }
        if (application.status !== "accepted") {
            return res.status(409).json({ message: "Accept the application before scheduling an interview.", success: false });
        }

        const interview = {
            scheduledAt,
            timeZone,
            mode: mode as InterviewMode,
            location,
            ...(notes ? { notes } : {}),
        };
        application.interview = {
            ...interview,
            scheduledBy: new mongoose.Types.ObjectId(req.id),
            updatedAt: new Date()
        };
        await application.save();

        return res.status(200).json({
            message: "Interview scheduled.",
            success: true,
            interview: application.interview
        });
    } catch (error) {
        console.error("Unable to schedule interview:", error);
        if (error instanceof Error && error.name === "ValidationError") {
            return res.status(400).json({ message: error.message, success: false });
        }
        return res.status(500).json({ message: "Unable to schedule the interview.", success: false });
    }
};