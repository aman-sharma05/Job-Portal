export const sendSuccess = (response, statusCode, message, data) => response.status(statusCode).json({
    success: true,
    message,
    requestId: response.locals.requestId,
    ...data
});
//# sourceMappingURL=api-response.js.map