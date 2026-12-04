
import api from "../../services/api";

// Get files from a bucket
const getFiles = async (bucketId, params = {}) => {
    const response = await api.get(`/objects/bucket/${bucketId}`, {
        params
    });

    return response.data;
};

// Upload a file
const uploadFile = async (bucketId, file, folderId = null) => {
    const formData = new FormData();

    formData.append("file", file);

    if (folderId) {
        formData.append("folderId", folderId);
    }

    const response = await api.post(
        `/objects/${bucketId}/upload`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );

    return response.data;
};

// Get file details
const getFile = async (objectId) => {
    const response = await api.get(`/objects/${objectId}`);
    return response.data;
};

// Download a file
const downloadFile = async (objectId) => {
    const response = await api.get(
        `/objects/${objectId}/download`,
        {
            responseType: "blob"
        }
    );

    return response;
};

// Delete a file
const deleteFile = async (objectId) => {
    const response = await api.delete(`/objects/${objectId}`);
    return response.data;
};

// Update file visibility
const updateFile = async (objectId, isPublic) => {
    const response = await api.patch(`/objects/${objectId}`, {
        isPublic
    });

    return response.data;
};

const fileService = {
    getFiles,
    uploadFile,
    getFile,
    downloadFile,
    deleteFile,
    updateFile
};

export default fileService;
