import { Server } from "socket.io";
import Message from "./models/Message.js";
import { verifyToken } from "./middleware/auth.js";

export function setupSocket(httpServer, clientUrl) {
  const io = new Server(httpServer, { cors: { origin: clientUrl, methods: ["GET", "POST"] } });

  // socket.id -> { username, color, rooms:Set }
  const sessions = new Map();

  // Unique usernames currently in a room
  function roomUsers(room) {
    const seen = new Map();
    for (const s of sessions.values()) {
      if (s.rooms.has(room)) seen.set(s.username, s.color);
    }
    return [...seen].map(([username, color]) => ({ username, color }));
  }

  function broadcastPresence(room) {
    io.to(room).emit("presence", { room, users: roomUsers(room) });
  }

  // 1) Authenticate every connection with the JWT
  io.use((socket, next) => {
    try {
      const user = verifyToken(socket.handshake.auth?.token);
      socket.user = user;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const { username, color } = socket.user;
    sessions.set(socket.id, { username, color, rooms: new Set() });

    // 2) Join a room
    socket.on("room:join", (room) => {
      if (typeof room !== "string") return;
      const session = sessions.get(socket.id);
      // leave previously joined rooms (one active room at a time)
      for (const old of session.rooms) {
        if (old !== room) {
          socket.leave(old);
          session.rooms.delete(old);
          socket.to(old).emit("typing", { room: old, username, isTyping: false });
          broadcastPresence(old);
        }
      }
      socket.join(room);
      session.rooms.add(room);
      broadcastPresence(room);
      socket.to(room).emit("system", { room, text: `${username} joined the room` });
    });

    // 3) Send a message: save it, then push to everyone in the room
    socket.on("message:send", async ({ room, text }, ack) => {
      try {
        const clean = (text || "").toString().trim().slice(0, 1000);
        if (!room || !clean) return ack?.({ ok: false });
        const msg = await Message.create({ room, username, color, text: clean });
        io.to(room).emit("message:new", msg);
        ack?.({ ok: true });
      } catch {
        ack?.({ ok: false });
      }
    });

    // 4) Typing indicator
    socket.on("typing", ({ room, isTyping }) => {
      socket.to(room).emit("typing", { room, username, isTyping: !!isTyping });
    });

    // 5) Disconnect: update presence in every room the user was in
    socket.on("disconnect", () => {
      const session = sessions.get(socket.id);
      sessions.delete(socket.id);
      if (!session) return;
      for (const room of session.rooms) {
        io.to(room).emit("typing", { room, username, isTyping: false });
        broadcastPresence(room);
      }
    });
  });

  return io;
}
