
import path from "path";

// Get file extension
export const getFileExtension = (fileName) => {
    return path.extname(fileName).toLowerCase();
};

// Get file type from MIME type
export const getFileType = (mimeType) => {
    if (mimeType.startsWith("image/")) {
        return "image";
    }

    if (mimeType.startsWith("video/")) {
        return "video";
    }

    if (mimeType.startsWith("audio/")) {
        return "audio";
    }

    if (mimeType === "application/pdf") {
        return "document";
    }

    return "other";
};

// Check whether a file is an image
export const isImage = (mimeType) => {
    return mimeType.startsWith("image/");
};

// Check whether a file is a video
export const isVideo = (mimeType) => {
    return mimeType.startsWith("video/");
};

// Check whether a file is a PDF
export const isPDF = (mimeType) => {
    return mimeType === "application/pdf";
};
