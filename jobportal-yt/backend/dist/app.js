import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { randomUUID } from "node:crypto";
import { config } from "./config/env.js";
import { errorHandler } from "./shared/middleware/error-handler.js";
import { notFoundHandler } from "./shared/middleware/not-found.js";
import { AppError } from "./shared/errors/app-error.js";
import mongoose from "mongoose";
import { applicationRouter, authRouter, companyRouter, jobRouter, userRouter } from "./modules/index.js";
export const createApp = () => {
    const app = express();
    app.disable("x-powered-by");
    app.use((request, response, next) => {
        const requestId = randomUUID();
        const startedAt = Date.now();
        response.locals.requestId = requestId;
        response.setHeader("x-request-id", requestId);
        response.on("finish", () => {
            console.info(JSON.stringify({
                requestId,
                method: request.method,
                path: request.path,
                statusCode: response.statusCode,
                durationMs: Date.now() - startedAt
            }));
        });
        next();
    });
    app.use(helmet());
    app.use(cors({
        origin(origin, callback) {
            if (!origin || config.allowedOrigins.includes(origin)) {
                callback(null, true);
                return;
            }
            callback(new AppError(403, "ORIGIN_NOT_ALLOWED", "This origin is not allowed."));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type"]
    }));
    app.use((request, _response, next) => {
        const origin = request.get("origin");
        const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);
        if (isMutation && origin && !config.allowedOrigins.includes(origin)) {
            next(new AppError(403, "ORIGIN_NOT_ALLOWED", "This origin is not allowed."));
            return;
        }
        next();
    });
    app.use(express.json({ limit: "1mb" }));
    app.use(express.urlencoded({ extended: false, limit: "100kb" }));
    app.use(cookieParser());
    const authLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 10,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: {
            success: false,
            message: "Too many authentication attempts. Please try again later.",
            error: { code: "RATE_LIMITED" }
        }
    });
    app.use("/api/v1/user/login", authLimiter);
    app.use("/api/v1/user/register", authLimiter);
    app.use("/api/v1/user/forgot-password", authLimiter);
    app.use("/api/v1/user/reset-password", authLimiter);
    app.get("/api/v1/health", (_request, response) => {
        const isDatabaseConnected = mongoose.connection.readyState === 1;
        response.status(isDatabaseConnected ? 200 : 503).json({
            success: isDatabaseConnected,
            message: isDatabaseConnected ? "Service is healthy." : "Database is unavailable."
        });
    });
    app.use("/api/v1/user", authRouter);
    app.use("/api/v1/user", userRouter);
    app.use("/api/v1/company", companyRouter);
    app.use("/api/v1/job", jobRouter);
    app.use("/api/v1/application", applicationRouter);
    return app;
};
export const installErrorHandlers = (app) => {
    app.use(notFoundHandler);
    app.use(errorHandler);
};
//# sourceMappingURL=app.js.map