
const formatFileSize = (bytes) => {
    if (bytes === 0) {
        return "0 Bytes";
    }

    if (!bytes || bytes < 0) {
        return "Invalid file size";
    }

    const units = ["Bytes", "KB", "MB", "GB", "TB"];

    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
        size = size / 1024;
        unitIndex++;
    }

    return `${size.toFixed(2)} ${units[unitIndex]}`;
};

export default formatFileSize;
