import { z } from "zod";
const companyIdParamsSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const websiteSchema = z.string().trim().max(2048).refine((value) => {
    if (!value)
        return true;
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:";
    }
    catch {
        return false;
    }
}, "Enter a valid website URL.");
export const createCompanyRequestSchema = z.object({
    body: z.object({ companyName: z.string().trim().min(2).max(120) }).strict(),
    params: z.object({}).strict(),
    query: z.object({}).strict()
});
export const companyIdRequestSchema = z.object({
    body: z.object({}).strict(),
    params: companyIdParamsSchema,
    query: z.object({}).strict()
});
export const updateCompanyRequestSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2).max(120),
        description: z.string().trim().max(1000).optional().default(""),
        website: websiteSchema.optional().default(""),
        location: z.string().trim().max(200).optional().default("")
    }).strict(),
    params: companyIdParamsSchema,
    query: z.object({}).strict()
});
//# sourceMappingURL=company.validation.schema.js.map