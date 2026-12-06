import type { RequestHandler } from "express";
import { asyncHandler } from "../../../shared/middleware/async-handler.js";
import { getValidatedInput } from "../../../shared/middleware/validate-request.js";
import { getAuthenticatedUserId } from "../../../shared/utils/request-auth.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";
import * as companyService from "../company.service.js";
import type {
    CompanyIdRequest,
    CreateCompanyRequest,
    UpdateCompanyRequest
} from "../validation_schema/company.validation.schema.js";

export const createCompany: RequestHandler = asyncHandler(async (request, response) => {
    const { body } = getValidatedInput<CreateCompanyRequest>(response);
    const company = await companyService.createCompany(getAuthenticatedUserId(request), body.companyName);
    sendSuccess(response, 201, "Company registered successfully.", { company });
});

export const listCompanies: RequestHandler = asyncHandler(async (request, response) => {
    const companies = await companyService.listCompanies(getAuthenticatedUserId(request));
    sendSuccess(response, 200, "Companies loaded.", { companies });
});

export const getCompany: RequestHandler = asyncHandler(async (request, response) => {
    const { params } = getValidatedInput<CompanyIdRequest>(response);
    const company = await companyService.getCompany(getAuthenticatedUserId(request), params.id);
    sendSuccess(response, 200, "Company loaded.", { company });
});

export const updateCompany: RequestHandler = asyncHandler(async (request, response) => {
    const { body, params } = getValidatedInput<UpdateCompanyRequest>(response);
    const logoFile = request.file;
    const company = await companyService.updateCompany(
        getAuthenticatedUserId(request),
        params.id,
        body,
        logoFile
    );
    sendSuccess(response, 200, "Company information updated.", { company });
});
