import { z } from "zod";
import { userRoles } from "../../users/constants/user-role.constant.js";
const emailSchema = z.string().trim().toLowerCase().email().max(254);
const passwordSchema = z.string().min(8).max(128);
export const registerRequestSchema = z.object({
    body: z.object({
        fullname: z.string().trim().min(2).max(100),
        email: emailSchema,
        phoneNumber: z.string().trim().regex(/^\+?[0-9]{7,15}$/),
        password: passwordSchema,
        role: z.enum(userRoles)
    }).strict(),
    params: z.object({}).strict(),
    query: z.object({}).strict()
});
export const loginRequestSchema = z.object({
    body: z.object({
        email: emailSchema,
        password: z.string().min(1).max(128),
        role: z.enum(userRoles)
    }).strict(),
    params: z.object({}).strict(),
    query: z.object({}).strict()
});
export const forgotPasswordRequestSchema = z.object({
    body: z.object({ email: emailSchema }).strict(),
    params: z.object({}).strict(),
    query: z.object({}).strict()
});
export const resetPasswordRequestSchema = z.object({
    body: z.object({ password: passwordSchema }).strict(),
    params: z.object({ token: z.string().min(32).max(256) }).strict(),
    query: z.object({}).strict()
});
//# sourceMappingURL=auth.validation.schema.js.map