import { Router } from "express";
import { authenticate } from "../../shared/middleware/authenticate.js";
import { profileUploads } from "../../shared/middleware/upload.js";
import { validateRequest } from "../../shared/middleware/validate-request.js";
import { updateProfile } from "./user.controller.js";
import { updateProfileRequestSchema } from "./user.validation.js";
export const userRouter = Router();
userRouter.post("/profile/update", authenticate, profileUploads, validateRequest(updateProfileRequestSchema), updateProfile);
//# sourceMappingURL=user.routes.js.map