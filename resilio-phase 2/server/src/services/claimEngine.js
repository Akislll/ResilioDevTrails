import Claim from "../models/Claim.js";
import Policy from "../models/Policy.js";
import Payout from "../models/Payout.js";
import User from "../models/User.js";
import { aggregateTriggers } from "./mockSignals.js";

const triggerHourMap = {
  "heavy-rain": 4,
  heatwave: 5,
  "air-quality": 3,
  waterlogging: 6,
  "social-curfew": 5
};

export async function evaluateAutoClaimForUser(userId, zoneOverride) {
  const user = await User.findById(userId);
  const policy = await Policy.findOne({ user: userId, status: "active" });

  if (!user || !policy) {
    throw new Error("User or active policy missing");
  }

  const zone = zoneOverride || user.zones?.[0] || policy.zones?.[0] || "Koramangala";
  const { signal, active, highest } = aggregateTriggers(zone);

  if (!highest) {
    return { created: false, message: "No active disruption" };
  }

  const existing = await Claim.findOne({
    user: userId,
    zone,
    triggerType: highest.type,
    createdAt: { $gte: new Date(Date.now() - 1000 * 60 * 60 * 12) }
  });

  if (existing) {
    return { created: false, message: "Recent claim already exists", claim: existing };
  }

  const estimatedLossHours = triggerHourMap[highest.type] || 4;
  const rawPayout = 120 * estimatedLossHours * highest.severity;
  const payoutAmount = Math.min(policy.coverageCap, Math.round(rawPayout));

  const claim = await Claim.create({
    user: user._id,
    policy: policy._id,
    zone,
    triggerType: highest.type,
    sourceSignals: [signal],
    severity: highest.severity,
    estimatedLossHours,
    payoutAmount,
    status: "auto-verified",
    explanation: `Auto-verified using ${active.length} corroborated signals in ${zone}`
  });

  const payout = await Payout.create({
    user: user._id,
    claim: claim._id,
    amount: payoutAmount,
    status: "processing"
  });

  claim.status = "processing";
  await claim.save();

  payout.status = "credited";
  payout.creditedAt = new Date();
  await payout.save();

  claim.status = "credited";
  await claim.save();

  user.eventsCovered += 1;
  user.protectionDays += 1;
  await user.save();

  return { created: true, claim, payout, signal };
}