import { Router } from "express";
import { authenticate } from "../../../shared/middleware/authenticate.js";
import { requireRole } from "../../../shared/middleware/require-role.js";
import { singleImageUpload } from "../../../shared/middleware/upload.js";
import { validateRequest } from "../../../shared/middleware/validate-request.js";
import * as companyController from "../company_controller_v1/company.controller.js";
import { companyIdRequestSchema, createCompanyRequestSchema, updateCompanyRequestSchema } from "../validation_schema/company.validation.schema.js";
export const companyRouter = Router();
companyRouter.use(authenticate, requireRole("recruiter"));
companyRouter.post("/register", validateRequest(createCompanyRequestSchema), companyController.createCompany);
companyRouter.get("/get", companyController.listCompanies);
companyRouter.get("/get/:id", validateRequest(companyIdRequestSchema), companyController.getCompany);
companyRouter.put("/update/:id", singleImageUpload, validateRequest(updateCompanyRequestSchema), companyController.updateCompany);
//# sourceMappingURL=company.route.js.map