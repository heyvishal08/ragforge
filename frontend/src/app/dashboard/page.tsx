"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Database,
  FileText,
  MessageSquare,
  Clock,
  CheckCircle2,
  TrendingUp,
  Loader2,
  ArrowRight,
  AlertCircle,
  Plus,

} from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";
import type { AnalyticsSummary, KnowledgeBase } from "@/types";
import { formatLatency } from "@/lib/utils";

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [takingLonger, setTakingLonger] = useState(false);

  const fetchData = async () => {
    setError(null);
    setLoading(true);
    try {
      const [analyticsData, kbData] = await Promise.all([
        api.get<AnalyticsSummary>("/analytics/summary"),
        api.get<KnowledgeBase[]>("/knowledge-bases"),
      ]);
      setAnalytics(analyticsData);
      setKnowledgeBases(kbData);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Backend is currently waking up or unreachable"
      );
    } finally {
      setLoading(false);
      setTakingLonger(false);
    }
  };

  useEffect(() => {
    fetchData();
    const timer = setTimeout(() => {
      setTakingLonger(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center px-4">
        <div className="flex items-center gap-3 text-stone-300">
          <Loader2 className="w-4 h-4 animate-spin text-stone-500" />
          <span className="text-sm font-semibold">Loading workspace metrics...</span>
        </div>
        {takingLonger && (
          <div className="max-w-md p-3 rounded-md bg-brand-500/10 border border-brand-500/20 text-xs text-brand-300 animate-fade-in">
            <p className="font-medium mb-1">Waking up the API server</p>
            <p className="text-stone-400 leading-relaxed">
              The free cloud instance on Render spins down when inactive. Waking it up takes ~30–45 seconds on initial load. Subsequent requests are instant.
            </p>
          </div>
        )}
      </div>
    );
  }

  const stats = [
    {
      label: "Knowledge bases",
      value: analytics?.total_knowledge_bases ?? 0,
      icon: Database,
      color: "text-brand-400",
      bg: "bg-brand-500/10 border-brand-500/20",
      href: "/knowledge-bases",
    },
    {
      label: "Documents",
      value: analytics?.total_documents ?? 0,
      icon: FileText,
      color: "text-stone-300",
      bg: "bg-stone-500/10 border-stone-500/20",
      href: "/documents",
    },
    {
      label: "Queries",
      value: analytics?.total_queries ?? 0,
      icon: MessageSquare,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
      href: "/analytics",
    },
    {
      label: "Avg. latency",
      value: formatLatency(analytics?.avg_latency_ms ?? 0),
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      href: "/analytics",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-stone-100/[0.06]">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">
            Overview
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            Your knowledge bases, indexed documents and recent queries in this workspace.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/chat"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold bg-brand-400 hover:bg-brand-300 text-stone-950 transition-all"
          >
            <MessageSquare className="w-4 h-4" />
            Ask a question
          </Link>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-md bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-300 text-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchData}
            className="self-start sm:self-auto px-4 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold transition-colors"
          >
            Retry Connection
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-stone-100/[0.06] border border-stone-100/[0.06] rounded-lg overflow-hidden">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="bg-surface hover:bg-raised p-5 transition-colors group block"
          >
            <div className="flex items-center justify-between mb-3 text-[13px] text-stone-400">
              <span className="flex items-center gap-2">
                <stat.icon className="w-4 h-4 text-stone-500" />
                {stat.label}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-stone-600 group-hover:text-stone-300 transition-colors" />
            </div>
            <div className="text-[28px] font-semibold text-white tracking-tight font-mono">{stat.value}</div>
          </Link>
        ))}
      </div>

      {/* 2-Column Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Knowledge Bases Section */}
        <div className="panel p-6 rounded-lg border border-stone-100/[0.06] bg-surface/70">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-stone-100/[0.06]">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-brand-400" />
              <h2 className="text-base font-medium text-white tracking-tight">Knowledge bases</h2>
            </div>
            <Link
              href="/knowledge-bases"
              className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {knowledgeBases.length === 0 ? (
            <div className="text-center py-12 text-stone-400">
              <Database className="w-10 h-10 mx-auto mb-3 text-stone-400" />
              <p className="text-sm font-medium mb-4">No knowledge bases found</p>
              <Link
                href="/knowledge-bases"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-brand-400 text-stone-950 hover:bg-brand-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Knowledge Base
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {knowledgeBases.slice(0, 4).map((kb) => (
                <div
                  key={kb.id}
                  className="p-4 rounded-md bg-stone-100/[0.02] border border-stone-100/[0.04] hover:border-stone-100/[0.08] transition-colors flex items-center justify-between"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-sm font-medium text-white truncate">{kb.name}</div>
                    <div className="text-xs text-stone-400 mt-0.5 flex items-center gap-2">
                      <span>{kb.document_count} indexed docs</span>
                      <span>•</span>
                      <span>{new Date(kb.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <Link
                    href={`/chat?kb=${kb.id}`}
                    className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-500/10 text-brand-300 border border-brand-500/20 hover:bg-brand-500/20 transition-colors flex items-center gap-1.5"
                  >
                    Chat <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity / Query Logs Section */}
        <div className="panel p-6 rounded-lg border border-stone-100/[0.06] bg-surface/70">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-stone-100/[0.06]">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-5 h-5 text-stone-300" />
              <h2 className="text-base font-medium text-white tracking-tight">Recent queries</h2>
            </div>
            <Link
              href="/analytics"
              className="text-xs font-semibold text-stone-300 hover:text-stone-300 flex items-center gap-1 transition-colors"
            >
              Query logs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!analytics?.recent_queries?.length ? (
            <div className="text-center py-12 text-stone-400">
              <MessageSquare className="w-10 h-10 mx-auto mb-3 text-stone-400" />
              <p className="text-sm font-medium mb-1">No queries logged yet</p>
              <p className="text-xs text-stone-400 mb-4">Start a research chat to populate query analytics.</p>
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-brand-400 text-stone-950 hover:bg-brand-300 transition-colors"
              >
                Open Chat
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.recent_queries.slice(0, 4).map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-md bg-stone-100/[0.02] border border-stone-100/[0.04] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-stone-200 truncate">{q.query}</div>
                      <div className="text-[11px] text-stone-400 mt-0.5">
                        {q.retrieval_strategy} • {q.model || "Groq"}
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-medium text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded-lg border border-brand-500/20 shrink-0">
                    {formatLatency(q.total_latency_ms ?? 0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
