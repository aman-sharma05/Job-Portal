import { z } from "zod";
export const updateProfileRequestSchema = z.object({
    body: z.object({
        fullname: z.string().trim().min(2).max(100).optional(),
        email: z.string().trim().toLowerCase().email().max(254).optional(),
        phoneNumber: z.string().trim().regex(/^\+?[0-9]{7,15}$/).optional(),
        bio: z.string().trim().max(500).optional(),
        skills: z.union([
            z.string().max(2000),
            z.array(z.string().trim().min(1).max(50)).max(30)
        ]).optional()
    }).strict(),
    params: z.object({}).strict(),
    query: z.object({}).strict()
});
//# sourceMappingURL=user.validation.schema.js.map