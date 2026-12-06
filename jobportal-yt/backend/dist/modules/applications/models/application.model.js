import { model, Schema } from "mongoose";
import { applicationStatuses } from "../constants/application-status.constant.js";
export { applicationStatuses } from "../constants/application-status.constant.js";
const interviewSchema = new Schema({
    scheduledAt: { type: Date, required: true },
    timeZone: { type: String, required: true, maxlength: 100 },
    mode: { type: String, required: true, enum: ["online", "in_person"] },
    location: { type: String, required: true, maxlength: 500 },
    notes: { type: String, maxlength: 1000, default: "" },
    scheduledBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    updatedAt: { type: Date, required: true }
}, { _id: false });
const applicationSchema = new Schema({
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    applicant: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: applicationStatuses, default: "pending" },
    interview: { type: interviewSchema }
}, { timestamps: true });
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
applicationSchema.index({ job: 1, status: 1, createdAt: -1 });
applicationSchema.index({ applicant: 1, createdAt: -1 });
export const Application = model("Application", applicationSchema);
//# sourceMappingURL=application.model.js.map