import { randomBytes } from "node:crypto";
import path from "node:path";
import { cloudinary } from "../../config/cloudinary.js";
import { toDataUri, validateImageBuffer, validatePdfBuffer } from "../../shared/utils/file-validation.js";
export const uploadProfilePhoto = async (file) => {
    validateImageBuffer(file.buffer, file.mimetype);
    const result = await cloudinary.uploader.upload(toDataUri(file.buffer, file.mimetype), {
        resource_type: "image"
    });
    return result.secure_url;
};
export const uploadCompanyLogo = async (file) => uploadProfilePhoto(file);
export const uploadResume = async (file, userId) => {
    validatePdfBuffer(file.buffer, file.mimetype, file.originalname);
    const baseName = path.parse(file.originalname).name
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80) || "resume";
    const publicId = `resumes/${userId}/${baseName}-${randomBytes(8).toString("hex")}.pdf`;
    const result = await cloudinary.uploader.upload(toDataUri(file.buffer, file.mimetype), {
        resource_type: "raw",
        public_id: publicId
    });
    return { url: result.secure_url, originalName: file.originalname.slice(0, 255) };
};
//# sourceMappingURL=media.service.js.map