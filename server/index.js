import "dotenv/config";
import express from "express";
import { initialize } from "./models/database.js";
import { randomBytes } from "node:crypto";
process.env.JWT_SECRET ||= randomBytes(32).toString("hex");
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import routes from "./routes/index.js";
import { errorHandler } from "./utils/errors.js";
const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));
app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  }),
);
app.get("/api/health", (req, res) =>
  res.json({
    ok: true,
    database: "MongoDB",
  }),
);
app.use("/api", routes);
app.use((req, res) => res.status(404).json({ message: "Endpoint not found" }));
app.use(errorHandler);
try {
  await initialize();
} catch (error) {
  console.error("MongoDB startup failed:", error.message);
  process.exit(1);
}
app.listen(Number(process.env.PORT) || 5000, "127.0.0.1", () =>
  console.log("RIDELINE API http://localhost:5000"),
);
