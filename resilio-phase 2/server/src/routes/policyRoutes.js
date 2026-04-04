import express from "express";
import Policy from "../models/Policy.js";
import { requireAuth } from "../lib/auth.js";
import { getAIPricing } from "../services/aiPricing.js";

const router = express.Router();

router.get("/mine", requireAuth, async (req, res) => {
  const policy = await Policy.findOne({ user: req.user.sub, status: "active" });
  res.json(policy);
});

router.post("/quote", async (req, res) => {
  try {
    const ai = await getAIPricing(req.body);
    res.json(ai);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/mine", requireAuth, async (req, res) => {
  const policy = await Policy.findOne({ user: req.user.sub, status: "active" });
  if (!policy) return res.status(404).json({ message: "Policy not found" });

  const { tier, zones, platforms, weeklyPremium, coverageCap, aiBreakdown } = req.body;

  if (tier) policy.tier = tier;
  if (zones) policy.zones = zones;
  if (platforms) policy.platforms = platforms;
  if (weeklyPremium) policy.weeklyPremium = weeklyPremium;
  if (coverageCap) policy.coverageCap = coverageCap;
  if (aiBreakdown) policy.aiBreakdown = aiBreakdown;

  await policy.save();
  res.json(policy);
});

export default router;
