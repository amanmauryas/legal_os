"use client";

import React from "react";
import Sidebar from "@/components/sidebar";
import { useAuth } from "@/components/auth-context";

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoading, token } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">Loading LegalFlow AI...</p>
        </div>
      </div>
    );
  }

  // Guard routing directly to ensure no layout flash if unauthorized
  if (!token) {
    return null;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 bg-zinc-50 dark:bg-zinc-950 p-8 overflow-y-auto max-h-screen">
        <div className="max-w-6xl mx-auto space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
}
