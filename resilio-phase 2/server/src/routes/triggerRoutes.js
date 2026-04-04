import express from "express";
import { requireAuth } from "../lib/auth.js";
import { aggregateTriggers, getZoneSignal } from "../services/mockSignals.js";

const router = express.Router();

router.get("/zone/:zone", requireAuth, async (req, res) => {
  const zone = decodeURIComponent(req.params.zone);
  const data = aggregateTriggers(zone);
  res.json(data);
});

router.get("/mock-weather", requireAuth, async (req, res) => {
  const zone = req.query.zone || "Koramangala";
  res.json(getZoneSignal(zone));
});

export default router;
