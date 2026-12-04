
import { useEffect, useState } from "react";
import {
    Check,
    Crown,
    HardDrive,
    Image,
    RefreshCw,
    X
} from "lucide-react";
import toast from "react-hot-toast";

import subscriptionService from "./subscriptionService";

const formatBytes = (bytes) => {
    if (!bytes || bytes <= 0) return "Unlimited";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    let size = bytes;
    let index = 0;

    while (size >= 1024 && index < units.length - 1) {
        size /= 1024;
        index++;
    }

    return `${size.toFixed(2)} ${units[index]}`;
};

const formatPrice = (price) => {
    if (price === 0) return "Free";

    return `₹${(price / 100).toLocaleString("en-IN")}/month`;
};

export default function Subscription() {
    const [plans, setPlans] = useState([]);
    const [subscription, setSubscription] = useState(null);
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const fetchSubscriptionData = async () => {
        try {
            setLoading(true);

            const [plansResponse, currentResponse, historyResponse] =
                await Promise.all([
                    subscriptionService.getPlans(),
                    subscriptionService.getMySubscription(),
                    subscriptionService.getSubscriptionHistory()
                ]);

            setPlans(plansResponse.plans || []);
            setSubscription(currentResponse.subscription || null);
            setHistory(historyResponse.subscriptions || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load subscription information"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubscriptionData();
    }, []);

    const handleSubscribe = async (plan) => {
        if (plan.price > 0) {
            toast.error("Payment integration is required for this plan");
            return;
        }

        if (subscription) {
            toast.error("You already have an active subscription");
            return;
        }

        try {
            setActionLoading(true);

            const response =
                await subscriptionService.subscribeToPlan(plan._id);

            toast.success(response.message || "Plan activated successfully");

            await fetchSubscriptionData();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to subscribe to plan"
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!subscription) return;

        const confirmed = window.confirm(
            "Are you sure you want to cancel your current subscription?"
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);

            const response =
                await subscriptionService.cancelSubscription(
                    subscription._id
                );

            toast.success(response.message || "Subscription cancelled");

            await fetchSubscriptionData();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to cancel subscription"
            );
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-slate-500">
                    Loading subscription plans...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Subscription & Plans
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Choose a plan that fits your storage needs.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchSubscriptionData}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Current Subscription */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-medium text-slate-500">
                            Current Plan
                        </p>

                        <h2 className="mt-2 text-2xl font-bold text-slate-800">
                            {subscription?.plan?.name || "No Active Plan"}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {subscription
                                ? `Status: ${subscription.status}`
                                : "You currently have no active subscription."}
                        </p>
                    </div>

                    {subscription && (
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={actionLoading}
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                            Cancel Subscription
                        </button>
                    )}
                </div>
            </section>

            {/* Available Plans */}
            <section>
                <div className="mb-5">
                    <h2 className="text-xl font-bold text-slate-800">
                        Available Plans
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Compare features and choose your plan.
                    </p>
                </div>

                {plans.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                        No subscription plans are available.
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {plans.map((plan) => {
                            const isCurrentPlan =
                                subscription?.plan?._id === plan._id;

                            return (
                                <div
                                    key={plan._id}
                                    className={`rounded-xl border bg-white p-6 ${
                                        isCurrentPlan
                                            ? "border-blue-500 shadow-md"
                                            : "border-slate-200"
                                    }`}
                                >
                                    <div className="mb-5 flex items-center justify-between">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                            <Crown size={22} />
                                        </div>

                                        {isCurrentPlan && (
                                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                                                Current Plan
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-bold text-slate-800">
                                        {plan.name}
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        {plan.description || "Storage plan"}
                                    </p>

                                    <p className="mt-5 text-2xl font-bold text-slate-800">
                                        {formatPrice(plan.price)}
                                    </p>

                                    <div className="my-6 space-y-4 border-t border-slate-100 pt-5">
                                        <div className="flex items-center gap-3 text-sm text-slate-600">
                                            <HardDrive size={17} className="text-blue-600" />
                                            <span>
                                                {formatBytes(plan.storageLimit)} storage
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3 text-sm text-slate-600">
                                            <RefreshCw size={17} className="text-blue-600" />
                                            <span>
                                                {formatBytes(plan.bandwidthLimit)} bandwidth
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3 text-sm text-slate-600">
                                            <Image size={17} className="text-blue-600" />
                                            <span>
                                                {formatBytes(plan.maxFileSize)} maximum file size
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3 text-sm text-slate-600">
                                            {plan.imageTransformations ? (
                                                <Check size={17} className="text-green-600" />
                                            ) : (
                                                <X size={17} className="text-red-500" />
                                            )}

                                            <span>
                                                Image transformations
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleSubscribe(plan)}
                                        disabled={
                                            actionLoading ||
                                            !!subscription ||
                                            isCurrentPlan
                                        }
                                        className={`w-full rounded-lg px-4 py-3 text-sm font-semibold transition ${
                                            isCurrentPlan
                                                ? "cursor-not-allowed bg-slate-100 text-slate-500"
                                                : subscription
                                                    ? "cursor-not-allowed bg-slate-100 text-slate-400"
                                                    : "bg-blue-600 text-white hover:bg-blue-700"
                                        }`}
                                    >
                                        {isCurrentPlan
                                            ? "Current Plan"
                                            : plan.price > 0
                                                ? "Payment Required"
                                                : subscription
                                                    ? "Already Subscribed"
                                                    : "Choose Free Plan"}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Subscription History */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="mb-5 text-xl font-bold text-slate-800">
                    Subscription History
                </h2>

                {history.length === 0 ? (
                    <p className="text-sm text-slate-500">
                        No subscription history available.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500">
                                    <th className="px-4 py-3 font-medium">Plan</th>
                                    <th className="px-4 py-3 font-medium">Start Date</th>
                                    <th className="px-4 py-3 font-medium">End Date</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {history.map((item) => (
                                    <tr
                                        key={item._id}
                                        className="border-b border-slate-100 last:border-0"
                                    >
                                        <td className="px-4 py-4 font-medium text-slate-800">
                                            {item.plan?.name || "Unknown"}
                                        </td>

                                        <td className="px-4 py-4 text-slate-600">
                                            {new Date(item.startDate).toLocaleDateString()}
                                        </td>

                                        <td className="px-4 py-4 text-slate-600">
                                            {item.endDate
                                                ? new Date(item.endDate).toLocaleDateString()
                                                : "—"}
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                item.status === "active"
                                                    ? "bg-green-50 text-green-700"
                                                    : item.status === "cancelled"
                                                        ? "bg-red-50 text-red-700"
                                                        : "bg-slate-100 text-slate-600"
                                            }`}>
                                                {item.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

        </div>
    );
}
