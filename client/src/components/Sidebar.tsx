import { FormEvent, useState } from "react";
import type { OnlineUser, Room, User } from "../types";

interface Props {
  rooms: Room[];
  active: string;
  user: User;
  online: OnlineUser[];
  onSelect: (name: string) => void;
  onCreate: (name: string) => Promise<void>;
  onLogout: () => void;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ rooms, active, user, online, onSelect, onCreate, onLogout, open, onClose }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function create(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await onCreate(name);
      setName("");
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create room");
    }
  }

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/60 z-10 md:hidden" onClick={onClose} />}
      <aside
        className={`fixed md:static z-20 inset-y-0 left-0 w-72 bg-panel border-r border-line flex flex-col transition-transform ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-5 border-b border-line">
          <h2 className="font-serif text-2xl">
            Pulse <span className="italic text-coral">Chat</span>
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <p className="font-mono text-[10px] tracking-widest text-ink/40 px-2 mb-2">ROOMS</p>
          {rooms.map((r) => (
            <button
              key={r._id}
              onClick={() => { onSelect(r.name); onClose(); }}
              className={`w-full text-left px-3 py-2 rounded-lg mb-1 text-sm ${
                active === r.name ? "bg-coral/15 text-coral" : "text-ink/80 hover:bg-white/5"
              }`}
            >
              <span className="opacity-50"># </span>{r.name}
            </button>
          ))}

          <form onSubmit={create} className="mt-3 px-1">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="+ New room"
              className="w-full bg-bg border border-line rounded-lg px-3 py-2 text-sm outline-none focus:border-coral"
            />
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
          </form>

          <p className="font-mono text-[10px] tracking-widest text-ink/40 px-2 mt-6 mb-2">
            ONLINE IN #{active.toUpperCase()} ({online.length})
          </p>
          {online.map((u) => (
            <div key={u.username} className="flex items-center gap-2 px-3 py-1.5 text-sm">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              <span style={{ color: u.color }}>{u.username}</span>
              {u.username === user.username && <span className="text-ink/40 text-xs">(you)</span>}
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-line flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-black font-bold text-sm"
              style={{ background: user.color }}
            >
              {user.username[0].toUpperCase()}
            </span>
            <span className="text-sm">{user.username}</span>
          </div>
          <button onClick={onLogout} className="text-xs text-ink/50 hover:text-coral">Log out</button>
        </div>
      </aside>
    </>
  );
}
