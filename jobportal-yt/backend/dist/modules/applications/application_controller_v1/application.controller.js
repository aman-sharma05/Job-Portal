import { asyncHandler } from "../../../shared/middleware/async-handler.js";
import { getValidatedInput } from "../../../shared/middleware/validate-request.js";
import { getAuthenticatedUserId } from "../../../shared/utils/request-auth.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";
import * as applicationService from "../application.service.js";
export const applyToJob = asyncHandler(async (request, response) => {
    const { params } = getValidatedInput(response);
    await applicationService.applyToJob(getAuthenticatedUserId(request), params.id);
    sendSuccess(response, 201, "Job applied successfully.");
});
export const checkApplication = asyncHandler(async (request, response) => {
    const { params } = getValidatedInput(response);
    const applied = await applicationService.hasApplied(getAuthenticatedUserId(request), params.id);
    sendSuccess(response, 200, "Application status loaded.", { applied });
});
export const listAppliedJobs = asyncHandler(async (request, response) => {
    const { query } = getValidatedInput(response);
    const result = await applicationService.listApplicantApplications(getAuthenticatedUserId(request), query);
    sendSuccess(response, 200, "Applications loaded.", result);
});
export const listApplicants = asyncHandler(async (request, response) => {
    const { params, query } = getValidatedInput(response);
    const result = await applicationService.listJobApplicants(getAuthenticatedUserId(request), params.id, query);
    sendSuccess(response, 200, "Applicants loaded.", result);
});
export const updateStatus = asyncHandler(async (request, response) => {
    const { body, params } = getValidatedInput(response);
    const result = await applicationService.changeApplicationStatus(getAuthenticatedUserId(request), params.id, body.status);
    sendSuccess(response, 200, "Status updated successfully.", result);
});
export const scheduleInterview = asyncHandler(async (request, response) => {
    const { body, params } = getValidatedInput(response);
    const interview = await applicationService.scheduleInterview(getAuthenticatedUserId(request), params.id, body);
    sendSuccess(response, 200, "Interview scheduled and candidate notified.", { interview });
});
//# sourceMappingURL=application.controller.js.map