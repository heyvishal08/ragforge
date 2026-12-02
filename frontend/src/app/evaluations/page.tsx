"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { FlaskConical, Play, Loader2, CheckCircle2, XCircle, Clock } from "lucide-react";
import api from "@/lib/api";
import type { EvaluationRun, KnowledgeBase } from "@/types";
import { formatDate, formatLatency } from "@/lib/utils";

/** Reference questions with answers taken verbatim from the demo documents. */
const DEMO_BENCHMARK = [
  { question: "What was TechCorp's total revenue in FY2024?", expected_answer: "$48.7 billion, up 15.3% from $42.2 billion in FY2023." },
  { question: "How much revenue did TechCloud generate and how fast did it grow?", expected_answer: "$18.2 billion, up 28% year over year." },
  { question: "What was TechCorp's operating margin in FY2024?", expected_answer: "24.8%, compared to 22.1% in FY2023." },
  { question: "What was TechCloud's annual recurring revenue?", expected_answer: "$20.1 billion." },
  { question: "What was free cash flow after capital expenditures?", expected_answer: "$11.7 billion after $3.6 billion of capital expenditures." },
  { question: "How many papers did the AI research trends report analyze?", expected_answer: "2,847 published papers, 156 industry reports and interviews with 43 researchers." },
];

const pct = (v: number | null | undefined) => (v == null ? "—" : `${v.toFixed(1)}%`);

export default function EvaluationsPage() {
  const [runs, setRuns] = useState<EvaluationRun[]>([]);
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [selectedKb, setSelectedKb] = useState("");
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [evalsData, kbData] = await Promise.all([
      api.get<EvaluationRun[]>("/evaluations"),
      api.get<KnowledgeBase[]>("/knowledge-bases"),
    ]);
    setRuns(evalsData);
    setKnowledgeBases(kbData);
    setSelectedKb((cur) => cur || kbData.find((k) => k.document_count > 0)?.id || kbData[0]?.id || "");
  }, []);

  useEffect(() => {
    load()
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load evaluations"))
      .finally(() => setLoading(false));
  }, [load]);

  // Poll while a run is in progress.
  const inProgress = runs.some((r) => r.status === "PENDING" || r.status === "RUNNING");
  useEffect(() => {
    if (!inProgress) return;
    const t = setInterval(() => load().catch(() => {}), 4000);
    return () => clearInterval(t);
  }, [inProgress, load]);

  const startRun = async () => {
    if (!selectedKb) return;
    setStarting(true);
    setError(null);
    try {
      await api.post("/evaluations", {
        knowledge_base_id: selectedKb,
        name: `Demo benchmark · ${DEMO_BENCHMARK.length} questions`,
        questions: DEMO_BENCHMARK,
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start evaluation");
    } finally {
      setStarting(false);
    }
  };

  const latest = runs.find((r) => r.status === "COMPLETED");

  const radarData = latest
    ? [
        { metric: "Faithfulness", value: latest.faithfulness ?? 0 },
        { metric: "Relevance", value: latest.answer_relevance ?? 0 },
        { metric: "Precision", value: latest.context_precision ?? 0 },
        { metric: "Recall", value: latest.context_recall ?? 0 },
        { metric: "Retrieval", value: latest.retrieval_success_rate ?? 0 },
      ]
    : [];

  const metricCards = latest
    ? [
        { label: "Faithfulness", value: pct(latest.faithfulness), desc: "Claims supported by context" },
        { label: "Answer relevance", value: pct(latest.answer_relevance), desc: "Answers the question asked" },
        { label: "Context precision", value: pct(latest.context_precision), desc: "Retrieved chunks that were useful" },
        { label: "Context recall", value: pct(latest.context_recall), desc: "Reference answer covered" },
        { label: "Retrieval success", value: pct(latest.retrieval_success_rate), desc: "Queries with usable evidence" },
        { label: "Hallucination rate", value: pct(latest.hallucination_rate), desc: "100 − faithfulness", bad: true },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-5 border-b border-stone-100/[0.06]">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Evaluations</h1>
          <p className="text-sm text-stone-400 mt-1 max-w-xl">
            Run a question set with reference answers against a knowledge base. An LLM judge scores
            each answer; the numbers below come from your own runs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedKb}
            onChange={(e) => setSelectedKb(e.target.value)}
            className="text-sm bg-surface border border-stone-100/[0.1] rounded-md px-2.5 py-2 text-stone-200 outline-none max-w-[200px]"
            aria-label="Knowledge base"
          >
            {knowledgeBases.map((kb) => (
              <option key={kb.id} value={kb.id}>
                {kb.name}
              </option>
            ))}
          </select>
          <button
            onClick={startRun}
            disabled={!selectedKb || starting || inProgress}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-sm font-medium bg-brand-400 hover:bg-brand-300 text-stone-950 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            {starting || inProgress ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {inProgress ? "Running…" : "Run demo benchmark"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-stone-500">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading runs…
        </div>
      ) : !latest ? (
        <div className="panel p-10 text-center">
          <FlaskConical className="w-8 h-8 mx-auto text-stone-600 mb-3" />
          <h2 className="text-white font-medium mb-1">No completed runs yet</h2>
          <p className="text-sm text-stone-400 max-w-md mx-auto">
            The demo benchmark asks {DEMO_BENCHMARK.length} questions about the sample documents and
            compares the answers with reference answers. It takes about a minute.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-stone-100/[0.06] border border-stone-100/[0.06] rounded-lg overflow-hidden">
            {metricCards.map((m) => (
              <div key={m.label} className="bg-surface p-4">
                <div className="text-[12px] text-stone-400 mb-2">{m.label}</div>
                <div className={`text-2xl font-semibold tracking-tight font-mono ${m.bad ? "text-stone-300" : "text-white"}`}>
                  {m.value}
                </div>
                <div className="text-[11px] text-stone-500 mt-1">{m.desc}</div>
              </div>
            ))}
          </div>

          <div className="panel p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-white">{latest.name}</h3>
              <span className="text-xs text-stone-500">
                {latest.total_questions} questions · avg {formatLatency(latest.avg_latency_ms)} ·{" "}
                {formatDate(latest.completed_at || latest.created_at)}
              </span>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,250,240,0.08)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "#a8a29e", fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fill: "#57534e", fontSize: 10 }} axisLine={false} />
                  <Radar dataKey="value" stroke="#e9b143" fill="#e9b143" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {runs.length > 0 && (
        <div className="panel overflow-hidden">
          <div className="px-5 py-3 border-b border-stone-100/[0.06] text-sm font-medium text-white">Run history</div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[12px] text-stone-500">
                <th className="px-5 py-2 font-normal">Run</th>
                <th className="px-5 py-2 font-normal hidden sm:table-cell">Started</th>
                <th className="px-5 py-2 font-normal text-right">Faithfulness</th>
                <th className="px-5 py-2 font-normal text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className="border-t border-stone-100/[0.05]">
                  <td className="px-5 py-2.5 text-stone-200">{r.name}</td>
                  <td className="px-5 py-2.5 text-stone-500 hidden sm:table-cell">{formatDate(r.created_at)}</td>
                  <td className="px-5 py-2.5 text-right font-mono text-stone-300">{pct(r.faithfulness)}</td>
                  <td className="px-5 py-2.5 text-right">
                    <span className="inline-flex items-center gap-1.5 text-xs text-stone-400">
                      {r.status === "COMPLETED" ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : r.status === "FAILED" ? (
                        <XCircle className="w-3.5 h-3.5 text-rose-400" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-brand-400" />
                      )}
                      {r.status.toLowerCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
