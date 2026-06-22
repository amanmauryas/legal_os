"use client";

import { useEffect, useState } from "react";
import { api } from "@/utils/api";
import { Users, UserPlus, Phone, Mail, MapPin, Notebook, X, Briefcase, FileText } from "lucide-react";

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Detail Sheet State
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const [clientCases, setClientCases] = useState<any[]>([]);

  useEffect(() => {
    loadClients();
  }, []);

  async function loadClients() {
    try {
      setIsLoading(true);
      const data = await api.get("/api/clients");
      setClients(data);
    } catch (err: any) {
      setError(err.message || "Failed to load clients.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    try {
      await api.post("/api/clients/", { name, phone, email, address, notes });
      setIsAdding(false);
      // Reset form
      setName("");
      setPhone("");
      setEmail("");
      setAddress("");
      setNotes("");
      // Reload list
      loadClients();
    } catch (err: any) {
      alert(err.message || "Failed to create client.");
    }
  };

  const handleViewClientDetails = async (client: any) => {
    setSelectedClient(client);
    try {
      // Get all cases and filter by client_id
      const allCases = await api.get("/api/cases");
      const filtered = allCases.filter((c: any) => c.client_id === client.id);
      setClientCases(filtered);
    } catch {
      setClientCases([]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-3">
            <Users className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            <span>Clients Directory</span>
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Directory of legal representation profiles, contact information, and active case counts.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl shadow-md transition-all duration-200 active:scale-98"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Client</span>
        </button>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Clients list (Takes 2 columns if details are open, or 3 if closed) */}
        <div className={`space-y-4 lg:col-span-2`}>
          {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs">{error}</div>}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-40 bg-zinc-100 dark:bg-zinc-800 animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : clients.length === 0 ? (
            <div className="p-12 text-center border border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900">
              <Users className="w-12 h-12 text-zinc-400 mx-auto" />
              <p className="font-semibold text-zinc-800 dark:text-zinc-200 mt-3">No clients found</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Get started by creating your first client profile.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {clients.map((c) => (
                <div
                  key={c.id}
                  onClick={() => handleViewClientDetails(c)}
                  className={`p-5 rounded-2xl border bg-white dark:bg-zinc-900 hover:shadow-md cursor-pointer transition-all duration-300 ${
                    selectedClient?.id === c.id 
                      ? "border-indigo-600 dark:border-indigo-500 shadow-sm" 
                      : "border-zinc-200 dark:border-zinc-800"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100">{c.name}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 uppercase font-bold tracking-wider">
                      Client
                    </span>
                  </div>
                  
                  <div className="mt-4 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                    {c.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{c.phone}</span>
                      </div>
                    )}
                    {c.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-zinc-400" />
                        <span className="truncate">{c.email}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Side panel for Add Client Form OR Details sheet */}
        <div className="lg:col-span-1 space-y-6">
          {/* Add Client Panel */}
          {isAdding && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl space-y-4 shadow-lg animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <span className="font-bold text-sm">Create Client Profile</span>
                <button onClick={() => setIsAdding(false)} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddClient} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 99999 99999"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Address</label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street Address, City"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Case Notes / Context</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Important context about the case..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all active:scale-98"
                >
                  Create Client
                </button>
              </form>
            </div>
          )}

          {/* Details Panel */}
          {selectedClient && !isAdding && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl space-y-5 shadow-lg animate-in slide-in-from-right duration-200 relative">
              <button 
                onClick={() => setSelectedClient(null)} 
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1.5 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold uppercase shrink-0">
                  Profile Details
                </span>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">{selectedClient.name}</h2>
              </div>

              <div className="space-y-3.5 text-xs">
                {selectedClient.phone && (
                  <div className="flex gap-2">
                    <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
                    <div>
                      <p className="font-bold text-[10px] uppercase text-zinc-400">Phone</p>
                      <p className="text-zinc-700 dark:text-zinc-300 mt-0.5">{selectedClient.phone}</p>
                    </div>
                  </div>
                )}
                
                {selectedClient.email && (
                  <div className="flex gap-2">
                    <Mail className="w-4 h-4 text-zinc-400 shrink-0" />
                    <div>
                      <p className="font-bold text-[10px] uppercase text-zinc-400">Email</p>
                      <p className="text-zinc-700 dark:text-zinc-300 mt-0.5 truncate">{selectedClient.email}</p>
                    </div>
                  </div>
                )}

                {selectedClient.address && (
                  <div className="flex gap-2">
                    <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                    <div>
                      <p className="font-bold text-[10px] uppercase text-zinc-400">Address</p>
                      <p className="text-zinc-700 dark:text-zinc-300 mt-0.5 leading-relaxed">{selectedClient.address}</p>
                    </div>
                  </div>
                )}

                {selectedClient.notes && (
                  <div className="flex gap-2 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                    <Notebook className="w-4 h-4 text-zinc-400 shrink-0" />
                    <div>
                      <p className="font-bold text-[10px] uppercase text-zinc-400">Advocate Notes</p>
                      <p className="text-zinc-700 dark:text-zinc-300 mt-0.5 leading-relaxed whitespace-pre-wrap">{selectedClient.notes}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Client Cases List */}
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3">
                <p className="font-bold text-[10px] uppercase text-zinc-400 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Linked Cases ({clientCases.length})</span>
                </p>
                
                <div className="space-y-2">
                  {clientCases.length === 0 ? (
                    <p className="text-[11px] text-zinc-500 py-3 text-center">No cases mapped to this client.</p>
                  ) : (
                    clientCases.map((c) => (
                      <div key={c.id} className="p-2.5 border border-zinc-100 dark:border-zinc-800/80 rounded-xl flex items-center justify-between">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">{c.case_title}</p>
                          <p className="text-[9px] text-zinc-500 dark:text-zinc-400 truncate uppercase mt-0.5">{c.case_number}</p>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.5 bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 font-bold rounded uppercase shrink-0">
                          {c.status}
                        </span>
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
