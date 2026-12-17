import "dotenv/config";
import http from "http";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import roomRoutes from "./routes/rooms.js";
import Room from "./models/Room.js";
import { setupSocket } from "./socket.js";

const PORT = process.env.PORT || 5001;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const app = express();
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

app.get("/", (_req, res) => res.json({ status: "ok", service: "realtime-chat-api" }));
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);

const server = http.createServer(app);
setupSocket(server, CLIENT_URL);

// Create a few starter rooms the first time the app runs
async function seedRooms() {
  if ((await Room.countDocuments()) > 0) return;
  await Room.insertMany([
    { name: "general", description: "Talk about anything" },
    { name: "tech", description: "Code, tools and tech news" },
    { name: "placements", description: "Interview and placement prep" },
  ]);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    await seedRooms();
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
