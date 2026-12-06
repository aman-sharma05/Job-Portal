import "dotenv/config";
import { z } from "zod";
const optionalEmailSettings = z.object({
    EMAIL_HOST: z.string().trim().min(1).optional(),
    EMAIL_PORT: z.coerce.number().int().min(1).max(65535).default(587),
    EMAIL_SECURE: z.enum(["true", "false"]).default("false"),
    EMAIL_USER: z.string().trim().min(1).optional(),
    EMAIL_PASSWORD: z.string().min(1).optional(),
    EMAIL_FROM: z.string().trim().min(1).optional()
}).superRefine((value, context) => {
    const hasAnyEmailSetting = Boolean(value.EMAIL_HOST || value.EMAIL_USER || value.EMAIL_PASSWORD);
    const hasAllRequiredSettings = Boolean(value.EMAIL_HOST && value.EMAIL_USER && value.EMAIL_PASSWORD);
    if (hasAnyEmailSetting && !hasAllRequiredSettings) {
        context.addIssue({
            code: z.ZodIssueCode.custom,
            message: "EMAIL_HOST, EMAIL_USER, and EMAIL_PASSWORD must be configured together."
        });
    }
});
const environmentSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(8000),
    MONGO_URI: z.string().trim().min(1),
    SECRET_KEY: z.string().min(32),
    CLOUD_NAME: z.string().trim().min(1),
    API_KEY: z.string().trim().min(1),
    API_SECRET: z.string().min(1),
    FRONTEND_ORIGINS: z.string().default("http://localhost:5173"),
    CLIENT_URL: z.string().url().default("http://localhost:5173")
}).and(optionalEmailSettings);
const parsedEnvironment = environmentSchema.safeParse(process.env);
if (!parsedEnvironment.success) {
    const errors = parsedEnvironment.error.issues
        .map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`)
        .join("\n");
    throw new Error(`Invalid backend environment configuration:\n${errors}`);
}
const values = parsedEnvironment.data;
const allowedOrigins = values.FRONTEND_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean);
export const config = {
    nodeEnv: values.NODE_ENV,
    port: values.PORT,
    mongoUri: values.MONGO_URI,
    secretKey: values.SECRET_KEY,
    clientUrl: values.CLIENT_URL,
    allowedOrigins,
    cloudinary: {
        cloudName: values.CLOUD_NAME,
        apiKey: values.API_KEY,
        apiSecret: values.API_SECRET
    },
    email: {
        host: values.EMAIL_HOST,
        port: values.EMAIL_PORT,
        secure: values.EMAIL_SECURE === "true",
        user: values.EMAIL_USER,
        password: values.EMAIL_PASSWORD,
        from: values.EMAIL_FROM
    }
};
//# sourceMappingURL=env.js.map