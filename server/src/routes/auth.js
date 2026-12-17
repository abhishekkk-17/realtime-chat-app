import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken, requireAuth } from "../middleware/auth.js";

const router = Router();
const COLORS = ["#E8845C", "#6FCF97", "#56CCF2", "#BB6BD9", "#F2C94C", "#EB5757", "#2D9CDB"];

router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: "Username and password are required" });
    if (username.trim().length < 3) return res.status(400).json({ message: "Username must be at least 3 characters" });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });

    const exists = await User.findOne({ username: username.trim() });
    if (exists) return res.status(409).json({ message: "Username already taken" });

    const hashed = await bcrypt.hash(password, 10);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const user = await User.create({ username: username.trim(), password: hashed, color });
    res.status(201).json({ token: signToken(user), user: { id: user._id, username: user.username, color: user.color } });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username: (username || "").trim() });
    if (!user) return res.status(401).json({ message: "Invalid username or password" });
    const ok = await bcrypt.compare(password || "", user.password);
    if (!ok) return res.status(401).json({ message: "Invalid username or password" });
    res.json({ token: signToken(user), user: { id: user._id, username: user.username, color: user.color } });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: { id: req.user.id, username: req.user.username, color: req.user.color } });
});

export default router;
