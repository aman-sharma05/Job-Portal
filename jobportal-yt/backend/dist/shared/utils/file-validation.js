import { AppError } from "../errors/app-error.js";
const imageSignatures = {
    "image/jpeg": (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
    "image/png": (buffer) => buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "image/webp": (buffer) => buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
};
export const validateImageBuffer = (buffer, mimeType) => {
    if (!imageSignatures[mimeType]?.(buffer)) {
        throw new AppError(400, "INVALID_IMAGE", "Upload a valid JPG, PNG, or WebP image.");
    }
};
export const validatePdfBuffer = (buffer, mimeType, originalName) => {
    if (mimeType !== "application/pdf" || !originalName.toLowerCase().endsWith(".pdf") ||
        buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
        throw new AppError(400, "INVALID_PDF", "Upload a valid PDF document.");
    }
};
export const toDataUri = (buffer, mimeType) => `data:${mimeType};base64,${buffer.toString("base64")}`;
//# sourceMappingURL=file-validation.js.map