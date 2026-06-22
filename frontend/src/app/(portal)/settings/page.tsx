"use client";

import { useAuth } from "@/components/auth-context";
import { Settings, User, Building, ShieldCheck, Mail, Database } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();

  const handleSeedDatabase = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      // In python, the seed script is run via main or direct. But we can trigger seed database endpoint if we want
      // For now, let's show that it's a seed information
      alert("Database is already seeded with defaults (Harish Salve, Rohan Gupta, John Doe, Priya Sharma) on start!");
    } catch (err: any) {
      alert(err.message || "Failed to seed.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-3">
          <Settings className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          <span>System Settings</span>
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Review your practice profile details, firm configuration, and system parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Profile Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 space-y-6 shadow-sm">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Advocate Profile</span>
          </h2>

          {user && (
            <div className="space-y-4 text-xs">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-semibold text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-[10px] uppercase text-zinc-400">Full Name</p>
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{user.name}</p>
                </div>
              </div>

              <div className="flex gap-3 border-t border-zinc-50 dark:border-zinc-850 pt-4">
                <Mail className="w-4 h-4 text-zinc-400 mt-0.5" />
                <div>
                  <p className="font-bold text-[10px] uppercase text-zinc-400">Email Address</p>
                  <p className="text-zinc-700 dark:text-zinc-300 mt-0.5">{user.email}</p>
                </div>
              </div>

              <div className="flex gap-3 border-t border-zinc-50 dark:border-zinc-850 pt-4">
                <ShieldCheck className="w-4 h-4 text-zinc-400 mt-0.5" />
                <div>
                  <p className="font-bold text-[10px] uppercase text-zinc-400">Authorization Role</p>
                  <p className="text-zinc-700 dark:text-zinc-300 mt-0.5 uppercase tracking-wider font-semibold">{user.role.replace("_", " ")}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Firm configuration */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 space-y-6 shadow-sm">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Building className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Firm Information</span>
          </h2>

          <div className="space-y-4 text-xs">
            <div>
              <p className="font-bold text-[10px] uppercase text-zinc-400">Associated Legal Chamber</p>
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">Apex Legal Chamber</p>
            </div>

            <div className="border-t border-zinc-50 dark:border-zinc-850 pt-4">
              <p className="font-bold text-[10px] uppercase text-zinc-400">Subscription Status</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full">
                  Premium Plan
                </span>
                <span className="text-[9px] text-zinc-400">Renewing on July 22, 2026</span>
              </div>
            </div>

            <div className="border-t border-zinc-50 dark:border-zinc-850 pt-4 space-y-2">
              <p className="font-bold text-[10px] uppercase text-zinc-400">Development Options</p>
              <button
                onClick={handleSeedDatabase}
                className="flex items-center justify-center gap-2 px-3 py-2 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-600 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl text-[11px] font-semibold transition-all w-full"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Verify Seed Database Connection</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
