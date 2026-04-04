import express from "express";
import Claim from "../models/Claim.js";
import Payout from "../models/Payout.js";
import { requireAuth } from "../lib/auth.js";
import { evaluateAutoClaimForUser } from "../services/claimEngine.js";

const router = express.Router();

router.get("/mine", requireAuth, async (req, res) => {
  const claims = await Claim.find({ user: req.user.sub }).sort({ createdAt: -1 }).limit(20);
  const payouts = await Payout.find({ user: req.user.sub }).sort({ createdAt: -1 }).limit(20);
  res.json({ claims, payouts });
});

router.post("/auto-detect", requireAuth, async (req, res) => {
  try {
    const result = await evaluateAutoClaimForUser(req.user.sub, req.body.zone);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
