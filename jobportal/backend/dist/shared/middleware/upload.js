import multer from "multer";
import { AppError } from "../errors/app-error.js";
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 2 },
    fileFilter: (_request, file, callback) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
        if (!allowedTypes.includes(file.mimetype)) {
            callback(new AppError(400, "UNSUPPORTED_FILE_TYPE", "Only JPG, PNG, WebP images and PDF files are allowed."));
            return;
        }
        callback(null, true);
    }
});
const wrapUpload = (handler) => (request, response, next) => {
    handler(request, response, (error) => {
        if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
            next(new AppError(400, "FILE_TOO_LARGE", "Each file must be 5 MB or smaller."));
            return;
        }
        if (error) {
            next(error);
            return;
        }
        next();
    });
};
export const singleImageUpload = wrapUpload(upload.single("file"));
export const profileUploads = wrapUpload(upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "resume", maxCount: 1 }
]));
//# sourceMappingURL=upload.js.map