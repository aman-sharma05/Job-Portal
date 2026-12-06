import { AppError } from "../errors/app-error.js";
export const requireRole = (...roles) => (request, _response, next) => {
    if (!request.auth) {
        next(new AppError(401, "AUTHENTICATION_REQUIRED", "Please log in to continue."));
        return;
    }
    if (!roles.includes(request.auth.role)) {
        next(new AppError(403, "FORBIDDEN", "You do not have permission to perform this action."));
        return;
    }
    next();
};
//# sourceMappingURL=require-role.js.map