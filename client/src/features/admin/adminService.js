
import api from "../../services/api";

const getStatistics = async () => {
    const response = await api.get("/admin/statistics");
    return response.data;
};

const getUsers = async () => {
    const response = await api.get("/admin/users");
    return response.data;
};

const getUser = async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
};

const activateUser = async (userId) => {
    const response = await api.patch(`/admin/users/${userId}/activate`);
    return response.data;
};

const deactivateUser = async (userId) => {
    const response = await api.patch(`/admin/users/${userId}/deactivate`);
    return response.data;
};

const deleteUser = async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
};

const adminService = {
    getStatistics,
    getUsers,
    getUser,
    activateUser,
    deactivateUser,
    deleteUser
};

export default adminService;
