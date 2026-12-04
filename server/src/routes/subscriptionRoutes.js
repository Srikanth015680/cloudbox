
import express from "express";

import {
    getPlans,
    getMySubscription,
    subscribeToPlan,
    cancelSubscription,
    getSubscriptionHistory
} from "../controllers/subscriptionController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// View available subscription plans
router.get("/plans", getPlans);

// All remaining routes require login
router.use(authMiddleware);

// Get current subscription
router.get("/my-subscription", getMySubscription);

// Subscribe to a plan
router.post("/subscribe", subscribeToPlan);

// Cancel subscription
router.patch("/cancel/:subscriptionId", cancelSubscription);
// Get subscription history
router.get("/history", getSubscriptionHistory);

export default router;
