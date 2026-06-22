"use client";

import { useEffect, useState } from "react";
import { api } from "@/utils/api";
import { 
  Users, 
  Briefcase, 
  Calendar, 
  FileText, 
  Clock, 
  TrendingUp, 
  FileWarning,
  FolderOpen
} from "lucide-react";

import Link from "next/link";

type DashboardStats = {
  totalClients: number;
  activeCases: number;
  todayHearings: number;
  generatedDocs: number;
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalClients: 0,
    activeCases: 0,
    todayHearings: 0,
    generatedDocs: 0,
  });
  const [recentCases, setRecentCases] = useState<any[]>([]);
  const [upcomingHearings, setUpcomingHearings] = useState<any[]>([]);
  const [recentDocs, setRecentDocs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setError(null);
        // Fetch all endpoints in parallel
        const [clients, cases, todayHearingsList, allHearings, docs, drafts] = await Promise.all([
          api.get("/api/clients").catch(() => []),
          api.get("/api/cases").catch(() => []),
          api.get("/api/hearings/?filter_type=today").catch(() => []),
          api.get("/api/hearings/?filter_type=week").catch(() => []),
          api.get("/api/documents").catch(() => []),
          api.get("/api/drafts/templates").catch(() => []), // fetch to check connection, or draft count if exists
        ]);

        // Fetch draft list count if API endpoint is there
        let draftCount = 0;
        try {
          // In our backend models, GeneratedDocuments exists, but we can query it or count from cases
          // Let's deduce draft counts from all cases or query
          const allCasesDrafts = await Promise.all(
            (cases as any[]).map(c => api.get(`/api/drafts/case/${c.id}`).catch(() => []))
          );
          draftCount = allCasesDrafts.reduce((acc, curr) => acc + (curr as any[]).length, 0);
        } catch {
          draftCount = 0;
        }

        setStats({
          totalClients: clients.length,
          activeCases: cases.filter((c: any) => c.status === "active").length,
          todayHearings: todayHearingsList.length,
          generatedDocs: draftCount,
        });

        // Set list details
        setRecentCases(cases.slice(-3).reverse());
        setUpcomingHearings(allHearings.slice(0, 3));
        setRecentDocs(docs.slice(-3).reverse());
      } catch (err: any) {
        setError("Could not load dashboard information. Please ensure backend services are active.");
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-64 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Advocate Dashboard
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Real-time metrics, active hearings scheduler, and AI draft generation files.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3 text-amber-800 dark:text-amber-400 text-sm">
          <FileWarning className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-semibold">Backend Connection Issue</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Total Clients</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{stats.totalClients}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Active Cases</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{stats.activeCases}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Today's Hearings</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{stats.todayHearings}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">AI Generated Drafts</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{stats.generatedDocs}</p>
          </div>
        </div>
      </div>

      {/* Main Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Hearings */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Upcoming Hearings</span>
            </div>
            <Link href="/hearings" className="text-xs font-medium text-indigo-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingHearings.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 py-6 text-center">No hearings scheduled for this week.</p>
            ) : (
              upcomingHearings.map((h) => (
                <div key={h.id} className="p-3 border border-zinc-100 dark:border-zinc-800 rounded-xl space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{h.case?.case_title || "Dispute Case"}</p>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 font-bold uppercase shrink-0">
                      {new Date(h.hearing_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">{h.remarks || "No remarks provided"}</p>
                  <p className="text-[9px] text-indigo-600 dark:text-indigo-400 font-medium">{h.case?.court_name || "District Court"}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Cases */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <Briefcase className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Recent Cases</span>
            </div>
            <Link href="/cases" className="text-xs font-medium text-indigo-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentCases.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 py-6 text-center">No cases created yet.</p>
            ) : (
              recentCases.map((c) => (
                <div key={c.id} className="p-3 border border-zinc-100 dark:border-zinc-800 rounded-xl flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{c.case_title}</p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">{c.case_number} • {c.case_type}</p>
                  </div>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase shrink-0 ${
                    c.status === "active" 
                      ? "bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400"
                      : "bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                  }`}>
                    {c.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Documents */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <FolderOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Recent Documents</span>
            </div>
            <Link href="/documents" className="text-xs font-medium text-indigo-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentDocs.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 py-6 text-center">No documents uploaded or generated.</p>
            ) : (
              recentDocs.map((d) => (
                <div key={d.id} className="p-3 border border-zinc-100 dark:border-zinc-800 rounded-xl flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">{d.title}</p>
                    <p className="text-[9px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mt-0.5">{d.document_type || "File"}</p>
                  </div>
                  <a
                    href={d.file_url.startsWith("/static") ? `http://localhost:8000${d.file_url}` : d.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-bold text-indigo-600 hover:underline shrink-0"
                  >
                    View
                  </a>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
