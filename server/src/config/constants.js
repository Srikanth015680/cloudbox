
export const USER_ROLES = {
    USER: "user",
    DEVELOPER: "developer",
    ADMIN: "admin"
};

export const TOKEN_TYPES = {
    ACCESS: "access",
    REFRESH: "refresh",
    EMAIL_VERIFICATION: "email_verification",
    PASSWORD_RESET: "password_reset"
};

export const FILE_LIMITS = {
    IMAGE_SIZE: 10 * 1024 * 1024,
    VIDEO_SIZE: 100 * 1024 * 1024,
    DOCUMENT_SIZE: 25 * 1024 * 1024
};

export const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif"
];

export const ALLOWED_VIDEO_TYPES = [
    "video/mp4",
    "video/webm",
    "video/quicktime"
];

export const STORAGE_FOLDERS = {
    OBJECTS: "objects",
    TEMPORARY: "temporary",
    MULTIPART: "multipart",
    THUMBNAILS: "thumbnails"
};

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;
