
import api from "../../services/api";

const getMyUsage = async () => {
    const response = await api.get("/usage");
    return response.data;
};

const getStorageUsage = async () => {
    const response = await api.get("/usage/storage");
    return response.data;
};

const getBandwidthUsage = async () => {
    const response = await api.get("/usage/bandwidth");
    return response.data;
};

const getUsageStatistics = async () => {
    const response = await api.get("/usage/statistics");
    return response.data;
};

const usageService = {
    getMyUsage,
    getStorageUsage,
    getBandwidthUsage,
    getUsageStatistics
};

export default usageService;
