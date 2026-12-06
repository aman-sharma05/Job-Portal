import { model, Schema } from "mongoose";
import { userRoles } from "../constants/user-role.constant.js";
export { userRoles } from "../constants/user-role.constant.js";
const profileSchema = new Schema({
    bio: { type: String, trim: true, maxlength: 500 },
    skills: { type: [String], default: [] },
    resume: { type: String },
    resumeOriginalName: { type: String },
    company: { type: Schema.Types.ObjectId, ref: "Company" },
    profilePhoto: { type: String, default: "" }
}, { _id: false });
const userSchema = new Schema({
    fullname: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    password: { type: String, required: true, select: false, minlength: 8, maxlength: 128 },
    role: { type: String, required: true, enum: userRoles },
    tokenVersion: { type: Number, default: 0, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    profile: { type: profileSchema, default: () => ({}) }
}, { timestamps: true });
userSchema.index({ role: 1, createdAt: -1 });
export const User = model("User", userSchema);
//# sourceMappingURL=user.model.js.map