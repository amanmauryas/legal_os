"use client";

import { useEffect, useState } from "react";
import { api } from "@/utils/api";
import { 
  FileText, 
  Sparkles, 
  Download, 
  ArrowLeft, 
  Scale, 
  Check, 
  AlertTriangle 
} from "lucide-react";

export default function AIDraftsPage() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Wizard state
  const [step, setStep] = useState<number>(1); // 1: Select Template, 2: Fill Details & Case, 3: Preview & Download
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [selectedCaseId, setSelectedCaseId] = useState<string>("");
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState<any | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const [templatesData, casesData] = await Promise.all([
          api.get("/api/drafts/templates"),
          api.get("/api/cases"),
        ]);
        setTemplates(templatesData);
        setCases(casesData);
      } catch (err: any) {
        setError(err.message || "Failed to load templates.");
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSelectTemplate = (template: any) => {
    setSelectedTemplate(template);
    // Initialize form fields
    const initialFields: Record<string, any> = {};
    template.fields.forEach((f: string) => {
      initialFields[f] = "";
    });
    setFormData(initialFields);
    setStep(2);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCaseId || !selectedTemplate) return;

    setIsGenerating(true);
    setError(null);

    try {
      const result = await api.post("/api/drafts/generate", {
        case_id: parseInt(selectedCaseId),
        template_type: selectedTemplate.id,
        prompt_data: formData,
      });
      setGeneratedDraft(result);
      setStep(3);
    } catch (err: any) {
      setError(err.message || "Failed to generate draft document.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setSelectedTemplate(null);
    setSelectedCaseId("");
    setFormData({});
    setGeneratedDraft(null);
    setStep(1);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-44 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          <span>AI Draft Generator</span>
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Select standard templates, input dispute variables, and generate legally valid draft agreements.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 flex items-start gap-3 text-red-600 dark:text-red-400 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="font-semibold">{error}</p>
        </div>
      )}

      {/* STEP 1: Select Template */}
      {step === 1 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((t) => (
            <div
              key={t.id}
              onClick={() => handleSelectTemplate(t)}
              className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl cursor-pointer hover:border-indigo-600 dark:hover:border-indigo-500 hover:shadow-md transition-all duration-300 group"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-zinc-900 dark:text-zinc-50 mt-4">{t.title}</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">{t.description}</p>
              
              <div className="mt-6 flex items-center justify-between text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                <span>{t.fields.length} Parameters</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity">Select &rarr;</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STEP 2: Fill Details Form */}
      {step === 2 && selectedTemplate && (
        <div className="max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 space-y-6 shadow-md">
          <button
            onClick={() => setStep(1)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to templates selection</span>
          </button>

          <div>
            <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold uppercase">
              Configure parameters
            </span>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">
              {selectedTemplate.title} Draft Generator
            </h2>
          </div>

          <form onSubmit={handleGenerate} className="space-y-5">
            {/* Case selector */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                Link Draft to Case File *
              </label>
              <select
                required
                value={selectedCaseId}
                onChange={(e) => setSelectedCaseId(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 text-zinc-900 dark:text-zinc-50"
              >
                <option value="">-- Select Case File --</option>
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.case_number} - {c.case_title}
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic Template Fields */}
            {selectedTemplate.fields.map((field: string) => (
              <div key={field} className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                  {field.replace("_", " ")} *
                </label>
                {field === "powers" || field === "statements" || field === "facts_dispute" ? (
                  <textarea
                    required
                    rows={3}
                    value={formData[field]}
                    onChange={(e) => handleInputChange(field, e.target.value)}
                    placeholder={`Provide details regarding ${field.replace("_", " ")}`}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none resize-none"
                  />
                ) : (
                  <input
                    type="text"
                    required
                    value={formData[field]}
                    onChange={(e) => handleInputChange(field, e.target.value)}
                    placeholder={`Enter ${field.replace("_", " ")}`}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 focus:outline-none"
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-sm rounded-xl shadow-md transition-all active:scale-98 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Generating Draft using AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate AI Draft</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* STEP 3: Preview & Download */}
      {step === 3 && generatedDraft && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Markdown Previewer */}
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 space-y-6 shadow-md">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div>
                <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 font-bold uppercase flex items-center gap-1.5 w-fit">
                  <Check className="w-3 h-3" />
                  <span>AI Draft Generated</span>
                </span>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-2 capitalize">
                  {generatedDraft.template_type.replace("_", " ")} Preview
                </h2>
              </div>

              <a
                href={`http://localhost:8000/api/drafts/export/${generatedDraft.id}`}
                download
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-semibold rounded-xl shadow-md transition-all active:scale-98 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download DOCX</span>
              </a>
            </div>

            {/* Markdown Body preview */}
            <div className="p-6 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-100 dark:border-zinc-800/80 font-serif text-sm leading-relaxed whitespace-pre-wrap max-h-[60vh] overflow-y-auto">
              {generatedDraft.generated_content}
            </div>
          </div>

          {/* Action sidebar details */}
          <div className="lg:col-span-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Draft Metadata</h3>
            
            <div className="space-y-3.5 text-xs">
              <div>
                <p className="font-bold text-[9px] uppercase text-zinc-400">Created Date</p>
                <p className="text-zinc-700 dark:text-zinc-300 mt-0.5">
                  {new Date(generatedDraft.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              <div>
                <p className="font-bold text-[9px] uppercase text-zinc-400">Case Link ID</p>
                <p className="text-zinc-700 dark:text-zinc-300 mt-0.5">#{generatedDraft.case_id}</p>
              </div>

              <div>
                <p className="font-bold text-[9px] uppercase text-zinc-400">Template Type</p>
                <p className="text-zinc-700 dark:text-zinc-300 mt-0.5 capitalize">{generatedDraft.template_type.replace("_", " ")}</p>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="w-full py-2.5 mt-4 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 text-zinc-700 dark:text-zinc-300 font-semibold text-xs rounded-xl transition-all"
            >
              Generate Another Document
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
