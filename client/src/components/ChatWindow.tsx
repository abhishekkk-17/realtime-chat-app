import { FormEvent, useEffect, useRef } from "react";
import type { Message, User } from "../types";

interface Props {
  room: string;
  user: User;
  messages: Message[];
  typing: string[];
  text: string;
  connected: boolean;
  onText: (v: string) => void;
  onSend: () => void;
  onMenu: () => void;
}

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function ChatWindow({ room, user, messages, typing, text, connected, onText, onSend, onMenu }: Props) {
  const bottom = useRef<HTMLDivElement>(null);

  // auto-scroll to the newest message
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  function submit(e: FormEvent) {
    e.preventDefault();
    onSend();
  }

  return (
    <main className="flex-1 flex flex-col min-w-0 h-screen">
      <header className="h-16 border-b border-line flex items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button onClick={onMenu} className="md:hidden text-xl" aria-label="Open rooms">☰</button>
          <h3 className="font-medium"><span className="text-ink/40"># </span>{room}</h3>
        </div>
        <span className={`text-xs font-mono ${connected ? "text-green-400" : "text-red-400"}`}>
          ● {connected ? "LIVE" : "RECONNECTING"}
        </span>
      </header>

      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-ink/40 text-sm mt-10">No messages yet. Say hello 👋</p>
        )}
        {messages.map((m) => {
          const mine = m.username === user.username;
          return (
            <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] md:max-w-[60%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
                <div className="flex items-baseline gap-2 mb-1 text-xs">
                  {!mine && <span style={{ color: m.color }} className="font-bold">{m.username}</span>}
                  <span className="text-ink/40">{time(m.createdAt)}</span>
                </div>
                <div
                  className={`px-4 py-2 rounded-2xl text-sm break-words ${
                    mine ? "bg-coral text-black rounded-br-sm" : "bg-panel border border-line rounded-bl-sm"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      <div className="h-6 px-6 text-xs text-ink/50">
        {typing.length > 0 && (
          <span className="dot-typing">
            {typing.join(", ")} {typing.length > 1 ? "are" : "is"} typing
            <span>.</span><span>.</span><span>.</span>
          </span>
        )}
      </div>

      <form onSubmit={submit} className="p-4 border-t border-line flex gap-3">
        <input
          value={text}
          onChange={(e) => onText(e.target.value)}
          placeholder={`Message #${room}`}
          maxLength={1000}
          className="flex-1 bg-panel border border-line rounded-full px-5 py-3 outline-none focus:border-coral text-sm"
        />
        <button
          disabled={!text.trim() || !connected}
          className="bg-coral text-black font-bold rounded-full px-6 disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </main>
  );
}
