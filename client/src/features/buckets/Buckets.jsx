
import { useEffect, useState } from "react";

import {
    Database,
    Plus,
    HardDrive,
    Files,
    RefreshCw,
    Pencil,
    Trash2
} from "lucide-react";

import toast from "react-hot-toast";

import bucketService from "./bucketService";
import BucketModal from "./BucketModal";

export default function Buckets() {
    const [buckets, setBuckets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBucket, setSelectedBucket] = useState(null);

    const fetchBuckets = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await bucketService.getBuckets();
            setBuckets(response.buckets || []);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load buckets"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBuckets();
    }, []);

    const openCreateModal = () => {
        setSelectedBucket(null);
        setIsModalOpen(true);
    };

    const openEditModal = (bucket) => {
        setSelectedBucket(bucket);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedBucket(null);
    };

    const handleDelete = async (bucket) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${bucket.name}"?`
        );

        if (!confirmed) return;

        try {
            await bucketService.deleteBucket(bucket._id);

            toast.success("Bucket deleted successfully");
            await fetchBuckets();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to delete bucket"
            );
        }
    };

    const formatSize = (bytes = 0) => {
        if (bytes === 0) return "0 Bytes";

        const units = ["Bytes", "KB", "MB", "GB", "TB"];
        const index = Math.floor(Math.log(bytes) / Math.log(1024));

        return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
    };

    return (
        <div className="space-y-5 sm:space-y-6">

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Buckets
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage your storage buckets.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
                >
                    <Plus size={18} />
                    Create Bucket
                </button>
            </div>

            {/* Total Buckets */}
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <div>
                    <p className="text-sm text-slate-500">
                        Total Buckets
                    </p>

                    <h2 className="mt-1 text-2xl font-bold text-slate-800">
                        {buckets.length}
                    </h2>
                </div>

                <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                    <Database size={24} />
                </div>
            </div>

            {/* Loading */}
            {loading ? (
                <div className="py-16 text-center text-slate-500">
                    Loading buckets...
                </div>

            ) : error ? (

                /* Error */
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center sm:p-6">
                    <p className="text-sm text-red-600">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={fetchBuckets}
                        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-red-700"
                    >
                        <RefreshCw size={16} />
                        Try again
                    </button>
                </div>

            ) : buckets.length === 0 ? (

                /* Empty State */
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center sm:py-16">
                    <Database
                        className="mx-auto text-slate-400"
                        size={40}
                    />

                    <h3 className="mt-4 font-semibold text-slate-800">
                        No buckets yet
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Create your first bucket to start storing files.
                    </p>
                </div>

            ) : (

                /* Bucket Cards */
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                    {buckets.map((bucket) => (
                        <div
                            key={bucket._id}
                            className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm sm:p-5"
                        >

                            <div className="flex items-start justify-between gap-3">
                                <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                                    <Database size={22} />
                                </div>

                                <span
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                                        bucket.isPublic
                                            ? "bg-green-50 text-green-700"
                                            : "bg-slate-100 text-slate-600"
                                    }`}
                                >
                                    {bucket.isPublic ? "Public" : "Private"}
                                </span>
                            </div>

                            <h3 className="mt-4 break-all text-lg font-semibold text-slate-800">
                                {bucket.name}
                            </h3>

                            <p className="mt-1 min-h-5 break-words text-sm text-slate-500">
                                {bucket.description || "No description"}
                            </p>

                            {/* Storage and Files */}
                            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <HardDrive size={15} />

                                        <span className="text-xs">
                                            Storage
                                        </span>
                                    </div>

                                    <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                                        {formatSize(bucket.storageUsed)}
                                    </p>
                                </div>

                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <Files size={15} />

                                        <span className="text-xs">
                                            Files
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm font-semibold text-slate-700">
                                        {bucket.fileCount || 0}
                                    </p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-5 flex flex-col gap-2 min-[400px]:flex-row min-[400px]:gap-3">
                                <button
                                    type="button"
                                    onClick={() => openEditModal(bucket)}
                                    className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                                >
                                    <Pencil size={16} />
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(bucket)}
                                    className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                                >
                                    <Trash2 size={16} />
                                    Delete
                                </button>
                            </div>

                        </div>
                    ))}
                </div>
            )}

            {/* Create / Edit Modal */}
            <BucketModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onSuccess={fetchBuckets}
                bucket={selectedBucket}
            />

        </div>
    );
}
