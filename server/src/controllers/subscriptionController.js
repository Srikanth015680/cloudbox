
import Plan from "../models/Plan.js";
import Subscription from "../models/Subscription.js";

import ApiError from "../utils/ApiError.js";
import createActivity from "../utils/createActivity.js";
import createAuditLog from "../utils/createAuditLog.js";

// Get all available plans
export const getPlans = async (req, res) => {
    const plans = await Plan.find({
        isActive: true
    }).sort({ price: 1 });

    res.status(200).json({
        success: true,
        count: plans.length,
        plans
    });
};

// Get the current user's subscription
export const getMySubscription = async (req, res) => {
    const subscription = await Subscription.findOne({
        user: req.user._id,
        status: "active"
    })
        .populate("plan")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        subscription
    });
};

// Subscribe to a plan
export const subscribeToPlan = async (req, res) => {
    const { planId } = req.body;

    if (!planId) {
        throw new ApiError(400, "Plan ID is required");
    }

    const plan = await Plan.findOne({
        _id: planId,
        isActive: true
    });

    if (!plan) {
        throw new ApiError(404, "Plan not found");
    }

    const existingSubscription = await Subscription.findOne({
        user: req.user._id,
        status: "active"
    });

    if (existingSubscription) {
        throw new ApiError(
            400,
            "You already have an active subscription"
        );
    }

    // Paid plans require payment verification first.
    if (plan.price > 0) {
        throw new ApiError(
            400,
            "Payment is required before activating this plan"
        );
    }

    const subscription = await Subscription.create({
        user: req.user._id,
        plan: plan._id,
        status: "active",
        startDate: new Date()
    });

    const populatedSubscription = await Subscription.findById(
        subscription._id
    ).populate("plan");

    // Record activity
    await createActivity({
        user: req.user._id,
        action: "subscription_changed",
        description: `Subscribed to ${plan.name} plan`,
        resourceId: subscription._id,
        resourceType: "subscription",
        ipAddress: req.ip
    });

    // Record subscription creation audit
    await createAuditLog({
        user: req.user._id,
        action: "subscription_created",
        description: `Subscribed to ${plan.name} plan`,
        details: {
            subscriptionId: subscription._id,
            planId: plan._id,
            planName: plan.name,
            price: plan.price,
            status: subscription.status
        }
    });

    res.status(201).json({
        success: true,
        message: "Subscription activated successfully",
        subscription: populatedSubscription
    });
};

// Cancel the current subscription
export const cancelSubscription = async (req, res) => {
    const subscription = await Subscription.findOne({
        _id: req.params.subscriptionId,
        user: req.user._id,
        status: "active"
    });

    if (!subscription) {
        throw new ApiError(404, "Active subscription not found");
    }

    subscription.status = "cancelled";
    subscription.autoRenew = false;
    subscription.cancelledAt = new Date();

    await subscription.save();

    const plan = await Plan.findById(subscription.plan);

    // Record activity
    await createActivity({
        user: req.user._id,
        action: "subscription_changed",
        description: `Cancelled ${plan?.name || "subscription"} plan`,
        resourceId: subscription._id,
        resourceType: "subscription",
        ipAddress: req.ip
    });

    // Record subscription cancellation audit
    await createAuditLog({
        user: req.user._id,
        action: "subscription_cancelled",
        description: `Cancelled ${plan?.name || "subscription"} plan`,
        details: {
            subscriptionId: subscription._id,
            planId: subscription.plan,
            planName: plan?.name || "Unknown",
            status: subscription.status,
            autoRenew: subscription.autoRenew
        }
    });

    res.status(200).json({
        success: true,
        message: "Subscription cancelled successfully",
        subscription
    });
};

// Get subscription history
export const getSubscriptionHistory = async (req, res) => {
    const subscriptions = await Subscription.find({
        user: req.user._id
    })
        .populate("plan")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: subscriptions.length,
        subscriptions
    });
};
