import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Policy from "../models/Policy.js";
import { signToken, requireAuth } from "../lib/auth.js";
import { getAIPricing } from "../services/aiPricing.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, phone, email, password, zones = [], platforms = [], trustScore = 85, tier = "Standard" } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      phone,
      email,
      passwordHash,
      zones,
      platforms,
      trustScore,
      role: "worker"
    });

    const ai = await getAIPricing({
      tier,
      trustScore,
      zones,
      platforms,
      zoneSignals: zones
    });

    const policy = await Policy.create({
      user: user._id,
      tier: ai.tier,
      weeklyPremium: ai.weeklyPremium,
      coverageCap: ai.coverageCap,
      zones,
      platforms,
      aiBreakdown: ai
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: sanitize(user),
      policy
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const token = signToken(user);
  const policy = await Policy.findOne({ user: user._id, status: "active" });
  res.json({ token, user: sanitize(user), policy });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub);
  const policy = await Policy.findOne({ user: req.user.sub, status: "active" });
  res.json({ user: sanitize(user), policy });
});

function sanitize(user) {
  return {
    id: user._id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    trustScore: user.trustScore,
    zones: user.zones,
    platforms: user.platforms,
    memberSince: user.memberSince,
    protectionDays: user.protectionDays,
    eventsCovered: user.eventsCovered
  };
}

export default router;
