import mongoose from "mongoose";

const claimSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    policy: { type: mongoose.Schema.Types.ObjectId, ref: "Policy", required: true },
    zone: { type: String, required: true },
    triggerType: { type: String, required: true },
    sourceSignals: [{ type: Object }],
    severity: { type: Number, required: true },
    estimatedLossHours: { type: Number, required: true },
    payoutAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["detected", "auto-verified", "processing", "credited", "rejected"],
      default: "detected"
    },
    explanation: String
  },
  { timestamps: true }
);

export default mongoose.model("Claim", claimSchema);
