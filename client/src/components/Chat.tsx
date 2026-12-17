import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { API_URL, api } from "../api";
import type { Message, OnlineUser, Room, User } from "../types";
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";

interface Props { token: string; user: User; onLogout: () => void }

export default function Chat({ token, user, onLogout }: Props) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [active, setActive] = useState("general");
  const [messages, setMessages] = useState<Message[]>([]);
  const [online, setOnline] = useState<OnlineUser[]>([]);
  const [typing, setTyping] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [connected, setConnected] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const activeRef = useRef(active);
  const typingTimer = useRef<number | undefined>(undefined);
  activeRef.current = active;

  // 1) Load rooms once
  useEffect(() => {
    api.rooms(token).then(setRooms).catch(() => onLogout());
  }, [token, onLogout]);

  // 2) Open the socket connection once
  useEffect(() => {
    const socket = io(API_URL, { auth: { token } });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("room:join", activeRef.current); // re-join after reconnect
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", (err) => { if (err.message === "Unauthorized") onLogout(); });

    socket.on("message:new", (msg: Message) => {
      if (msg.room === activeRef.current) setMessages((prev) => [...prev, msg]);
    });
    socket.on("presence", (p: { room: string; users: OnlineUser[] }) => {
      if (p.room === activeRef.current) setOnline(p.users);
    });
    socket.on("typing", (t: { room: string; username: string; isTyping: boolean }) => {
      if (t.room !== activeRef.current) return;
      setTyping((prev) => {
        const without = prev.filter((n) => n !== t.username);
        return t.isTyping ? [...without, t.username] : without;
      });
    });

    return () => { socket.disconnect(); };
  }, [token, onLogout]);

  // 3) When the active room changes: join it and load history
  useEffect(() => {
    setMessages([]);
    setTyping([]);
    setOnline([]);
    socketRef.current?.emit("room:join", active);
    api.messages(token, active).then(setMessages).catch(() => {});
  }, [active, token]);

  const send = useCallback(() => {
    const value = text.trim();
    if (!value) return;
    socketRef.current?.emit("message:send", { room: active, text: value });
    socketRef.current?.emit("typing", { room: active, isTyping: false });
    window.clearTimeout(typingTimer.current);
    setText("");
  }, [text, active]);

  function handleText(v: string) {
    setText(v);
    const socket = socketRef.current;
    socket?.emit("typing", { room: active, isTyping: true });
    window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => {
      socket?.emit("typing", { room: active, isTyping: false });
    }, 1500);
  }

  async function createRoom(name: string) {
    const room = await api.createRoom(token, name);
    setRooms((prev) => [...prev, room]);
    setActive(room.name);
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        rooms={rooms}
        active={active}
        user={user}
        online={online}
        onSelect={setActive}
        onCreate={createRoom}
        onLogout={onLogout}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <ChatWindow
        room={active}
        user={user}
        messages={messages}
        typing={typing}
        text={text}
        connected={connected}
        onText={handleText}
        onSend={send}
        onMenu={() => setMenuOpen(true)}
      />
    </div>
  );
}
