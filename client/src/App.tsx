import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { User } from "./types";
import AuthForm from "./components/AuthForm";
import Chat from "./components/Chat";

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(!!localStorage.getItem("token"));

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  // Restore the session if a token is already saved
  useEffect(() => {
    if (!token) return;
    api.me(token)
      .then(({ user }) => setUser(user))
      .catch(logout)
      .finally(() => setChecking(false));
  }, [token, logout]);

  function handleAuth(t: string, u: User) {
    localStorage.setItem("token", t);
    setToken(t);
    setUser(u);
  }

  if (checking) return <div className="min-h-screen flex items-center justify-center text-ink/50">Loading...</div>;
  if (!token || !user) return <AuthForm onAuth={handleAuth} />;
  return <Chat token={token} user={user} onLogout={logout} />;
}
