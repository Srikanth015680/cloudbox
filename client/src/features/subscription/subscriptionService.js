import api from "../../services/api";

const getPlans = async () => {
    return (await api.get("/subscriptions/plans")).data;
};

const getMySubscription = async () => {
    return (await api.get("/subscriptions/my-subscription")).data;
};

const subscribeToPlan = async (planId) => {
    return (await api.post("/subscriptions/subscribe", {
        planId
    })).data;
};

const cancelSubscription = async (subscriptionId) => {
    return (await api.patch(`/subscriptions/cancel/${subscriptionId}`)).data;
};

const getSubscriptionHistory = async () => {
    return (await api.get("/subscriptions/history")).data;
};

export default {
    getPlans,
    getMySubscription,
    subscribeToPlan,
    cancelSubscription,
    getSubscriptionHistory
};