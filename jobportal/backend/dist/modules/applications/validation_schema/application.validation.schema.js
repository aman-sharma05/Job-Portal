import { z } from "zod";
import { applicationStatuses } from "../constants/application-status.constant.js";
const idParams = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const noBody = z.object({}).strict();
const noQuery = z.object({}).strict();
const paginationQuery = z.object({
    page: z.union([z.number(), z.string().trim().min(1).regex(/^\d+$/)])
        .transform(Number).pipe(z.number().int().min(1)).optional().default(1),
    limit: z.union([z.number(), z.string().trim().min(1).regex(/^\d+$/)])
        .transform(Number).pipe(z.number().int().min(1).max(100)).optional().default(20)
}).strict();
export const applicationIdRequestSchema = z.object({
    body: noBody,
    params: idParams,
    query: noQuery
});
export const applicationListRequestSchema = z.object({
    body: noBody,
    params: z.object({}).strict(),
    query: paginationQuery
});
export const applicantsRequestSchema = z.object({
    body: noBody,
    params: idParams,
    query: paginationQuery
});
export const updateApplicationStatusRequestSchema = z.object({
    body: z.object({ status: z.enum(applicationStatuses) }).strict(),
    params: idParams,
    query: noQuery
});
const validTimeZone = (timeZone) => {
    try {
        new Intl.DateTimeFormat("en", { timeZone });
        return true;
    }
    catch {
        return false;
    }
};
export const scheduleInterviewRequestSchema = z.object({
    body: z.object({
        scheduledAt: z.string().datetime().refine((value) => new Date(value).getTime() > Date.now(), "Interview time must be in the future."),
        timeZone: z.string().trim().min(1).max(100).refine(validTimeZone, "Enter a valid time zone."),
        mode: z.enum(["online", "in_person"]),
        location: z.string().trim().min(1).max(500),
        notes: z.string().trim().max(1000).optional().default("")
    }).strict(),
    params: idParams,
    query: noQuery
}).superRefine(({ body }, context) => {
    if (body.mode === "online") {
        try {
            if (new URL(body.location).protocol !== "https:")
                throw new Error();
        }
        catch {
            context.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["body", "location"],
                message: "Online interview links must be valid HTTPS URLs."
            });
        }
    }
});
//# sourceMappingURL=application.validation.schema.js.map