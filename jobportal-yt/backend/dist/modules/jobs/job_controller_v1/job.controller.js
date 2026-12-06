import { asyncHandler } from "../../../shared/middleware/async-handler.js";
import { getValidatedInput } from "../../../shared/middleware/validate-request.js";
import { getAuthenticatedUserId } from "../../../shared/utils/request-auth.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";
import * as jobService from "../job.service.js";
export const createJob = asyncHandler(async (request, response) => {
    const { body } = getValidatedInput(response);
    const job = await jobService.createJob(getAuthenticatedUserId(request), body);
    sendSuccess(response, 201, "New job created successfully.", { job });
});
export const listJobs = asyncHandler(async (_request, response) => {
    const { query } = getValidatedInput(response);
    const result = await jobService.listJobs(query);
    sendSuccess(response, 200, "Jobs loaded.", result);
});
export const listRecruiterJobs = asyncHandler(async (request, response) => {
    const { query } = getValidatedInput(response);
    const result = await jobService.listRecruiterJobs(getAuthenticatedUserId(request), query);
    sendSuccess(response, 200, "Recruiter jobs loaded.", result);
});
export const getJob = asyncHandler(async (_request, response) => {
    const { params } = getValidatedInput(response);
    const job = await jobService.getJob(params.id);
    sendSuccess(response, 200, "Job loaded.", { job });
});
//# sourceMappingURL=job.controller.js.map