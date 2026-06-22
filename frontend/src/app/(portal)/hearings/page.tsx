"use client";

import { useEffect, useState } from "react";
import { api } from "@/utils/api";
import { 
  Calendar, 
  CalendarDays, 
  Plus, 
  X, 
  Clock, 
  AlertCircle 
} from "lucide-react";

export default function HearingsPage() {
  const [cases, setCases] = useState<any[]>([]);
  const [hearings, setHearings] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<string>("week"); // today, tomorrow, week, all
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [isAdding, setIsAdding] = useState(false);
  const [caseId, setCaseId] = useState("");
  const [hearingDate, setHearingDate] = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    loadData();
  }, [filterType]);

  async function loadData() {
    try {
      setIsLoading(true);
      setError(null);
      
      const endpoint = filterType === "all" ? "/api/hearings/" : `/api/hearings/?filter_type=${filterType}`;
      const [hearingsData, casesData] = await Promise.all([
        api.get(endpoint),
        api.get("/api/cases"),
      ]);

      setHearings(hearingsData);
      setCases(casesData);
    } catch (err: any) {
      setError(err.message || "Failed to load hearings.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleAddHearing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseId || !hearingDate) return;

    try {
      await api.post("/api/hearings/", {
        case_id: parseInt(caseId),
        hearing_date: new Date(hearingDate).toISOString(),
        remarks: remarks,
        status: "scheduled"
      });
      setIsAdding(false);
      // Reset form
      setCaseId("");
      setHearingDate("");
      setRemarks("");
      // Reload list
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to schedule hearing.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-3">
            <Calendar className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            <span>Hearings Scheduler</span>
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Track daily case listings, upcoming arguments, and schedule new court hearings.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl shadow-md transition-all duration-200 active:scale-98"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Hearing</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-px">
        {["today", "tomorrow", "week", "all"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterType(tab)}
            className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all duration-200 -mb-px ${
              filterType === tab
                ? "border-indigo-600 text-indigo-600 dark:border-indigo-500 dark:text-indigo-400"
                : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Hearings Timeline List */}
        <div className="lg:col-span-2 space-y-4">
          {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs">{error}</div>}

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-24 bg-zinc-100 dark:bg-zinc-800 animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : hearings.length === 0 ? (
            <div className="p-12 text-center border border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900">
              <CalendarDays className="w-12 h-12 text-zinc-400 mx-auto" />
              <p className="font-semibold text-zinc-800 dark:text-zinc-200 mt-3">No hearings listed</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">No scheduled hearings found for the selected view.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {hearings.map((h) => (
                <div
                  key={h.id}
                  className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex items-start justify-between gap-4 hover:shadow-sm transition-all duration-300"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] px-2 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 font-bold uppercase rounded">
                      {h.case?.case_number}
                    </span>
                    <h3 className="font-bold text-zinc-950 dark:text-zinc-50 text-base">{h.case?.case_title}</h3>
                    
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        <span>
                          {new Date(h.hearing_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{h.case?.court_name || "District Court"}</span>
                      </div>
                    </div>

                    {h.remarks && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed bg-zinc-50 dark:bg-zinc-950/50 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800/30 mt-2">
                        <span className="font-bold text-[10px] uppercase text-zinc-400 block mb-0.5">Remarks</span>
                        {h.remarks}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-3 shrink-0">
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 rounded-full">
                      {h.status}
                    </span>
                    <div className="text-right">
                      <p className="text-xs font-bold text-zinc-950 dark:text-zinc-50">
                        {new Date(h.hearing_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-[10px] text-zinc-400 uppercase font-semibold">
                        {new Date(h.hearing_date).toLocaleDateString([], { weekday: 'short' })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Hearing Form Panel */}
        <div className="lg:col-span-1">
          {isAdding && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl space-y-4 shadow-lg animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <span className="font-bold text-sm">Schedule Hearing</span>
                <button onClick={() => setIsAdding(false)} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddHearing} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Select Case *</label>
                  <select
                    required
                    value={caseId}
                    onChange={(e) => setCaseId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none focus:ring-2 focus:ring-indigo-600/30"
                  >
                    <option value="">-- Choose Case --</option>
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.case_number} - {c.case_title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Hearing Date and Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={hearingDate}
                    onChange={(e) => setHearingDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 text-zinc-900 dark:text-zinc-50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Remarks / Arguments Note</label>
                  <textarea
                    rows={4}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Provide details about expected arguments or submissions..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all active:scale-98"
                >
                  Schedule Hearing
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
