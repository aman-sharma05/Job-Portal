import { AppError } from "../../shared/errors/app-error.js";
import { Company } from "../companies/models/company.model.js";
import { Job } from "./models/job.model.js";
import { User } from "../users/models/user.model.js";
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const buildJobFilter = async (query, recruiterId) => {
    const filter = {};
    if (recruiterId)
        filter.created_by = recruiterId;
    if (query.keyword) {
        const expression = new RegExp(escapeRegex(query.keyword), "i");
        const matchingCompanies = await Company.find({ name: expression }).select("_id").lean();
        filter.$or = [
            { title: expression },
            { description: expression },
            { location: expression },
            { company: { $in: matchingCompanies.map((company) => company._id) } }
        ];
    }
    if (query.location)
        filter.location = new RegExp(escapeRegex(query.location), "i");
    if (query.jobType)
        filter.jobType = query.jobType;
    if (query.salaryMin !== undefined || query.salaryMax !== undefined) {
        filter.salary = {
            ...(query.salaryMin !== undefined ? { $gte: query.salaryMin } : {}),
            ...(query.salaryMax !== undefined ? { $lte: query.salaryMax } : {})
        };
    }
    return filter;
};
const getPage = async (filter, query) => {
    const sortDirection = query.sort === "oldest" ? 1 : -1;
    const skip = (query.page - 1) * query.limit;
    const [jobs, total] = await Promise.all([
        Job.find(filter)
            .populate("company")
            .sort({ createdAt: sortDirection })
            .skip(skip)
            .limit(query.limit),
        Job.countDocuments(filter)
    ]);
    return {
        jobs,
        pagination: {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit)
        }
    };
};
export const createJob = async (recruiterId, input) => {
    const recruiter = await User.findById(recruiterId).select("role");
    if (!recruiter || recruiter.role !== "recruiter") {
        throw new AppError(403, "RECRUITER_REQUIRED", "Only recruiters can post jobs.");
    }
    const company = await Company.findOne({ _id: input.companyId, userId: recruiterId });
    if (!company)
        throw new AppError(400, "INVALID_COMPANY", "Select a company you manage.");
    return Job.create({
        ...input,
        company: company._id,
        created_by: recruiter._id
    });
};
export const listJobs = async (query) => getPage(await buildJobFilter(query), query);
export const listRecruiterJobs = async (recruiterId, query) => {
    const recruiter = await User.findById(recruiterId).select("role");
    if (!recruiter || recruiter.role !== "recruiter") {
        throw new AppError(403, "RECRUITER_REQUIRED", "Only recruiters can view recruiter jobs.");
    }
    return getPage(await buildJobFilter(query, recruiterId), query);
};
export const getJob = async (jobId) => {
    const job = await Job.findById(jobId).populate("company");
    if (!job)
        throw new AppError(404, "JOB_NOT_FOUND", "Job not found.");
    return job;
};
//# sourceMappingURL=job.service.js.map