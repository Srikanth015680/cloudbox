
import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
    {
        // User who owns this subscription
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Selected subscription plan
        plan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Plan",
            required: true
        },

        // Subscription start date
        startDate: {
            type: Date,
            required: true,
            default: Date.now
        },

        // Subscription expiry date
        endDate: {
            type: Date,
            default: null
        },

        // Subscription status
        status: {
            type: String,
            enum: ["active", "expired", "cancelled", "pending"],
            default: "active"
        },

        // Payment provider's subscription ID
        paymentSubscriptionId: {
            type: String,
            default: null
        },

        // Whether the subscription renews automatically
        autoRenew: {
            type: Boolean,
            default: false
        },

        // Date when the subscription was cancelled
        cancelledAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Find subscriptions belonging to a user
subscriptionSchema.index({ user: 1, status: 1 });

// Find subscriptions that have expired
subscriptionSchema.index({ endDate: 1, status: 1 });

const Subscription = mongoose.model(
    "Subscription",
    subscriptionSchema
);

export default Subscription;
