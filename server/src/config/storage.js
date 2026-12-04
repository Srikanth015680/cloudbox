
import fs from "fs/promises";
import path from "path";
import env from "./env.js";

const storageRoot = path.resolve(env.STORAGE_ROOT);

const storagePaths = {
    root: storageRoot,
    objects: path.join(storageRoot, "objects"),
    temporary: path.join(storageRoot, "temporary"),
    multipart: path.join(storageRoot, "multipart"),
    thumbnails: path.join(storageRoot, "thumbnails")
};

export const initializeStorage = async () => {
    try {
        await Promise.all(
            Object.values(storagePaths).map((folder) =>
                fs.mkdir(folder, { recursive: true })
            )
        );

        console.log("CloudBox storage directories initialized");
    } catch (error) {
        console.error("Storage initialization failed:", error.message);
        throw error;
    }
};

export default storagePaths;
