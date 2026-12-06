import { AppError } from "../../../shared/errors/app-error.js";
import { asyncHandler } from "../../../shared/middleware/async-handler.js";
import { getValidatedInput } from "../../../shared/middleware/validate-request.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";
import * as userService from "../user.service.js";
export const updateProfile = asyncHandler(async (request, response) => {
    if (!request.auth)
        throw new AppError(401, "AUTHENTICATION_REQUIRED", "Please log in to continue.");
    const { body } = getValidatedInput(response);
    const files = (request.files || {});
    const user = await userService.updateProfile(request.auth.userId, body, files);
    sendSuccess(response, 200, "Profile updated successfully.", { user });
});
//# sourceMappingURL=user.controller.js.map