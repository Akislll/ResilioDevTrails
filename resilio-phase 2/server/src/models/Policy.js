import mongoose from "mongoose";

const policySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tier: { type: String, enum: ["Basic", "Standard", "Premium"], default: "Standard" },
    weeklyPremium: { type: Number, required: true },
    coverageCap: { type: Number, required: true },
    status: { type: String, enum: ["active", "paused", "expired"], default: "active" },
    zones: [{ type: String }],
    platforms: [{ type: String }],
    aiBreakdown: { type: Object, default: {} }
  },
  { timestamps: true }
);

export default mongoose.model("Policy", policySchema);
