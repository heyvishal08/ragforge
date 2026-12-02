"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import api from "@/lib/api";

interface RuntimeConfig {
  llm: { provider: string; model: string; configured: boolean };
  embedding: { provider: string; model: string; dimension: number };
  reranker: { provider: string; model: string };
  retrieval: { vector_top_k: number; keyword_top_k: number; rerank_top_k: number; min_evidence_threshold: number };
  ingestion: { chunk_size: number; chunk_overlap: number; max_file_size_mb: number };
}

type Row = [label: string, value: string, note?: string];

function Section({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <section className="panel overflow-hidden">
      <h2 className="px-5 py-3 border-b border-stone-100/[0.06] text-sm font-medium text-white">{title}</h2>
      <dl>
        {rows.map(([label, value, note]) => (
          <div key={label} className="px-5 py-3 flex items-start justify-between gap-6 border-t border-stone-100/[0.04] first:border-t-0">
            <dt className="text-sm text-stone-300">
              {label}
              {note && <div className="text-xs text-stone-500 mt-0.5">{note}</div>}
            </dt>
            <dd className="font-mono text-[13px] text-stone-100 text-right break-all">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function SettingsPage() {
  const [config, setConfig] = useState<RuntimeConfig | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<RuntimeConfig>("/config")
      .then(setConfig)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not reach the API"));
  }, []);

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-stone-100/[0.06]">
        <h1 className="text-2xl font-semibold text-white tracking-tight">Configuration</h1>
        <p className="text-sm text-stone-400 mt-1">
          Read live from the running backend. Change these through environment variables (see{" "}
          <code className="text-stone-300">.env.example</code>).
        </p>
      </div>

      {error && <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">{error}</div>}

      {!config && !error && (
        <div className="flex items-center gap-2 text-sm text-stone-500">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading configuration…
        </div>
      )}

      {config && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <Section
            title="Generation"
            rows={[
              ["Provider", config.llm.provider],
              ["Model", config.llm.model, "GROQ_MODEL"],
              ["API key", config.llm.configured ? "set" : "missing", "GROQ_API_KEY"],
            ]}
          />
          <Section
            title="Embeddings"
            rows={[
              ["Provider", config.embedding.provider],
              ["Model", config.embedding.model],
              ["Dimensions", String(config.embedding.dimension)],
            ]}
          />
          <Section
            title="Retrieval"
            rows={[
              ["Vector candidates", String(config.retrieval.vector_top_k), "pgvector cosine search"],
              ["Keyword candidates", String(config.retrieval.keyword_top_k), "tsvector full-text search"],
              ["Context passed to LLM", `${config.retrieval.rerank_top_k} chunks`],
              ["Min. evidence score", config.retrieval.min_evidence_threshold.toFixed(2), "Below this the system declines to answer"],
              [
                "Reranker",
                config.reranker.provider === "none" ? "off" : config.reranker.model,
                config.reranker.provider === "none" ? "Disabled to fit a 512 MB host; enable with RERANKER_PROVIDER" : undefined,
              ],
            ]}
          />
          <Section
            title="Ingestion"
            rows={[
              ["Chunk size", `${config.ingestion.chunk_size}`],
              ["Chunk overlap", `${config.ingestion.chunk_overlap}`],
              ["Max upload", `${config.ingestion.max_file_size_mb} MB`],
            ]}
          />
        </div>
      )}
    </div>
  );
}
