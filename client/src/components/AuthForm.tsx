import { FormEvent, useState } from "react";
import { api } from "../api";
import type { User } from "../types";

interface Props { onAuth: (token: string, user: User) => void }

export default function AuthForm({ onAuth }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const fn = mode === "login" ? api.login : api.register;
      const { token, user } = await fn(username, password);
      onAuth(token, user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs tracking-widest text-coral mb-3">● REAL-TIME CHAT</p>
        <h1 className="font-serif text-5xl leading-none mb-2">
          Pulse <span className="italic text-coral">Chat</span>
        </h1>
        <p className="text-ink/60 mb-8 text-sm">Join a room and talk live. No refresh needed.</p>

        <form onSubmit={submit} className="space-y-3">
          <input
            className="w-full bg-panel border border-line rounded-lg px-4 py-3 outline-none focus:border-coral"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
          <input
            className="w-full bg-panel border border-line rounded-lg px-4 py-3 outline-none focus:border-coral"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            disabled={loading}
            className="w-full bg-coral text-black font-bold rounded-lg py-3 hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <button
          className="mt-5 text-sm text-ink/60 hover:text-coral"
          onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
        >
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>
      </div>
    </div>
  );
}
