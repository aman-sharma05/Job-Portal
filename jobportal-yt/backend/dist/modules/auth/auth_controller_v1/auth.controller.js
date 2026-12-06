import { AppError } from "../../../shared/errors/app-error.js";
import { asyncHandler } from "../../../shared/middleware/async-handler.js";
import { getValidatedInput } from "../../../shared/middleware/validate-request.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";
import { config } from "../../../config/env.js";
import * as authService from "../auth.service.js";
const cookieOptions = {
    httpOnly: true,
    secure: config.nodeEnv === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
};
const clearCookieOptions = {
    httpOnly: true,
    secure: config.nodeEnv === "production",
    sameSite: "strict",
    path: "/"
};
export const register = asyncHandler(async (request, response) => {
    const { body } = getValidatedInput(response);
    await authService.register(body, request.file);
    sendSuccess(response, 201, "Account created successfully.");
});
export const login = asyncHandler(async (_request, response) => {
    const { body } = getValidatedInput(response);
    const result = await authService.login(body.email, body.password, body.role);
    response.cookie("token", result.token, cookieOptions);
    sendSuccess(response, 200, `Welcome back ${result.user.fullname}`, { user: result.user });
});
export const getMe = asyncHandler(async (request, response) => {
    if (!request.auth)
        throw new AppError(401, "AUTHENTICATION_REQUIRED", "Please log in to continue.");
    const user = await authService.getCurrentUser(request.auth.userId);
    sendSuccess(response, 200, "Current user loaded.", { user });
});
export const logout = asyncHandler(async (request, response) => {
    if (!request.auth)
        throw new AppError(401, "AUTHENTICATION_REQUIRED", "Please log in to continue.");
    await authService.logout(request.auth.userId);
    response.clearCookie("token", clearCookieOptions);
    sendSuccess(response, 200, "Logged out successfully.");
});
export const forgotPassword = asyncHandler(async (_request, response) => {
    const { body } = getValidatedInput(response);
    await authService.requestPasswordReset(body.email);
    sendSuccess(response, 202, "If an account exists for that email, password reset instructions will be sent.");
});
export const resetPassword = asyncHandler(async (_request, response) => {
    const { body, params } = getValidatedInput(response);
    await authService.resetPassword(params.token, body.password);
    response.clearCookie("token", clearCookieOptions);
    sendSuccess(response, 200, "Password reset successfully. Please sign in with your new password.");
});
//# sourceMappingURL=auth.controller.js.map