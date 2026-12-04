
import { useEffect, useState } from "react";
import {
    RefreshCw,
    Database,
    HardDrive,
    Wifi,
    Upload,
    Download,
    Image
} from "lucide-react";
import toast from "react-hot-toast";

import usageService from "./usageService";

const formatBytes = (bytes = 0) => {
    if (bytes === 0) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));

    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
};

const UsageCard = ({ title, value, icon: Icon, description }) => {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                    {title}
                </p>

                <div className="rounded-lg bg-blue-50 p-3">
                    <Icon size={20} className="text-blue-600" />
                </div>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-slate-800">
                {value}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
                {description}
            </p>
        </div>
    );
};

const UsageProgress = ({ title, used, limit }) => {
    const percentage = limit > 0
        ? Math.min((used / limit) * 100, 100)
        : 0;

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">
                    {title}
                </h3>

                <span className="text-sm text-slate-500">
                    {percentage.toFixed(1)}%
                </span>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${percentage}%` }}
                />
            </div>

            <div className="mt-3 flex justify-between text-sm text-slate-500">
                <span>Used: {formatBytes(used)}</span>
                <span>Limit: {formatBytes(limit)}</span>
            </div>
        </div>
    );
};

export default function Usage() {
    const [storage, setStorage] = useState(null);
    const [bandwidth, setBandwidth] = useState(null);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUsage = async () => {
        try {
            setLoading(true);

            const [
                storageResponse,
                bandwidthResponse,
                statisticsResponse
            ] = await Promise.all([
                usageService.getStorageUsage(),
                usageService.getBandwidthUsage(),
                usageService.getUsageStatistics()
            ]);

            setStorage(storageResponse.storage);
            setBandwidth(bandwidthResponse.bandwidth);
            setStatistics(statisticsResponse.statistics);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to load usage information"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsage();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-slate-500">Loading usage information...</p>
            </div>
        );
    }

    if (!storage || !bandwidth || !statistics) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-slate-600">
                    Unable to load usage information.
                </p>

                <button
                    onClick={fetchUsage}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Usage & Plans
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Monitor your storage, bandwidth, and account usage.
                    </p>
                </div>

                <button
                    onClick={fetchUsage}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <UsageProgress
                    title="Storage Usage"
                    used={storage.used}
                    limit={storage.limit}
                />

                <UsageProgress
                    title="Bandwidth Usage"
                    used={bandwidth.used}
                    limit={bandwidth.limit}
                />
            </div>

            <div>
                <h2 className="mb-4 text-lg font-semibold text-slate-800">
                    Resource Overview
                </h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    <UsageCard
                        title="Total Buckets"
                        value={statistics.totalBuckets}
                        icon={Database}
                        description="Created buckets"
                    />

                    <UsageCard
                        title="Total Files"
                        value={statistics.totalFiles}
                        icon={HardDrive}
                        description="Stored files"
                    />

                    <UsageCard
                        title="Total Uploads"
                        value={statistics.totalUploads}
                        icon={Upload}
                        description="Files uploaded"
                    />

                    <UsageCard
                        title="Total Downloads"
                        value={statistics.totalDownloads}
                        icon={Download}
                        description="Files downloaded"
                    />

                    <UsageCard
                        title="Transformations"
                        value={statistics.totalTransformations}
                        icon={Image}
                        description="Image transformations"
                    />

                    <UsageCard
                        title="Storage Used"
                        value={formatBytes(statistics.storageUsed)}
                        icon={Database}
                        description="Total storage consumed"
                    />

                    <UsageCard
                        title="Bandwidth Used"
                        value={formatBytes(statistics.bandwidthUsed)}
                        icon={Wifi}
                        description="Total bandwidth consumed"
                    />
                </div>
            </div>

            <div>
                <h2 className="mb-4 text-lg font-semibold text-slate-800">
                    Bucket Storage
                </h2>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {storage.buckets.length === 0 ? (
                        <p className="p-6 text-center text-sm text-slate-500">
                            No buckets found.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Bucket</th>
                                        <th className="px-6 py-4 font-medium">Files</th>
                                        <th className="px-6 py-4 font-medium">Storage Used</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {storage.buckets.map((bucket) => (
                                        <tr key={bucket._id}>
                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {bucket.name}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {bucket.fileCount}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {formatBytes(bucket.storageUsed)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
