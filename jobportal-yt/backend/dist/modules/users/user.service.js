import { AppError } from "../../shared/errors/app-error.js";
import { uploadProfilePhoto, uploadResume } from "../media/media.service.js";
import { User } from "./models/user.model.js";
import { toPublicUser } from "./user.dto.js";
export const updateProfile = async (userId, input, files) => {
    const user = await User.findById(userId);
    if (!user)
        throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    if (input.fullname !== undefined)
        user.fullname = input.fullname;
    if (input.email !== undefined && input.email !== user.email) {
        if (await User.exists({ email: input.email, _id: { $ne: user._id } })) {
            throw new AppError(409, "EMAIL_IN_USE", "That email is already in use.");
        }
        user.email = input.email;
    }
    if (input.phoneNumber !== undefined)
        user.phoneNumber = input.phoneNumber;
    if (input.bio !== undefined)
        user.profile.bio = input.bio;
    if (input.skills !== undefined) {
        const skills = Array.isArray(input.skills) ? input.skills : input.skills.split(",");
        const normalizedSkills = [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))];
        if (normalizedSkills.length > 30) {
            throw new AppError(400, "TOO_MANY_SKILLS", "Enter no more than 30 skills.");
        }
        user.profile.skills = normalizedSkills;
    }
    const photo = files.profilePhoto?.[0];
    if (photo)
        user.profile.profilePhoto = await uploadProfilePhoto(photo);
    const resume = files.resume?.[0];
    if (resume) {
        const uploadedResume = await uploadResume(resume, user.id);
        user.profile.resume = uploadedResume.url;
        user.profile.resumeOriginalName = uploadedResume.originalName;
    }
    await user.save();
    return toPublicUser(user);
};
//# sourceMappingURL=user.service.js.map