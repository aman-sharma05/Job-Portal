import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../../shared/errors/app-error.js";
import { uploadProfilePhoto } from "../media/media.service.js";
import { sendPasswordResetEmail } from "../notifications/email.service.js";
import { User } from "../users/models/user.model.js";
import { toPublicUser } from "../users/user.dto.js";
import { config } from "../../config/env.js";
export const register = async (input, profilePhoto) => {
    if (await User.exists({ email: input.email })) {
        throw new AppError(409, "EMAIL_IN_USE", "An account already exists with this email.");
    }
    const profilePhotoUrl = profilePhoto ? await uploadProfilePhoto(profilePhoto) : "";
    const passwordHash = await bcrypt.hash(input.password, 12);
    await User.create({
        ...input,
        password: passwordHash,
        profile: { profilePhoto: profilePhotoUrl }
    });
};
export const login = async (email, password, expectedRole) => {
    const user = await User.findOne({ email }).select("+password +tokenVersion");
    if (!user || user.role !== expectedRole || !(await bcrypt.compare(password, user.password))) {
        throw new AppError(401, "INVALID_CREDENTIALS", "Incorrect email or password.");
    }
    const token = jwt.sign({
        userId: user.id,
        tokenVersion: user.tokenVersion ?? 0
    }, config.secretKey, { expiresIn: "1d" });
    return { user: toPublicUser(user), token };
};
export const getCurrentUser = async (userId) => {
    const user = await User.findById(userId);
    if (!user)
        throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    return toPublicUser(user);
};
export const logout = async (userId) => {
    const result = await User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });
    if (result.matchedCount === 0) {
        throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    }
};
export const requestPasswordReset = async (email) => {
    const user = await User.findOne({ email }).select("+passwordResetTokenHash +passwordResetExpires");
    if (!user)
        return;
    const token = randomBytes(32).toString("hex");
    user.passwordResetTokenHash = createHash("sha256").update(token).digest("hex");
    user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    try {
        await sendPasswordResetEmail(user.email, user.fullname, token);
    }
    catch (error) {
        user.passwordResetTokenHash = undefined;
        user.passwordResetExpires = undefined;
        await user.save();
        console.error("Password reset email delivery failed:", error);
    }
};
export const resetPassword = async (token, password) => {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
        passwordResetTokenHash: tokenHash,
        passwordResetExpires: { $gt: new Date() }
    }).select("+password +passwordResetTokenHash +passwordResetExpires +tokenVersion");
    if (!user) {
        throw new AppError(400, "INVALID_RESET_TOKEN", "The password reset link is invalid or expired.");
    }
    user.password = await bcrypt.hash(password, 12);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
};
//# sourceMappingURL=auth.service.js.map