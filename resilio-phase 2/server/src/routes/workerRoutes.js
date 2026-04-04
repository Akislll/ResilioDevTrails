import express from "express";
import User from "../models/User.js";
import Policy from "../models/Policy.js";
import Claim from "../models/Claim.js";
import Payout from "../models/Payout.js";
import { requireAuth } from "../lib/auth.js";
import { aggregateTriggers } from "../services/mockSignals.js";

const router = express.Router();

router.get("/dashboard", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub);
  const policy = await Policy.findOne({ user: req.user.sub, status: "active" });
  const claims = await Claim.find({ user: req.user.sub }).sort({ createdAt: -1 }).limit(5);
  const payouts = await Payout.find({ user: req.user.sub }).sort({ createdAt: -1 }).limit(5);
  const zone = user.zones?.[0] || "Koramangala";
  const triggers = aggregateTriggers(zone);

  res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      trustScore: user.trustScore,
      zones: user.zones,
      platforms: user.platforms,
      protectionDays: user.protectionDays,
      eventsCovered: user.eventsCovered,
      memberSince: user.memberSince
    },
    policy,
    claims,
    payouts,
    triggers
  });
});

export default router;
