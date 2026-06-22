"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./auth-context";
import ThemeToggle from "./theme-toggle";
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Calendar, 
  FolderOpen, 
  FileText, 
  Settings, 
  LogOut,
  Scale
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Clients", href: "/clients", icon: Users },
    { name: "Cases", href: "/cases", icon: Briefcase },
    { name: "Hearings", href: "/hearings", icon: Calendar },
    { name: "Documents", href: "/documents", icon: FolderOpen },
    { name: "AI Drafts", href: "/ai-drafts", icon: FileText },
    { name: "Settings", href: "/settings", icon: Settings },
  ];


  return (
    <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col h-screen sticky top-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-zinc-200 dark:border-zinc-800">
        <Scale className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        <span className="font-semibold text-lg tracking-tight bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-300">
          LegalFlow AI
        </span>
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-medium">
          MVP
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 group ${
                isActive
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-105 ${
                isActive ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-400 dark:text-zinc-500"
              }`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
        {/* User Card */}
        {user && (
          <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/30">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-semibold text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-100 truncate">{user.name}</p>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate uppercase tracking-wider">{user.role.replace("_", " ")}</p>
            </div>
          </div>
        )}

        {/* Theme and Logout Controls */}
        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-all duration-300 flex-1 text-sm font-medium"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
