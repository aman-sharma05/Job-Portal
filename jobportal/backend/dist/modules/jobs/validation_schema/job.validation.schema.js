import { z } from "zod";
import { jobTypes } from "../constants/job-type.constant.js";
const jobIdParams = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const numericInput = z.union([
    z.number(),
    z.string().trim().min(1).regex(/^\d+(?:\.\d+)?$/)
]).transform(Number);
const integerQueryInput = z.union([
    z.number(),
    z.string().trim().min(1).regex(/^\d+$/)
]).transform(Number);
export const createJobRequestSchema = z.object({
    body: z.object({
        title: z.string().trim().min(3).max(100),
        description: z.string().trim().min(20).max(10000),
        requirements: z.union([
            z.array(z.string().trim().min(1).max(100)).max(30),
            z.string().max(3000).transform((value) => value.split(",").map((item) => item.trim()).filter(Boolean))
                .pipe(z.array(z.string().min(1).max(100)).max(30))
        ]).default([]),
        salary: numericInput.pipe(z.number().int().min(0).max(10000000)),
        location: z.string().trim().min(1).max(100),
        jobType: z.enum(jobTypes),
        experienceLevel: numericInput.pipe(z.number().min(0).max(60)),
        position: numericInput.pipe(z.number().int().min(1).max(10000)),
        companyId: z.string().regex(/^[a-f\d]{24}$/i)
    }).strict(),
    params: z.object({}).strict(),
    query: z.object({}).strict()
});
export const getJobsRequestSchema = z.object({
    body: z.object({}).strict(),
    params: z.object({}).strict(),
    query: z.object({
        keyword: z.string().trim().max(100).optional().default(""),
        location: z.string().trim().max(100).optional().default(""),
        jobType: z.enum(jobTypes).optional(),
        salaryMin: numericInput.pipe(z.number().min(0).max(10000000)).optional(),
        salaryMax: numericInput.pipe(z.number().min(0).max(10000000)).optional(),
        page: integerQueryInput.pipe(z.number().int().min(1)).optional().default(1),
        limit: integerQueryInput.pipe(z.number().int().min(1).max(100)).optional().default(100),
        sort: z.enum(["newest", "oldest"]).optional().default("newest")
    }).strict()
}).superRefine(({ query }, context) => {
    if (query.salaryMin !== undefined && query.salaryMax !== undefined && query.salaryMin > query.salaryMax) {
        context.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["query", "salaryMax"],
            message: "Maximum salary must be greater than or equal to minimum salary."
        });
    }
});
export const jobIdRequestSchema = z.object({
    body: z.object({}).strict(),
    params: jobIdParams,
    query: z.object({}).strict()
});
//# sourceMappingURL=job.validation.schema.js.map