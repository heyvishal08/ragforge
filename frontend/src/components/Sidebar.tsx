"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Database,
  FileText,
  MessageSquare,
  Search,
  FlaskConical,
  BarChart3,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { Wordmark } from "@/components/Logo";

const navGroups = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/chat", label: "Ask", icon: MessageSquare },
      { href: "/knowledge-bases", label: "Knowledge bases", icon: Database },
      { href: "/documents", label: "Documents", icon: FileText },
    ],
  },
  {
    label: "Inspect",
    items: [
      { href: "/playground", label: "Retrieval playground", icon: Search },
      { href: "/evaluations", label: "Evaluations", icon: FlaskConical },
      { href: "/analytics", label: "Query logs", icon: BarChart3 },
      { href: "/settings", label: "Configuration", icon: Settings },
    ],
  },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

type BackendState = { ok: boolean; model?: string } | null;

function useBackendStatus(): BackendState {
  const [state, setState] = useState<BackendState>(null);
  useEffect(() => {
    let cancelled = false;
    api
      .get<{ llm: { model: string } }>("/config")
      .then((c) => !cancelled && setState({ ok: true, model: c.llm.model }))
      .catch(() => !cancelled && setState({ ok: false }));
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}

export default function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const status = useBackendStatus();

  const navContent = (
    <>
      <div className="h-14 flex items-center justify-between px-5 border-b border-stone-100/[0.06] shrink-0">
        <Link href="/" onClick={onClose}>
          <Wordmark />
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-md text-stone-400 hover:text-white hover:bg-stone-100/[0.06] transition-colors"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="text-[11px] font-medium text-stone-500 px-2.5 mb-1.5">{group.label}</div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors relative",
                      isActive
                        ? "bg-stone-100/[0.07] text-white"
                        : "text-stone-400 hover:text-stone-200 hover:bg-stone-100/[0.03]"
                    )}
                  >
                    {isActive && (
                      <span className="absolute -left-3 top-1.5 bottom-1.5 w-[3px] rounded-r bg-brand-400" />
                    )}
                    <item.icon className={cn("w-4 h-4", isActive ? "text-stone-200" : "text-stone-500")} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-stone-100/[0.06] shrink-0 text-[11px] text-stone-500 space-y-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              status === null ? "bg-stone-600" : status.ok ? "bg-emerald-400" : "bg-rose-400"
            )}
          />
          <span>
            {status === null ? "Connecting to API…" : status.ok ? "API connected" : "API unreachable"}
          </span>
        </div>
        {status?.model && <div className="font-mono text-stone-500 truncate">{status.model}</div>}
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden md:flex w-60 shrink-0 h-screen sticky top-0 flex-col bg-canvas border-r border-stone-100/[0.07] z-30 select-none">
        {navContent}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div onClick={onClose} className="fixed inset-0 bg-black/70" />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] flex flex-col bg-canvas border-r border-stone-100/[0.08] z-10 select-none">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
