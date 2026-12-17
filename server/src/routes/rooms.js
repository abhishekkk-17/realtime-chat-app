import { Router } from "express";
import Room from "../models/Room.js";
import Message from "../models/Message.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (_req, res) => {
  const rooms = await Room.find().sort({ createdAt: 1 });
  res.json(rooms);
});

router.post("/", async (req, res) => {
  try {
    const name = (req.body.name || "").trim().toLowerCase().replace(/\s+/g, "-");
    if (!/^[a-z0-9-]{2,24}$/.test(name)) {
      return res.status(400).json({ message: "Room name: 2-24 letters, numbers or dashes" });
    }
    const exists = await Room.findOne({ name });
    if (exists) return res.status(409).json({ message: "Room already exists" });
    const room = await Room.create({ name, description: req.body.description || "", createdBy: req.user.username });
    res.status(201).json(room);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

// Last 50 messages of a room (oldest first)
router.get("/:name/messages", async (req, res) => {
  const messages = await Message.find({ room: req.params.name }).sort({ createdAt: -1 }).limit(50);
  res.json(messages.reverse());
});

export default router;
