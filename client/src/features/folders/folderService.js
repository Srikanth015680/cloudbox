
import api from "../../services/api";

// Get folders from a bucket
const getFolders = async (bucketId) => {
    const response = await api.get(`/folders/bucket/${bucketId}`);
    return response.data;
};

// Create a folder
const createFolder = async (bucketId, folderData) => {
    const response = await api.post(
        `/folders/bucket/${bucketId}`,
        folderData
    );

    return response.data;
};

// Get one folder
const getFolder = async (folderId) => {
    const response = await api.get(`/folders/${folderId}`);
    return response.data;
};

// Rename a folder
const renameFolder = async (folderId, name) => {
    const response = await api.patch(`/folders/${folderId}`, {
        name
    });

    return response.data;
};

// Delete a folder
const deleteFolder = async (folderId) => {
    const response = await api.delete(`/folders/${folderId}`);
    return response.data;
};

const folderService = {
    getFolders,
    createFolder,
    getFolder,
    renameFolder,
    deleteFolder
};

export default folderService;
