import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import { User } from "../models/user.model.js";
import mongoose from "mongoose";
import type { FilterQuery } from "mongoose";
import type { ApiRequest, ApiResponse } from "../types/http.js";
import type { JobRecord } from "../types/models.js";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getQueryValues = (value: unknown) => {
    const values = Array.isArray(value) ? value : [value];
    return values
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 20);
};

const getPagination = (query: { page?: unknown; limit?: unknown }) => {
    const pageValue = typeof query.page === "string" ? query.page : "";
    const limitValue = typeof query.limit === "string" ? query.limit : "";
    const page = Math.max(1, Number.parseInt(pageValue, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(limitValue, 10) || 100));
    return { page, limit, skip: (page - 1) * limit };
};

export const postJob = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const { title, description, requirements, salaryMinLpa, salaryMaxLpa, location, jobType, experienceLevel, position, companyId } = req.body;
        const cleanTitle = typeof title === "string" ? title.trim() : "";
        const cleanDescription = typeof description === "string" ? description.trim() : "";
        const cleanLocation = typeof location === "string" ? location.trim() : "";
        const cleanRequirements = Array.isArray(requirements)
            ? requirements.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean)
            : typeof requirements === "string"
                ? requirements.split(",").map((item) => item.trim()).filter(Boolean)
                : [];
        const salaryValueLpa = Number(salaryMinLpa);
        const hasSalaryMax = salaryMaxLpa !== undefined && salaryMaxLpa !== null && salaryMaxLpa !== "";
        const salaryMaxValueLpa = hasSalaryMax ? Number(salaryMaxLpa) : undefined;
        const experienceValue = Number(experienceLevel);
        const positionValue = Number(position);
        const isNumericValue = (value: unknown) => typeof value === "number" ||
            (typeof value === "string" && value.trim() !== "");

        if (typeof title !== "string" || typeof description !== "string" || typeof location !== "string" ||
            typeof jobType !== "string" || typeof companyId !== "string" ||
            !isNumericValue(salaryMinLpa) || (hasSalaryMax && !isNumericValue(salaryMaxLpa)) ||
            !isNumericValue(experienceLevel) || !isNumericValue(position) ||
            (Array.isArray(requirements) && requirements.some((item) => typeof item !== "string")) ||
            !cleanTitle || !cleanDescription || !cleanLocation || !jobType || !companyId ||
            salaryMinLpa === "" || salaryMinLpa === undefined || experienceLevel === "" || experienceLevel === undefined ||
            position === "" || position === undefined) {
            return res.status(400).json({
                message: "Complete all required job fields.",
                success: false
            });
        }
        if (cleanTitle.length < 3 || cleanTitle.length > 100 ||
            cleanDescription.length < 20 || cleanDescription.length > 10000 ||
            cleanLocation.length > 100 || cleanRequirements.some((item) => item.length > 100) ||
            cleanRequirements.length > 30) {
            return res.status(400).json({
                message: "Some job fields are outside the allowed length or requirements limit.",
                success: false
            });
        }
        if (!Number.isFinite(salaryValueLpa) || salaryValueLpa < 0 || salaryValueLpa > 1000 ||
            (salaryMaxValueLpa !== undefined && (!Number.isFinite(salaryMaxValueLpa) ||
                salaryMaxValueLpa < salaryValueLpa || salaryMaxValueLpa > 1000)) ||
            !Number.isFinite(experienceValue) || experienceValue < 0 || experienceValue > 60 ||
            !Number.isInteger(positionValue) || positionValue < 1 || positionValue > 10000 ||
            !["Full-time", "Part-time", "Contract", "Internship", "Temporary"].includes(jobType)) {
            return res.status(400).json({
                message: "Enter a valid salary in LPA (with an optional maximum not below the minimum), experience, opening count, and employment type.",
                success: false
            });
        }
        if (!mongoose.Types.ObjectId.isValid(companyId)) {
            return res.status(400).json({ message: "Select a valid company.", success: false });
        }

        const user = await User.findById(req.id).select("role");
        if (!user || user.role !== "recruiter") {
            return res.status(403).json({ message: "Only recruiters can post jobs.", success: false });
        }
        const company = await Company.findOne({ _id: companyId, userId: req.id });
        if (!company) {
            return res.status(400).json({ message: "Select a company you manage.", success: false });
        }

        const job = await Job.create({
            title: cleanTitle,
            description: cleanDescription,
            requirements: cleanRequirements,
            salary: Number((salaryValueLpa * 100000 / 12).toFixed(2)),
            ...(salaryMaxValueLpa !== undefined
                ? { salaryMax: Number((salaryMaxValueLpa * 100000 / 12).toFixed(2)) }
                : {}),
            location: cleanLocation,
            jobType,
            experienceLevel: experienceValue,
            position: positionValue,
            company: companyId,
            created_by: req.id
        });
        return res.status(201).json({
            message: "New job created successfully.",
            job,
            success: true
        });
    } catch (error) {
        console.error("Unable to create job:", error);
        if (error instanceof Error && (error.name === "ValidationError" || error.name === "CastError")) {
            return res.status(400).json({ message: error.message, success: false });
        }
        return res.status(500).json({ message: "Unable to create the job right now.", success: false });
    }
}

export const getAllJobs = async (req: ApiRequest<Record<string, unknown>, {
    page?: string;
    limit?: string;
    keyword?: string;
    location?: string | string[];
    jobType?: string | string[];
    salaryRange?: string;
}>, res: ApiResponse) => {
    try {
        const { page, limit, skip } = getPagination(req.query);
        const keyword = typeof req.query.keyword === "string" ? req.query.keyword.trim().slice(0, 100) : "";
        const conditions: FilterQuery<JobRecord>[] = [];
        if (keyword) {
            const escapedKeyword = escapeRegex(keyword);
            const matchingCompanies = await Company.find({
                name: { $regex: escapedKeyword, $options: "i" }
            }).select("_id").lean();
            conditions.push({
                $or: [
                    { title: { $regex: escapedKeyword, $options: "i" } },
                    { description: { $regex: escapedKeyword, $options: "i" } },
                    { location: { $regex: escapedKeyword, $options: "i" } },
                    { jobType: { $regex: escapedKeyword, $options: "i" } },
                    { requirements: { $regex: escapedKeyword, $options: "i" } },
                    ...(matchingCompanies.length ? [{ company: { $in: matchingCompanies.map(({ _id }) => _id) } }] : [])
                ]
            });
        }

        const locations = getQueryValues(req.query.location);
        const jobTypes = getQueryValues(req.query.jobType);
        if (locations.length) conditions.push({ location: { $in: locations } });
        if (jobTypes.length) conditions.push({ jobType: { $in: jobTypes } });

        const fiveLpaMonthly = 500000 / 12;
        const tenLpaMonthly = 1000000 / 12;
        if (req.query.salaryRange === "under5lpa") conditions.push({ salary: { $lt: fiveLpaMonthly } });
        if (req.query.salaryRange === "5to10lpa") {
            conditions.push({
                salary: { $lt: tenLpaMonthly },
                $or: [{ salary: { $gte: fiveLpaMonthly } }, { salaryMax: { $gte: fiveLpaMonthly } }]
            });
        }
        if (req.query.salaryRange === "10lplus") {
            conditions.push({ $or: [{ salary: { $gte: tenLpaMonthly } }, { salaryMax: { $gte: tenLpaMonthly } }] });
        }

        const query: FilterQuery<JobRecord> = conditions.length ? { $and: conditions } : {};
        const [jobs, totalJobs] = await Promise.all([
            Job.find(query).populate({ path: "company" }).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Job.countDocuments(query)
        ]);
        return res.status(200).json({
            jobs,
            pagination: { currentPage: page, totalPages: Math.ceil(totalJobs / limit), totalJobs, limit },
            success: true
        })
    } catch (error) {
        console.error("Unable to fetch jobs:", error);
        return res.status(500).json({ message: "Unable to load jobs right now.", success: false });
    }
}

export const getJobById = async (req: ApiRequest, res: ApiResponse) => {
    try {
        const jobId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({ message: "Invalid job id.", success: false });
        }
        const job = await Job.findById(jobId).populate({ path: "company" });
        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            })
        };
        return res.status(200).json({ job, success: true });
    } catch (error) {
        console.error("Unable to fetch job:", error);
        return res.status(500).json({ message: "Unable to load this job right now.", success: false });
    }
}

export const getAdminJobs = async (req: ApiRequest<Record<string, unknown>, { page?: string; limit?: string }>, res: ApiResponse) => {
    try {
        const adminId = req.id;
        const query = { created_by: adminId };
        const { page, limit, skip } = getPagination(req.query);
        const [jobs, totalJobs] = await Promise.all([
            Job.find(query).populate({ path: "company" }).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Job.countDocuments(query)
        ]);
        return res.status(200).json({
            jobs,
            pagination: { currentPage: page, totalPages: Math.ceil(totalJobs / limit), totalJobs, limit },
            success: true
        })
    } catch (error) {
        console.error("Unable to fetch recruiter jobs:", error);
        return res.status(500).json({ message: "Unable to load your jobs right now.", success: false });
    }
}
