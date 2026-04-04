import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Policy from "./models/Policy.js";
import Claim from "./models/Claim.js";
import Payout from "./models/Payout.js";

export async function seedIfNeeded() {
  const count = await User.countDocuments();
  if (count > 0) return;

  const workerPassword = await bcrypt.hash("Password@123", 10);
  const adminPassword = await bcrypt.hash("Admin@123", 10);

  const worker = await User.create({
    name: "Rajesh Kumar",
    phone: "+91 98765 43210",
    email: "worker@resilio.app",
    passwordHash: workerPassword,
    role: "worker",
    trustScore: 94,
    zones: ["Koramangala", "Indiranagar"],
    platforms: ["Zomato", "Swiggy"],
    protectionDays: 78,
    eventsCovered: 12
  });

  await User.create({
    name: "Admin User",
    phone: "+91 90000 11111",
    email: "admin@resilio.app",
    passwordHash: adminPassword,
    role: "admin",
    trustScore: 99
  });

  const policy = await Policy.create({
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

  const claim = await Claim.create({
    user: worker._id,
    policy: policy._id,
    zone: "Koramangala",
    triggerType: "heavy-rain",
    severity: 1.3,
    estimatedLossHours: 4,
    payoutAmount: 624,
    status: "credited",
    explanation: "Auto-verified using weather and waterlogging triggers",
    sourceSignals: [{ rainfallMmHr: 44, floodRisk: 0.8 }]
  });

  await Payout.create({
    user: worker._id,
    claim: claim._id,
    amount: 624,
    status: "credited",
    creditedAt: new Date()
  });

  console.log("Seeded demo data");
}
