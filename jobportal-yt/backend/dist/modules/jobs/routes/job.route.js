import { Router } from "express";
import { authenticate } from "../../../shared/middleware/authenticate.js";
import { requireRole } from "../../../shared/middleware/require-role.js";
import { validateRequest } from "../../../shared/middleware/validate-request.js";
import * as jobController from "../job_controller_v1/job.controller.js";
import { createJobRequestSchema, getJobsRequestSchema, jobIdRequestSchema } from "../validation_schema/job.validation.schema.js";
export const jobRouter = Router();
jobRouter.get("/get", validateRequest(getJobsRequestSchema), jobController.listJobs);
jobRouter.get("/getadminjobs", authenticate, requireRole("recruiter"), validateRequest(getJobsRequestSchema), jobController.listRecruiterJobs);
jobRouter.post("/post", authenticate, requireRole("recruiter"), validateRequest(createJobRequestSchema), jobController.createJob);
jobRouter.get("/get/:id", validateRequest(jobIdRequestSchema), jobController.getJob);
//# sourceMappingURL=job.route.js.map