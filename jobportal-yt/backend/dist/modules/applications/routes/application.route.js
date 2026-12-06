import { Router } from "express";
import { authenticate } from "../../../shared/middleware/authenticate.js";
import { requireRole } from "../../../shared/middleware/require-role.js";
import { validateRequest } from "../../../shared/middleware/validate-request.js";
import * as applicationController from "../application_controller_v1/application.controller.js";
import { applicationIdRequestSchema, applicationListRequestSchema, applicantsRequestSchema, scheduleInterviewRequestSchema, updateApplicationStatusRequestSchema } from "../validation_schema/application.validation.schema.js";
export const applicationRouter = Router();
applicationRouter.post("/apply/:id", authenticate, requireRole("student"), validateRequest(applicationIdRequestSchema), applicationController.applyToJob);
applicationRouter.get("/check/:id", authenticate, requireRole("student"), validateRequest(applicationIdRequestSchema), applicationController.checkApplication);
applicationRouter.get("/get", authenticate, requireRole("student"), validateRequest(applicationListRequestSchema), applicationController.listAppliedJobs);
applicationRouter.get("/:id/applicants", authenticate, requireRole("recruiter"), validateRequest(applicantsRequestSchema), applicationController.listApplicants);
applicationRouter.post("/status/:id/update", authenticate, requireRole("recruiter"), validateRequest(updateApplicationStatusRequestSchema), applicationController.updateStatus);
applicationRouter.post("/status/:id/schedule-interview", authenticate, requireRole("recruiter"), validateRequest(scheduleInterviewRequestSchema), applicationController.scheduleInterview);
//# sourceMappingURL=application.route.js.map