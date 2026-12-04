
import path from "path";
import fs from "fs/promises";

import storagePaths from "../config/storage.js";
import ApiError from "./ApiError.js";

// Check whether a file is safely inside the objects directory
const validateStoragePath = async (filePath) => {
    if (!filePath) {
        throw new ApiError(400, "Storage file path is required");
    }

    const rootPath = await fs.realpath(storagePaths.objects);
    const resolvedPath = path.resolve(filePath);

    const relativePath = path.relative(rootPath, resolvedPath);

    if (
        !relativePath ||
        relativePath === ".." ||
        relativePath.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relativePath)
    ) {
        throw new ApiError(403, "Invalid storage file path");
    }

    let actualPath;

    try {
        actualPath = await fs.realpath(resolvedPath);
    } catch (error) {
        if (error.code === "ENOENT" || error.code === "ENOTDIR") {
            throw new ApiError(404, "Stored file not found");
        }

        throw error;
    }

    const actualRelativePath = path.relative(rootPath, actualPath);

    if (
        !actualRelativePath ||
        actualRelativePath === ".." ||
        actualRelativePath.startsWith(`..${path.sep}`) ||
        path.isAbsolute(actualRelativePath)
    ) {
        throw new ApiError(403, "Invalid storage file path");
    }

    const stats = await fs.stat(actualPath);

    if (!stats.isFile()) {
        throw new ApiError(404, "Stored file not found");
    }

    return {
        path: actualPath,
        size: stats.size
    };
};

export default validateStoragePath;
