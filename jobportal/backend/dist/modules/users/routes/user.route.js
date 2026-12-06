import { Router } from "express";
import { authenticate } from "../../../shared/middleware/authenticate.js";
import { profileUploads } from "../../../shared/middleware/upload.js";
import { validateRequest } from "../../../shared/middleware/validate-request.js";
import { updateProfile } from "../user_controller_v1/user.controller.js";
import { updateProfileRequestSchema } from "../validation_schema/user.validation.schema.js";
export const userRouter = Router();
userRouter.post("/profile/update", authenticate, profileUploads, validateRequest(updateProfileRequestSchema), updateProfile);
//# sourceMappingURL=user.route.js.map