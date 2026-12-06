import jwt from "jsonwebtoken";
import { config } from "../../config/env.js";
import { User } from "../../modules/users/models/user.model.js";
import { AppError } from "../errors/app-error.js";
import { asyncHandler } from "./async-handler.js";
export const authenticate = asyncHandler(async (request, _response, next) => {
    const token = request.cookies?.token;
    if (!token) {
        throw new AppError(401, "AUTHENTICATION_REQUIRED", "Please log in to continue.");
    }
    let payload;
    try {
        const decoded = jwt.verify(token, config.secretKey);
        if (typeof decoded === "string" || typeof decoded.userId !== "string" ||
            typeof decoded.tokenVersion !== "number") {
            throw new AppError(401, "INVALID_SESSION", "Your session is invalid. Please log in again.");
        }
        payload = decoded;
    }
    catch (error) {
        if (error instanceof AppError)
            throw error;
        if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
            throw new AppError(401, "INVALID_SESSION", "Your session has expired or is invalid. Please log in again.");
        }
        throw error;
    }
    const user = await User.findById(payload.userId).select("+tokenVersion role");
    if (!user || user.tokenVersion !== payload.tokenVersion) {
        throw new AppError(401, "INVALID_SESSION", "Your session has expired or is invalid. Please log in again.");
    }
    request.auth = {
        userId: user.id,
        role: user.role,
        tokenVersion: user.tokenVersion ?? 0
    };
    next();
});
//# sourceMappingURL=authenticate.js.map