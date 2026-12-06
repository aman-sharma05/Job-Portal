import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "../errors/app-error.js";
import { config } from "../../config/env.js";
export const errorHandler = (error, _request, response, _next) => {
    if (error instanceof AppError) {
        response.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: { code: error.code, details: error.details },
            requestId: response.locals.requestId
        });
        return;
    }
    if (error instanceof ZodError) {
        response.status(400).json({
            success: false,
            message: "Request validation failed.",
            error: {
                code: "VALIDATION_ERROR",
                details: error.issues.map((issue) => ({
                    path: issue.path.join("."),
                    message: issue.message
                }))
            },
            requestId: response.locals.requestId
        });
        return;
    }
    if (error instanceof multer.MulterError) {
        response.status(400).json({
            success: false,
            message: error.code === "LIMIT_FILE_SIZE" ? "File must be 5 MB or smaller." : error.message,
            error: { code: error.code },
            requestId: response.locals.requestId
        });
        return;
    }
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
        response.status(400).json({
            success: false,
            message: "The submitted data is invalid.",
            error: { code: "DATABASE_VALIDATION_ERROR" },
            requestId: response.locals.requestId
        });
        return;
    }
    if (error && typeof error === "object" && "type" in error && error.type === "entity.too.large") {
        response.status(413).json({
            success: false,
            message: "Request body is too large.",
            error: { code: "REQUEST_TOO_LARGE" },
            requestId: response.locals.requestId
        });
        return;
    }
    if (error instanceof SyntaxError && "status" in error && error.status === 400) {
        response.status(400).json({
            success: false,
            message: "Request body contains invalid JSON.",
            error: { code: "INVALID_JSON" },
            requestId: response.locals.requestId
        });
        return;
    }
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
        response.status(409).json({
            success: false,
            message: "A record with the submitted unique value already exists.",
            error: { code: "DUPLICATE_RECORD" },
            requestId: response.locals.requestId
        });
        return;
    }
    console.error("Unhandled API error:", error);
    response.status(500).json({
        success: false,
        message: "An unexpected server error occurred.",
        error: {
            code: "INTERNAL_SERVER_ERROR",
            ...(config.nodeEnv !== "production" && error instanceof Error ? { details: error.message } : {})
        },
        requestId: response.locals.requestId
    });
};
//# sourceMappingURL=error-handler.js.map