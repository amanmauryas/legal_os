"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-context";
import { Scale, LogIn, ShieldAlert } from "lucide-react";
import ThemeToggle from "@/components/theme-toggle";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setError(null);
    setIsLoading(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${API_URL}/api/auth/login-json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errorJson = await res.json();
        throw new Error(errorJson.detail || "Authentication failed");
      }

      const data = await res.json();
      login(data.access_token, data);
    } catch (err: any) {
      setError(err.message || "Failed to connect to backend server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (quickEmail: string, quickPass: string) => {
    setEmail(quickEmail);
    setPassword(quickPass);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-tr from-zinc-100 to-zinc-50 dark:from-zinc-950 dark:to-zinc-900 px-4 transition-colors duration-300 relative">
      {/* Floating Theme Toggle */}
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md space-y-8 bg-white dark:bg-zinc-900/60 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800/80 shadow-xl backdrop-blur-lg">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 dark:bg-indigo-500/10 flex items-center justify-center text-white dark:text-indigo-400 shadow-md">
            <Scale className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Sign in to LegalFlow AI
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Unified practice management & AI generation
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 flex items-start gap-3 text-red-600 dark:text-red-400 text-xs">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="advocate@firm.com"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all duration-200"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all duration-200"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium shadow-md shadow-indigo-600/20 active:scale-98 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Pre-fills */}
        <div className="border-t border-zinc-100 dark:border-zinc-800 pt-5 space-y-3">
          <p className="text-center text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
            Quick demo login (Seeded accounts)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickLogin("admin@apexlegal.com", "adminpassword")}
              className="px-3 py-2 rounded-xl text-left border border-zinc-200 dark:border-zinc-800 hover:border-indigo-600 dark:hover:border-indigo-500 bg-zinc-50 dark:bg-zinc-950/30 hover:bg-white dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-all duration-200"
            >
              <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">Firm Admin</p>
              <p className="text-[11px] truncate font-medium">Harish Salve</p>
            </button>
            <button
              onClick={() => handleQuickLogin("advocate@apexlegal.com", "advocatepassword")}
              className="px-3 py-2 rounded-xl text-left border border-zinc-200 dark:border-zinc-800 hover:border-indigo-600 dark:hover:border-indigo-500 bg-zinc-50 dark:bg-zinc-950/30 hover:bg-white dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-all duration-200"
            >
              <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">Advocate</p>
              <p className="text-[11px] truncate font-medium">Rohan Gupta</p>
            </button>
          </div>
        </div>

        {/* Self Registration Redirect */}
        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          New firm?{" "}
          <Link
            href="/register"
            className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Register Here
          </Link>
        </p>
      </div>
    </div>
  );
}
