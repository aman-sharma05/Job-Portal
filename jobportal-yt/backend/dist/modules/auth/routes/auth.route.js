import { Router } from "express";
import { authenticate } from "../../../shared/middleware/authenticate.js";
import { validateRequest } from "../../../shared/middleware/validate-request.js";
import { singleImageUpload } from "../../../shared/middleware/upload.js";
import * as authController from "../auth_controller_v1/auth.controller.js";
import { forgotPasswordRequestSchema, loginRequestSchema, registerRequestSchema, resetPasswordRequestSchema } from "../validation_schema/auth.validation.schema.js";
export const authRouter = Router();
authRouter.post("/register", singleImageUpload, validateRequest(registerRequestSchema), authController.register);
authRouter.post("/login", validateRequest(loginRequestSchema), authController.login);
authRouter.post("/logout", authenticate, authController.logout);
authRouter.get("/me", authenticate, authController.getMe);
authRouter.post("/forgot-password", validateRequest(forgotPasswordRequestSchema), authController.forgotPassword);
authRouter.post("/reset-password/:token", validateRequest(resetPasswordRequestSchema), authController.resetPassword);
//# sourceMappingURL=auth.route.js.map