import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: String,
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["worker", "admin"], default: "worker" },
    trustScore: { type: Number, default: 85 },
    zones: [{ type: String }],
    platforms: [{ type: String }],
    memberSince: { type: Date, default: Date.now },
    protectionDays: { type: Number, default: 0 },
    eventsCovered: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
