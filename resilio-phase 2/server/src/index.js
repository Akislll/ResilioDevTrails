import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import policyRoutes from "./routes/policyRoutes.js";
import triggerRoutes from "./routes/triggerRoutes.js";
import claimRoutes from "./routes/claimRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import workerRoutes from "./routes/workerRoutes.js";

import { connectDB } from "./lib/db.js";
import { seedIfNeeded } from "./seed.js";

dotenv.config();

const app = express();


app.use(cors({
  origin: "https://resiliodevtrails.onrender.com",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true
}));


app.options("*", cors());


app.use(express.json());
app.use(morgan("dev"));



app.get("/api/health", (_, res) => {
  res.json({ ok: true, service: "resilio-api" });
});


app.use("/api/auth", authRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/triggers", triggerRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/worker", workerRoutes);


const PORT = process.env.PORT || 4000;


async function bootstrap() {
  await connectDB();
  await seedIfNeeded();

  app.listen(PORT, () => {
    console.log(`API listening on ${PORT}`);
  }).on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${PORT} already in use`);
      process.exit(1);
    }
    console.error("Server error:", err);
    process.exit(1);
  });
}

bootstrap().catch((error) => {
  console.error("Bootstrap failed", error);
  process.exit(1);
});
