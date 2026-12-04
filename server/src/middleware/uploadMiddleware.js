
import upload from "../config/multer.js";
import ApiError from "../utils/ApiError.js";

const uploadSingleFile = (req, res, next) => {
    upload.single("file")(req, res, (error) => {
        if (error) {
            if (error.code === "LIMIT_FILE_SIZE") {
                return next(
                    new ApiError(413, "File size exceeds the allowed limit")
                );
            }

            if (error.code === "LIMIT_FILE_COUNT") {
                return next(
                    new ApiError(400, "Only one file can be uploaded at a time")
                );
            }

            return next(
                new ApiError(400, error.message || "File upload failed")
            );
        }

        if (!req.file) {
            return next(
                new ApiError(400, "Please select a file to upload")
            );
        }

        next();
    });
};

export default uploadSingleFile;
