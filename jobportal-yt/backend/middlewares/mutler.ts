import multer from "multer";
import type { RequestHandler } from "express";

const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 2 },
    fileFilter: (req, file, callback) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
        if (!allowedTypes.includes(file.mimetype)) {
            return callback(new Error("Only JPG, PNG, WebP images or PDF files are allowed."));
        }
        callback(null, true);
    }
});

const handleUpload = (middleware: RequestHandler): RequestHandler => (req, res, next) => {
    middleware(req, res, (error) => {
        if (error) {
            const isFileTooLarge = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";
            return res.status(400).json({
                message: isFileTooLarge ? "File must be 5 MB or smaller." : error.message,
                success: false
            });
        }
        next();
    });
};

export const singleUpload = handleUpload(upload.single("file"));
export const profileUpload = handleUpload(upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "resume", maxCount: 1 }
]));