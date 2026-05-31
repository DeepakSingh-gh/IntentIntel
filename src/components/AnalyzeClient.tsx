"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, RefreshCw, History, ArrowRight } from "lucide-react";
import type { IntentReport } from "@/lib/contract";
import { ReportView, StageBadge } from "@/components/Report";

export function AnalyzeClient() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [forceRefresh, setForceRefresh] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [report, setReport] = useState<IntentReport | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  async function fetchHistory() {
    try {
      const res = await fetch("/api/analyze");
      if (res.ok) {
        const data = await res.json();
        if (data.history) {
          setHistory(data.history);
        }
      }
    } catch (e) {
      console.error("Failed to fetch history:", e);
    }
  }

  useEffect(() => {
    fetchHistory();
  }, []);

  async function analyze(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    setReport(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, url, forceRefresh }),
      });
      const data = await res.json();
      if (res.status === 202) {
        setNotice(data.message ?? "Queued for processing.");
      } else if (!res.ok || data.status === "error") {
        setError(data.error ?? "Analysis failed.");
      } else {
        setReport(data.report);
        fetchHistory();
      }
    } catch {
      setError("Network error — is the dev server running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center pt-2 pb-2">
        <span className="inline-block text-xs px-3 py-1 rounded-full border border-[var(--color-line)] text-[var(--color-muted)]">
          Powered by Gemini + Google Search grounding
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold mt-4 tracking-tight">
          Spot CRM Buying Intent
          <br />
          <span className="text-[var(--color-brand)]">Before Your Competitors Do</span>
        </h1>
        <p className="text-[var(--color-muted)] mt-3 max-w-xl mx-auto">
          Enter a company and its website. IntentIntel researches the public web for recent CRM
          buying signals and returns a scored, evidence-backed report.
        </p>
      </div>

      <form
        onSubmit={analyze}
        className="card p-5 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[var(--color-muted)] mb-1">
            Company name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Acme Corp"
            className="field"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--color-muted)] mb-1">
            Website / URL
          </label>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            placeholder="acme.com"
            className="field"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-primary h-[40px] px-6 text-sm flex items-center gap-2"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          {loading ? "Researching…" : "Analyze"}
        </button>
        <label className="sm:col-span-3 flex items-center gap-2 text-xs text-[var(--color-muted)]">
          <input
            type="checkbox"
            checked={forceRefresh}
            onChange={(e) => setForceRefresh(e.target.checked)}
            className="accent-[var(--color-brand)]"
          />
          <RefreshCw size={12} /> Force fresh analysis (ignore 30-day cache)
        </label>
      </form>

      {loading && (
        <div className="text-sm text-[var(--color-muted)] flex items-center gap-2">
          <Loader2 size={14} className="animate-spin" /> Searching the public web and scoring
          signals — this can take 20–60 seconds.
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-red-500/10 text-red-300 text-sm px-4 py-3 border border-red-500/30">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg bg-amber-500/10 text-amber-300 text-sm px-4 py-3 border border-amber-500/30">
          {notice}
        </div>
      )}

      {report && (
        <div className="space-y-4">
          <button
            onClick={() => setReport(null)}
            className="text-sm text-[var(--color-brand-ink)] hover:underline inline-flex items-center gap-1 cursor-pointer bg-none border-none"
          >
            ← Back to search & history
          </button>
          <ReportView report={report} />
        </div>
      )}

      {history.length > 0 && !report && (
        <div className="space-y-3 pt-4 border-t border-[var(--color-line)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-muted)]">
            <History size={15} />
            <span>Recent Lookups ({history.length})</span>
          </div>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-white/5 text-[var(--color-muted)] text-xs uppercase">
                <tr>
                  <th className="text-left px-4 py-2">Company</th>
                  <th className="text-left px-4 py-2">Intent</th>
                  <th className="text-left px-4 py-2">Confidence</th>
                  <th className="text-left px-4 py-2">Stage</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.runId} className="border-t border-[var(--color-line)] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-2">
                      <div className="font-medium text-[var(--color-ink)]">{h.company}</div>
                      <div className="text-xs text-[var(--color-muted)]">{h.domain}</div>
                    </td>
                    <td className="px-4 py-2 font-semibold">{h.intentScore}</td>
                    <td className="px-4 py-2 text-[var(--color-muted)]">{h.confidence}%</td>
                    <td className="px-4 py-2">
                      <StageBadge stage={h.buyingStage} />
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        onClick={async () => {
                          setLoading(true);
                          setError(null);
                          setNotice(null);
                          setReport(null);
                          try {
                            const res = await fetch(`/api/analyze/${h.runId}`);
                            const data = await res.json();
                            if (res.ok && data.report) {
                              setReport(data.report);
                            } else {
                              setError(data.error ?? "Failed to fetch report.");
                            }
                          } catch {
                            setError("Network error");
                          } finally {
                            setLoading(false);
                          }
                        }}
                        className="text-[var(--color-brand-ink)] hover:underline text-xs inline-flex items-center gap-1 cursor-pointer bg-none border-none"
                      >
                        View <ArrowRight size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
