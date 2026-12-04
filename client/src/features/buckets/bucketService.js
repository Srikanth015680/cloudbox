import api from "../../services/api";

const getBuckets = async () => {
    const response = await api.get("/buckets");
    return response.data;
};

const getBucket = async (bucketId) => {
    const response = await api.get(`/buckets/${bucketId}`);
    return response.data;
};

const createBucket = async (bucketData) => {
    const response = await api.post("/buckets", bucketData);
    return response.data;
};

const updateBucket = async (bucketId, bucketData) => {
    const response = await api.patch(`/buckets/${bucketId}`, bucketData);
    return response.data;
};

const deleteBucket = async (bucketId) => {
    const response = await api.delete(`/buckets/${bucketId}`);
    return response.data;
};

const bucketService = {
    getBuckets,
    getBucket,
    createBucket,
    updateBucket,
    deleteBucket
};

export default bucketService;