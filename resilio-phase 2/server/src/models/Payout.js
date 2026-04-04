import mongoose from "mongoose";

const payoutSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    claim: { type: mongoose.Schema.Types.ObjectId, ref: "Claim", required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["scheduled", "processing", "credited"], default: "scheduled" },
    creditedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("Payout", payoutSchema);
