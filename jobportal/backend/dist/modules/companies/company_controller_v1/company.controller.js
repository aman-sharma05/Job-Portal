import { asyncHandler } from "../../../shared/middleware/async-handler.js";
import { getValidatedInput } from "../../../shared/middleware/validate-request.js";
import { getAuthenticatedUserId } from "../../../shared/utils/request-auth.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";
import * as companyService from "../company.service.js";
export const createCompany = asyncHandler(async (request, response) => {
    const { body } = getValidatedInput(response);
    const company = await companyService.createCompany(getAuthenticatedUserId(request), body.companyName);
    sendSuccess(response, 201, "Company registered successfully.", { company });
});
export const listCompanies = asyncHandler(async (request, response) => {
    const companies = await companyService.listCompanies(getAuthenticatedUserId(request));
    sendSuccess(response, 200, "Companies loaded.", { companies });
});
export const getCompany = asyncHandler(async (request, response) => {
    const { params } = getValidatedInput(response);
    const company = await companyService.getCompany(getAuthenticatedUserId(request), params.id);
    sendSuccess(response, 200, "Company loaded.", { company });
});
export const updateCompany = asyncHandler(async (request, response) => {
    const { body, params } = getValidatedInput(response);
    const logoFile = request.file;
    const company = await companyService.updateCompany(getAuthenticatedUserId(request), params.id, body, logoFile);
    sendSuccess(response, 200, "Company information updated.", { company });
});
//# sourceMappingURL=company.controller.js.map