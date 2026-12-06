import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { applyJob, checkApplication, getApplicants, getAppliedJobs, scheduleInterview, updateStatus } from "../controllers/application.controller.js";
 
const router = express.Router();

router.route("/apply/:id").get(isAuthenticated, applyJob);
router.route("/check/:id").get(isAuthenticated, checkApplication);
router.route("/get").get(isAuthenticated, getAppliedJobs);
router.route("/:id/applicants").get(isAuthenticated, getApplicants);
router.route("/status/:id/update").post(isAuthenticated, updateStatus);
router.route("/status/:id/schedule-interview").post(isAuthenticated, scheduleInterview);
 

export default router;

