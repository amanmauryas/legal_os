"use client";

import { useEffect, useState } from "react";
import { api } from "@/utils/api";
import { 
  FolderOpen, 
  Upload, 
  X, 
  FileText, 
  Download, 
  Trash,
  ExternalLink 
} from "lucide-react";

export default function DocumentsPage() {
  const [cases, setCases] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload Form State
  const [isUploading, setIsUploading] = useState(false);
  const [caseId, setCaseId] = useState("");
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("pdf");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setIsLoading(true);
      setError(null);
      const [docsData, casesData] = await Promise.all([
        api.get("/api/documents"),
        api.get("/api/cases"),
      ]);
      setDocuments(docsData);
      setCases(casesData);
    } catch (err: any) {
      setError(err.message || "Failed to load documents.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      // Auto pre-fill title if empty
      if (!title) {
        setTitle(file.name.split(".")[0]);
      }
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseId || !title || !selectedFile) return;

    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("case_id", caseId);
    formData.append("title", title);
    formData.append("document_type", docType);
    formData.append("file", selectedFile);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const token = localStorage.getItem("token");
      
      const res = await fetch(`${API_URL}/api/documents/upload`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.detail || "Upload failed");
      }

      setIsUploading(false);
      // Reset form
      setCaseId("");
      setTitle("");
      setDocType("pdf");
      setSelectedFile(null);
      // Reload explorer
      loadData();
    } catch (err: any) {
      setError(err.message || "Failed to upload document file.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-3">
            <FolderOpen className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            <span>Document Repository</span>
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Securely upload court complaints, case documents, and store templates files.
          </p>
        </div>
        <button
          onClick={() => setIsUploading(!isUploading)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl shadow-md transition-all duration-200 active:scale-98"
        >
          <Upload className="w-4 h-4" />
          <span>Upload File</span>
        </button>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Document Directory grid explorer */}
        <div className="lg:col-span-2 space-y-4">
          {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs">{error}</div>}

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-zinc-100 dark:bg-zinc-800 animate-pulse rounded-xl"></div>
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="p-12 text-center border border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900">
              <FolderOpen className="w-12 h-12 text-zinc-400 mx-auto" />
              <p className="font-semibold text-zinc-800 dark:text-zinc-200 mt-3">No files stored</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Upload client files, PDF evidence, or complaints.</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-850/50 border-b border-zinc-100 dark:border-zinc-800 grid grid-cols-12 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <div className="col-span-6">File Title</div>
                <div className="col-span-3">Doc Type</div>
                <div className="col-span-3 text-right">Actions</div>
              </div>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-850">
                {documents.map((d) => (
                  <div key={d.id} className="p-4 grid grid-cols-12 items-center text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-all">
                    <div className="col-span-6 flex items-center gap-3 min-w-0 pr-4">
                      <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-850 text-zinc-500 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-zinc-900 dark:text-zinc-100 truncate">{d.title}</p>
                        <p className="text-[9px] text-zinc-400 truncate mt-0.5">Case Reference #{d.case_id}</p>
                      </div>
                    </div>

                    <div className="col-span-3">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-850 text-zinc-500 font-bold uppercase">
                        {d.document_type || "pdf"}
                      </span>
                    </div>

                    <div className="col-span-3 flex items-center justify-end gap-2">
                      <a
                        href={d.file_url.startsWith("/static") ? `http://localhost:8000${d.file_url}` : d.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-indigo-600 text-indigo-600 dark:text-indigo-400 font-semibold text-[10px] flex items-center gap-1 transition-all active:scale-95"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Side Panel for uploads */}
        <div className="lg:col-span-1">
          {isUploading && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl space-y-4 shadow-lg animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <span className="font-bold text-sm">Upload Document</span>
                <button onClick={() => setIsUploading(false)} className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleUploadSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Map to Case File *</label>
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
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Document Custom Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Eviction Notice Response"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Document Type</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  >
                    <option value="pdf">PDF File</option>
                    <option value="docx">Word Document (DOCX)</option>
                    <option value="image">Image / Evidence Scan</option>
                    <option value="other">Other Reference</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Select File *</label>
                  <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 text-center hover:border-indigo-600 transition-colors relative cursor-pointer">
                    <input
                      type="file"
                      required
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <Upload className="w-8 h-8 text-zinc-400 mx-auto" />
                    <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-2">
                      {selectedFile ? selectedFile.name : "Click or drag file here"}
                    </p>
                    <p className="text-[10px] text-zinc-400 mt-0.5">PDF, DOCX, JPG or PNG up to 10MB</p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all active:scale-98 disabled:opacity-50"
                >
                  {isSubmitting ? "Uploading File..." : "Upload File"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
