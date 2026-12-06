import type { RequestHandler } from "express";
import { AppError } from "../../../shared/errors/app-error.js";
import { asyncHandler } from "../../../shared/middleware/async-handler.js";
import { getValidatedInput } from "../../../shared/middleware/validate-request.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";
import type { UpdateProfileRequest } from "../user.validation.js";
import * as userService from "../user.service.js";

export const updateProfile: RequestHandler = asyncHandler(async (request, response) => {
    if (!request.auth) throw new AppError(401, "AUTHENTICATION_REQUIRED", "Please log in to continue.");
    const { body } = getValidatedInput<UpdateProfileRequest>(response);
    const files = (request.files || {}) as { profilePhoto?: Express.Multer.File[]; resume?: Express.Multer.File[] };
    const user = await userService.updateProfile(request.auth.userId, body, files);
    sendSuccess(response, 200, "Profile updated successfully.", { user });
});
