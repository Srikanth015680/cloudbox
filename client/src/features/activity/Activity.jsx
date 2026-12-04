
import { useEffect, useState } from "react";
import {
    Activity as ActivityIcon,
    Trash2,
    RefreshCw,
    Clock,
    Upload,
    Download,
    Folder,
    Database,
    Key,
    User,
    Lock
} from "lucide-react";
import toast from "react-hot-toast";

import activityService from "./activityService";

const getActivityIcon = (action) => {
    if (action.includes("upload")) return Upload;
    if (action.includes("download")) return Download;
    if (action.includes("bucket")) return Database;
    if (action.includes("folder")) return Folder;
    if (action.includes("api_key")) return Key;
    if (action.includes("password")) return Lock;
    if (action.includes("profile")) return User;

    return ActivityIcon;
};

const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
};

export default function Activity() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(null);
    const [clearing, setClearing] = useState(false);

    const fetchActivities = async () => {
        try {
            setLoading(true);

            const response = await activityService.getActivities();

            setActivities(response.activities || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load activities"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    const handleDelete = async (activityId) => {
        try {
            setDeleting(activityId);

            await activityService.deleteActivity(activityId);

            setActivities((previous) =>
                previous.filter((item) => item._id !== activityId)
            );

            toast.success("Activity deleted");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to delete activity"
            );
        } finally {
            setDeleting(null);
        }
    };

    const handleClearHistory = async () => {
        if (!window.confirm("Are you sure you want to clear all activity history?")) {
            return;
        }

        try {
            setClearing(true);

            await activityService.clearActivityHistory();

            setActivities([]);

            toast.success("Activity history cleared");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to clear activity history"
            );
        } finally {
            setClearing(false);
        }
    };

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Activity
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Track your recent account activity.
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={fetchActivities}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        onClick={handleClearHistory}
                        disabled={clearing || activities.length === 0}
                        className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                        <Trash2 size={16} />
                        {clearing ? "Clearing..." : "Clear History"}
                    </button>
                </div>
            </div>

            {/* Activity Count */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">
                    Total recent activities
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {activities.length}
                </h2>
            </div>

            {/* Activity List */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                <div className="border-b border-slate-200 p-5">
                    <h2 className="font-semibold text-slate-800">
                        Recent Activity
                    </h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        Loading activities...
                    </div>
                ) : activities.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center">
                        <ActivityIcon
                            size={36}
                            className="text-slate-300"
                        />

                        <h3 className="mt-4 font-semibold text-slate-700">
                            No activities yet
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Your account activities will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {activities.map((activity) => {
                            const Icon = getActivityIcon(activity.action);

                            return (
                                <div
                                    key={activity._id}
                                    className="flex items-start gap-4 p-5 transition hover:bg-slate-50"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                        <Icon size={19} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-slate-800">
                                            {activity.description}
                                        </p>

                                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                            <span className="flex items-center gap-1">
                                                <Clock size={13} />
                                                {formatDate(activity.createdAt)}
                                            </span>

                                            <span className="rounded-full bg-slate-100 px-2 py-1">
                                                {activity.action.replaceAll("_", " ")}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleDelete(activity._id)}
                                        disabled={deleting === activity._id}
                                        title="Delete activity"
                                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
