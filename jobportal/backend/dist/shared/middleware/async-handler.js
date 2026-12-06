export const asyncHandler = (controller) => (request, response, next) => {
    void controller(request, response, next).catch(next);
};
//# sourceMappingURL=async-handler.js.map