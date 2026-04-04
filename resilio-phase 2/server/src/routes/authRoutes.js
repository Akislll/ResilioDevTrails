import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Policy from "../models/Policy.js";
import { signToken, requireAuth } from "../lib/auth.js";
import { getAIPricing } from "../services/aiPricing.js";

const router = express.Router();

function getFallbackPricing(tier = "Standard") {
  if (tier === "Basic") {
    return {
      tier: "Basic",
      weeklyPremium: 20,
      coverageCap: 800,
      recommendation: "Fallback pricing used for demo reliability."
    };
  }

  if (tier === "Premium") {
    return {
      tier: "Premium",
      weeklyPremium: 80,
      coverageCap: 3500,
      recommendation: "Fallback pricing used for demo reliability."
    };
  }

  return {
    tier: "Standard",
    weeklyPremium: 40,
    coverageCap: 1800,
    recommendation: "Fallback pricing used for demo reliability."
  };
}

async function ensureDemoWorker() {
  const passwordHash = await bcrypt.hash("Password@123", 10);

  const worker = await User.findOneAndUpdate(
    { email: "worker@resilio.app" },
    {
      name: "Rajesh Kumar",
      phone: "+91 98765 43210",
      email: "worker@resilio.app",
      passwordHash,
      role: "worker",
      trustScore: 94,
      zones: ["Koramangala", "Indiranagar"],
      platforms: ["Zomato", "Swiggy"],
      protectionDays: 78,
      eventsCovered: 12
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  let policy = await Policy.findOne({ user: worker._id, status: "active" });

  if (!policy) {
    policy = await Policy.create({
      user: worker._id,
      tier: "Standard",
      weeklyPremium: 40,
      coverageCap: 1800,
      status: "active",
      zones: worker.zones,
      platforms: worker.platforms,
      aiBreakdown: {
        weeklyPremium: 40,
        coverageCap: 1800,
        recommendation: "Balanced cover with moderate high-risk urban zone exposure."
      }
    });
  }

  return { user: worker, policy };
}

async function ensureDemoAdmin() {
  const passwordHash = await bcrypt.hash("Admin@123", 10);

  const admin = await User.findOneAndUpdate(
    { email: "admin@resilio.app" },
    {
      name: "Admin User",
      phone: "+91 90000 11111",
      email: "admin@resilio.app",
      passwordHash,
      role: "admin",
      trustScore: 99
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return { user: admin, policy: null };
}

router.post("/register", async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      password,
      zones = [],
      platforms = [],
      trustScore = 85,
      tier = "Standard"
    } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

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

    let ai;
    try {
      ai = await getAIPricing({
        tier,
        trustScore,
        zones,
        platforms,
        zoneSignals: zones
      });
    } catch (error) {
      console.error("AI pricing failed during register, using fallback:", error.message);
      ai = getFallbackPricing(tier);
    }

    const policy = await Policy.create({
      user: user._id,
      tier: ai.tier,
      weeklyPremium: ai.weeklyPremium,
      coverageCap: ai.coverageCap,
      zones,
      platforms,
      aiBreakdown: ai,
      status: "active"
    });

    const token = signToken(user);

    res.status(201).json({
      token,
      user: sanitize(user),
      policy
    });
  } catch (error) {
    console.error("Registration failed:", error);
    res.status(500).json({ message: error.message || "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (email === "worker@resilio.app" && password === "Password@123") {
      const passwordHash = await bcrypt.hash("Password@123", 10);

      const worker = await User.findOneAndUpdate(
        { email: "worker@resilio.app" },
        {
          name: "Rajesh Kumar",
          phone: "+91 98765 43210",
          email: "worker@resilio.app",
          passwordHash,
          role: "worker",
          trustScore: 94,
          zones: ["Koramangala", "Indiranagar"],
          platforms: ["Zomato", "Swiggy"],
          protectionDays: 78,
          eventsCovered: 12
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      let policy = await Policy.findOne({ user: worker._id, status: "active" });
      if (!policy) {
        policy = await Policy.create({
          user: worker._id,
          tier: "Standard",
          weeklyPremium: 40,
          coverageCap: 1800,
          status: "active",
          zones: worker.zones,
          platforms: worker.platforms,
          aiBreakdown: {
            weeklyPremium: 40,
            coverageCap: 1800,
            recommendation: "Balanced cover with moderate high-risk urban zone exposure."
          }
        });
      }

      const token = signToken(worker);
      return res.json({ token, user: sanitize(worker), policy });
    }

   
    if (email === "admin@resilio.app" && password === "Admin@123") {
      const passwordHash = await bcrypt.hash("Admin@123", 10);

      const admin = await User.findOneAndUpdate(
        { email: "admin@resilio.app" },
        {
          name: "Admin User",
          phone: "+91 90000 11111",
          email: "admin@resilio.app",
          passwordHash,
          role: "admin",
          trustScore: 99
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const token = signToken(admin);
      return res.json({ token, user: sanitize(admin), policy: null });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken(user);
    const policy = await Policy.findOne({ user: user._id, status: "active" });

    res.json({ token, user: sanitize(user), policy });
  } catch (error) {
    console.error("Login failed:", error);
    res.status(500).json({ message: "Login failed" });
  }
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
