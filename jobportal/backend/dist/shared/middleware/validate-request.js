import { AppError } from "../errors/app-error.js";
export const validateRequest = (schema) => (request, response, next) => {
    const result = schema.safeParse({
        body: request.body,
        params: request.params,
        query: request.query
    });
    if (!result.success) {
        return next(new AppError(400, "VALIDATION_ERROR", "Request validation failed.", result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message
        }))));
    }
    response.locals.validated = result.data;
    return next();
};
export const getValidatedInput = (response) => response.locals.validated;
//# sourceMappingURL=validate-request.js.map