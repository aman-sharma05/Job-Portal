import { model, Schema, Types, type HydratedDocument } from "mongoose";
import { userRoles, type UserRole } from "../constants/user-role.constant.js";

export { userRoles, type UserRole } from "../constants/user-role.constant.js";

export interface UserProfile {
    bio?: string;
    skills: string[];
    resume?: string;
    resumeOriginalName?: string;
    company?: Types.ObjectId;
    profilePhoto: string;
}

export interface UserRecord {
    fullname: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: UserRole;
    tokenVersion: number;
    passwordResetTokenHash?: string;
    passwordResetExpires?: Date;
    profile: UserProfile;
    createdAt: Date;
    updatedAt: Date;
}

export type UserDocument = HydratedDocument<UserRecord>;

const profileSchema = new Schema<UserProfile>({
    bio: { type: String, trim: true, maxlength: 500 },
    skills: { type: [String], default: [] },
    resume: { type: String },
    resumeOriginalName: { type: String },
    company: { type: Schema.Types.ObjectId, ref: "Company" },
    profilePhoto: { type: String, default: "" }
}, { _id: false });

const userSchema = new Schema<UserRecord>({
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

export const User = model<UserRecord>("User", userSchema);
