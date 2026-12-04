
import api from "../../services/api";

const getActivities = async () => {
    const response = await api.get("/activities");
    return response.data;
};

const getActivity = async (activityId) => {
    const response = await api.get(`/activities/${activityId}`);
    return response.data;
};

const deleteActivity = async (activityId) => {
    const response = await api.delete(`/activities/${activityId}`);
    return response.data;
};

const clearActivityHistory = async () => {
    const response = await api.delete("/activities");
    return response.data;
};

const activityService = {
    getActivities,
    getActivity,
    deleteActivity,
    clearActivityHistory
};

export default activityService;
