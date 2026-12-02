"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { Wordmark } from "@/components/Logo";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div
      suppressHydrationWarning
      className="flex flex-col md:flex-row min-h-screen bg-canvas text-stone-100 antialiased"
    >
      <header className="md:hidden sticky top-0 z-40 h-14 px-4 bg-canvas/95 border-b border-stone-100/[0.08] flex items-center justify-between shrink-0">
        <Link href="/" onClick={() => setMobileMenuOpen(false)}>
          <Wordmark />
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-md text-stone-300 hover:text-white hover:bg-stone-100/[0.06] transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <main className="flex-1 min-w-0 flex flex-col min-h-[calc(100vh-3.5rem)] md:min-h-screen overflow-x-hidden">
        <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-6 sm:py-8 md:px-10 md:py-9">
          {children}
        </div>
      </main>
    </div>
  );
}
