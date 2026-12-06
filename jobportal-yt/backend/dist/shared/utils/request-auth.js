import { AppError } from "../errors/app-error.js";
export const getAuthenticatedUserId = (request) => {
    if (!request.auth) {
        throw new AppError(401, "AUTHENTICATION_REQUIRED", "Please log in to continue.");
    }
    return request.auth.userId;
};
//# sourceMappingURL=request-auth.js.map