
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Database,
    Files,
    HardDrive,
    Download,
    Plus,
    ArrowUpRight,
    RefreshCw,
    File
} from "lucide-react";

import toast from "react-hot-toast";

import usageService from "../features/usage/usageService";
import bucketService from "../features/buckets/bucketService";
import fileService from "../features/files/fileService";

const formatBytes = (bytes = 0) => {
    if (!bytes) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));

    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
};

export default function Dashboard() {
    const navigate = useNavigate();

    const [statistics, setStatistics] = useState(null);
    const [storage, setStorage] = useState(null);
    const [bandwidth, setBandwidth] = useState(null);
    const [recentFiles, setRecentFiles] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDashboard = async () => {
        try {
            setLoading(true);

            const [
                storageResponse,
                bandwidthResponse,
                statisticsResponse,
                bucketsResponse
            ] = await Promise.all([
                usageService.getStorageUsage(),
                usageService.getBandwidthUsage(),
                usageService.getUsageStatistics(),
                bucketService.getBuckets()
            ]);

            setStorage(storageResponse.storage);
            setBandwidth(bandwidthResponse.bandwidth);
            setStatistics(statisticsResponse.statistics);

            const buckets = bucketsResponse.buckets || [];

            // Get files from all folders in every bucket.
            const fileResponses = await Promise.all(
                buckets.map((bucket) =>
                    fileService.getFiles(bucket._id)
                )
            );

            const allFiles = fileResponses.flatMap(
                (response) => response.objects || []
            );

            // Sort files by newest upload date.
            allFiles.sort(
                (a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
            );

            setRecentFiles(allFiles.slice(0, 5));

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const handleRefresh = () => {
        if (!loading) {
            fetchDashboard();
        }
    };

    const handleUpload = () => {
        navigate("/files");
    };

    const storagePercentage = storage && storage.limit > 0
        ? Math.min((storage.used / storage.limit) * 100, 100)
        : 0;

    const stats = statistics && storage && bandwidth
        ? [
            {
                title: "Total Buckets",
                value: statistics.totalBuckets,
                description: "Active buckets",
                icon: Database
            },
            {
                title: "Total Files",
                value: statistics.totalFiles,
                description: "Stored objects",
                icon: Files
            },
            {
                title: "Storage Used",
                value: formatBytes(storage.used),
                description: `Of ${formatBytes(storage.limit)} available`,
                icon: HardDrive
            },
            {
                title: "Bandwidth Used",
                value: formatBytes(bandwidth.used),
                description: "Current usage",
                icon: Download
            }
        ]
        : [];

    if (loading && !statistics) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-slate-500">
                    Loading dashboard...
                </p>
            </div>
        );
    }

    if (!statistics || !storage || !bandwidth) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-slate-600">
                    Unable to load dashboard information.
                </p>

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={loading}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Dashboard Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Dashboard
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Welcome back! Here's your storage overview.
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={handleUpload}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Upload Files
                    </button>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="rounded-xl border border-slate-200 bg-white p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-500">
                                    {stat.title}
                                </p>

                                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                                    <Icon size={20} />
                                </div>
                            </div>

                            <h2 className="mt-4 text-2xl font-bold text-slate-800">
                                {stat.value}
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                {stat.description}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Storage Overview and Quick Actions */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-800">
                            Storage Overview
                        </h2>

                        <span className="text-sm text-slate-500">
                            Free Plan
                        </span>
                    </div>

                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm text-slate-600">
                            Storage usage
                        </span>

                        <span className="text-sm font-semibold text-slate-800">
                            {formatBytes(storage.used)} / {formatBytes(storage.limit)}
                        </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{
                                width: `${storagePercentage}%`
                            }}
                        />
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        {storagePercentage.toFixed(2)}% of your storage used.
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="mb-4 font-semibold text-slate-800">
                        Quick Actions
                    </h2>

                    {[
                        {
                            label: "Create a bucket",
                            path: "/buckets"
                        },
                        {
                            label: "Upload a file",
                            path: "/files"
                        },
                        {
                            label: "Manage API keys",
                            path: "/developer"
                        }
                    ].map((action) => (
                        <button
                            key={action.label}
                            type="button"
                            onClick={() => navigate(action.path)}
                            className="mb-3 flex w-full items-center justify-between rounded-lg border border-slate-200 p-3 text-left text-sm text-slate-600 hover:border-blue-300 hover:text-blue-600"
                        >
                            {action.label}
                            <ArrowUpRight size={17} />
                        </button>
                    ))}
                </div>

            </div>

            {/* Recent Files */}
            <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-semibold text-slate-800">
                        Recent Files
                    </h2>

                    <button
                        type="button"
                        onClick={() => navigate("/files")}
                        className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                        View all
                    </button>
                </div>

                {recentFiles.length === 0 ? (
                    <div className="py-8 text-center">
                        <File
                            size={35}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 text-sm text-slate-500">
                            No files uploaded yet.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500">
                                    <th className="pb-3 font-medium">
                                        File name
                                    </th>

                                    <th className="pb-3 font-medium">
                                        Type
                                    </th>

                                    <th className="pb-3 font-medium">
                                        Size
                                    </th>

                                    <th className="pb-3 font-medium">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentFiles.map((file) => (
                                    <tr
                                        key={file._id}
                                        className="border-b border-slate-100 last:border-0"
                                    >
                                        <td className="py-4 font-medium text-slate-700">
                                            {file.originalName}
                                        </td>

                                        <td className="py-4 text-slate-500">
                                            {file.fileType || file.mimeType || "File"}
                                        </td>

                                        <td className="py-4 text-slate-500">
                                            {formatBytes(file.size)}
                                        </td>

                                        <td className="py-4">
                                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                                                {file.status || "Ready"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}
