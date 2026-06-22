"use client";

import { useEffect, useState } from "react";
import { api } from "@/utils/api";
import { 
  Briefcase, 
  FolderPlus, 
  User, 
  Calendar, 
  FileText, 
  Scale, 
  X, 
  Info,
  ExternalLink,
  Plus
} from "lucide-react";

export default function CasesPage() {
  const [cases, setCases] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [isAdding, setIsAdding] = useState(false);
  const [clientId, setClientId] = useState("");
  const [caseNumber, setCaseNumber] = useState("");
  const [caseTitle, setCaseTitle] = useState("");
  const [caseType, setCaseType] = useState("");
  const [courtName, setCourtName] = useState("");
  const [description, setDescription] = useState("");

  // Details State
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [caseHearings, setCaseHearings] = useState<any[]>([]);
  const [caseDocs, setCaseDocs] = useState<any[]>([]);
  const [caseDrafts, setCaseDrafts] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setIsLoading(true);
      setError(null);
      const [casesData, clientsData] = await Promise.all([
        api.get("/api/cases"),
        api.get("/api/clients"),
      ]);
      setCases(casesData);
      setClients(clientsData);
    } catch (err: any) {
      setError(err.message || "Failed to load cases.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleAddCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !caseNumber || !caseTitle) return;

    try {
      await api.post("/api/cases/", {
        client_id: parseInt(clientId),
        case_number: caseNumber,
        case_title: caseTitle,
        case_type: caseType,
        court_name: courtName,
        status: "active",
        description: description,
      });
      setIsAdding(false);
      // Reset form
      setClientId("");
      setCaseNumber("");
      setCaseTitle("");
      setCaseType("");
      setCourtName("");
      setDescription("");
      // Reload list
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to create case.");
    }
  };

  const handleViewCaseDetails = async (c: any) => {
    setSelectedCase(c);
    try {
      const [hearings, docs, drafts] = await Promise.all([
        api.get(`/api/hearings/`).catch(() => []),
        api.get(`/api/documents/case/${c.id}`).catch(() => []),
        api.get(`/api/drafts/case/${c.id}`).catch(() => []),
      ]);
      // Filter hearings for this case
      setCaseHearings(hearings.filter((h: any) => h.case_id === c.id));
      setCaseDocs(docs);
      setCaseDrafts(drafts);
    } catch {
      setCaseHearings([]);
      setCaseDocs([]);
      setCaseDrafts([]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            <span>Cases Portfolio</span>
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage legal cases, map client files, review hearing records, and track document histories.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl shadow-md transition-all duration-200 active:scale-98"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Create Case</span>
        </button>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Cases Grid */}
        <div className="lg:col-span-2 space-y-4">
          {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs">{error}</div>}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-44 bg-zinc-100 dark:bg-zinc-800 animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : cases.length === 0 ? (
            <div className="p-12 text-center border border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900">
              <Briefcase className="w-12 h-12 text-zinc-400 mx-auto" />
              <p className="font-semibold text-zinc-800 dark:text-zinc-200 mt-3">No cases found</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Create a case record and link to a client profile.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cases.map((c) => (
                <div
                  key={c.id}
                  onClick={() => handleViewCaseDetails(c)}
                  className={`p-5 rounded-2xl border bg-white dark:bg-zinc-900 hover:shadow-md cursor-pointer transition-all duration-300 ${
                    selectedCase?.id === c.id 
                      ? "border-indigo-600 dark:border-indigo-500 shadow-sm" 
                      : "border-zinc-200 dark:border-zinc-800"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[9px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                      {c.case_number}
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                      c.status === "active" 
                        ? "bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400"
                        : "bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                    }`}>
                      {c.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-zinc-900 dark:text-zinc-100 mt-3 truncate">{c.case_title}</h3>
                  <p className="text-[10px] text-zinc-400 mt-0.5">{c.case_type || "General Legal"}</p>

                  <div className="mt-4 pt-3 border-t border-zinc-50 dark:border-zinc-800 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate font-semibold">{c.client?.name || "Mapped Client"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Scale className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">{c.court_name || "Jurisdiction Court"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Side Panel for form OR details */}
        <div className="lg:col-span-1 space-y-6">
          {/* Create Case Form */}
          {isAdding && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl space-y-4 shadow-lg animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <span className="font-bold text-sm">Create Case File</span>
                <button onClick={() => setIsAdding(false)} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddCase} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Select Client *</label>
                  <select
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none focus:ring-2 focus:ring-indigo-600/30"
                  >
                    <option value="">-- Choose Client --</option>
                    {clients.map((cli) => (
                      <option key={cli.id} value={cli.id}>{cli.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Case Number / Reference *</label>
                  <input
                    type="text"
                    required
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    placeholder="e.g. LC/2026/089"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Case Title *</label>
                  <input
                    type="text"
                    required
                    value={caseTitle}
                    onChange={(e) => setCaseTitle(e.target.value)}
                    placeholder="e.g. Doe vs. Realty Corp"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Case Type / Area</label>
                  <input
                    type="text"
                    value={caseType}
                    onChange={(e) => setCaseType(e.target.value)}
                    placeholder="e.g. Contract Dispute / Civil"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Court Name</label>
                  <input
                    type="text"
                    value={courtName}
                    onChange={(e) => setCourtName(e.target.value)}
                    placeholder="e.g. Supreme Court of India"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Description / Overview</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of dispute issues..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all active:scale-98"
                >
                  Create Case File
                </button>
              </form>
            </div>
          )}

          {/* Detailed Overview sheet */}
          {selectedCase && !isAdding && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl space-y-5 shadow-lg animate-in slide-in-from-right duration-200 relative max-h-[85vh] overflow-y-auto">
              <button 
                onClick={() => setSelectedCase(null)} 
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1.5 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                  Case Record Overview
                </span>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-2 leading-snug">{selectedCase.case_title}</h2>
                <p className="text-[10px] text-zinc-400 font-medium">{selectedCase.case_number} • {selectedCase.case_type}</p>
              </div>

              {/* Client Info Info */}
              <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-800/30 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                  {selectedCase.client?.name?.charAt(0).toUpperCase() || "C"}
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] uppercase font-bold text-zinc-400">Mapped Client</p>
                  <p className="text-xs font-semibold truncate text-zinc-900 dark:text-zinc-100">{selectedCase.client?.name || "Client Name"}</p>
                </div>
              </div>

              {/* Case Stats info */}
              <div className="space-y-3.5 text-xs">
                {selectedCase.court_name && (
                  <div className="flex gap-2">
                    <Scale className="w-4 h-4 text-zinc-400 shrink-0" />
                    <div>
                      <p className="font-bold text-[9px] uppercase text-zinc-400">Jurisdiction Court</p>
                      <p className="text-zinc-700 dark:text-zinc-300 mt-0.5">{selectedCase.court_name}</p>
                    </div>
                  </div>
                )}

                {selectedCase.description && (
                  <div className="flex gap-2">
                    <Info className="w-4 h-4 text-zinc-400 shrink-0" />
                    <div>
                      <p className="font-bold text-[9px] uppercase text-zinc-400">Description</p>
                      <p className="text-zinc-700 dark:text-zinc-300 mt-0.5 leading-relaxed">{selectedCase.description}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Scheduled Hearings */}
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3">
                <p className="font-bold text-[9px] uppercase text-zinc-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Scheduled Hearings ({caseHearings.length})</span>
                </p>
                
                <div className="space-y-2">
                  {caseHearings.length === 0 ? (
                    <p className="text-[10px] text-zinc-500 py-2 text-center">No hearings scheduled yet.</p>
                  ) : (
                    caseHearings.map((h) => (
                      <div key={h.id} className="p-2.5 bg-zinc-50 dark:bg-zinc-800/20 border border-zinc-100 dark:border-zinc-800 rounded-xl flex items-center justify-between">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                            {new Date(h.hearing_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                          <p className="text-[9px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">{h.remarks || "No remarks"}</p>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 font-bold rounded uppercase shrink-0">
                          {h.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Uploaded Documents */}
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3">
                <p className="font-bold text-[9px] uppercase text-zinc-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Case Documents ({caseDocs.length})</span>
                </p>

                <div className="space-y-2">
                  {caseDocs.length === 0 ? (
                    <p className="text-[10px] text-zinc-500 py-2 text-center">No uploaded files for this case.</p>
                  ) : (
                    caseDocs.map((d) => (
                      <div key={d.id} className="p-2.5 border border-zinc-100 dark:border-zinc-800/80 rounded-xl flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">{d.title}</p>
                          <p className="text-[9px] text-zinc-500 uppercase tracking-wider mt-0.5">{d.document_type || "File"}</p>
                        </div>
                        <a 
                          href={d.file_url.startsWith("/static") ? `http://localhost:8000${d.file_url}` : d.file_url}
                          target="_blank" 
                          rel="noreferrer"
                          className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-indigo-600 text-indigo-600 dark:text-indigo-400 shrink-0 transition-all active:scale-95"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* AI Drafts Generated */}
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3">
                <p className="font-bold text-[9px] uppercase text-zinc-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                  <span>AI Generated Drafts ({caseDrafts.length})</span>
                </p>

                <div className="space-y-2">
                  {caseDrafts.length === 0 ? (
                    <p className="text-[10px] text-zinc-500 py-2 text-center">No AI generated drafts for this case.</p>
                  ) : (
                    caseDrafts.map((dr) => (
                      <div key={dr.id} className="p-2.5 border border-emerald-100 dark:border-emerald-950/20 bg-emerald-50/10 dark:bg-emerald-950/10 rounded-xl flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate capitalize">{dr.template_type.replace("_", " ")}</p>
                          <p className="text-[9px] text-zinc-400 mt-0.5">
                            {new Date(dr.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <a
                          href={`http://localhost:8000/api/drafts/export/${dr.id}`}
                          download
                          className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                        >
                          DOCX
                        </a>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
