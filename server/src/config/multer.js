
import multer from "multer";
import { FILE_LIMITS } from "./constants.js";

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: FILE_LIMITS.VIDEO_SIZE,
        files: 1
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/avif",
            "video/mp4",
            "video/webm",
            "video/quicktime",
            "application/pdf"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Unsupported file type"));
        }
    }
});

export default upload;
