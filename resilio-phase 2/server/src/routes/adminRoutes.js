import express from "express";
import User from "../models/User.js";
import Policy from "../models/Policy.js";
import Claim from "../models/Claim.js";
import Payout from "../models/Payout.js";
import { requireAuth, requireRole } from "../lib/auth.js";
import { aggregateTriggers } from "../services/mockSignals.js";

const router = express.Router();

router.get("/overview", requireAuth, requireRole("admin"), async (req, res) => {
  const users = await User.find({ role: "worker" }).sort({ createdAt: -1 });
  const policies = await Policy.find();
  const claims = await Claim.find().sort({ createdAt: -1 });
  const payouts = await Payout.find().sort({ createdAt: -1 });

  const zones = ["Koramangala", "Indiranagar", "Whitefield", "HSR Layout", "MG Road", "Jayanagar"];
  const zoneRisk = zones.map((zone) => {
    const { active, highest } = aggregateTriggers(zone);
    return {
      zone,
      activeEvents: active.length,
      severity: highest?.severity || 0,
      level: !highest ? "low" : highest.severity >= 1.2 ? "high" : "medium"
    };
  });

  const weeklyPremiumRevenue = policies.reduce((sum, p) => sum + p.weeklyPremium, 0);
  const payoutVolume = payouts.reduce((sum, p) => sum + p.amount, 0);
  const reservePool = Math.max(weeklyPremiumRevenue * 52 - payoutVolume, 840000);
  const activeEvents = claims.filter((c) => ["detected", "auto-verified", "processing"].includes(c.status)).length;

  res.json({
    cards: {
      activeMembers: users.length,
      activeEvents,
      poolBalance: reservePool,
      pendingPayouts: payouts.filter((p) => p.status !== "credited").reduce((sum, p) => sum + p.amount, 0),
      avgTrustScore: users.length ? Math.round(users.reduce((s, u) => s + u.trustScore, 0) / users.length) : 0,
      totalProtection: claims.reduce((sum, claim) => sum + claim.payoutAmount, 0)
    },
    zoneRisk,
    members: users.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      trustScore: u.trustScore,
      platforms: u.platforms,
      memberSince: u.memberSince
    })),
    claims: claims.slice(0, 20),
    payouts: payouts.slice(0, 20),
    finance: {
      weeklyPremiumRevenue,
      payoutVolume,
      reservePool,
      netMargin: weeklyPremiumRevenue ? Number((((weeklyPremiumRevenue - payoutVolume) / weeklyPremiumRevenue) * 100).toFixed(1)) : 0
    }
  });
});

export default router;
