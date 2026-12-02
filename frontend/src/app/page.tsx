import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import { Wordmark } from "@/components/Logo";

const REPO_URL = "https://github.com/heyvishal08/ragforge";

const steps = [
  {
    n: "01",
    title: "Ingest",
    body: "PDF, DOCX, Markdown and CSV are parsed, split on headings and paragraphs, and embedded into pgvector alongside a tsvector index.",
  },
  {
    n: "02",
    title: "Retrieve",
    body: "Each question runs dense and keyword search in parallel. Reciprocal Rank Fusion (k = 60) merges the two ranked lists.",
  },
  {
    n: "03",
    title: "Rerank",
    body: "An optional MS MARCO cross-encoder rescores the top candidates so only the strongest passages reach the model.",
  },
  {
    n: "04",
    title: "Answer with citations",
    body: "The LLM must cite a passage for every claim. If the evidence score is below threshold, it says so instead of guessing.",
  },
];

const inspect = [
  {
    title: "Evidence inspector",
    body: "Click any [n] in an answer to see the exact chunk, page and rerank score it came from.",
  },
  {
    title: "Retrieval playground",
    body: "Run the same query through vector, keyword and hybrid search side by side and compare what each one finds.",
  },
  {
    title: "Evaluation runs",
    body: "Benchmark a knowledge base for faithfulness, context precision/recall and hallucination rate, scored per question.",
  },
  {
    title: "Query logs",
    body: "Every query is logged with its route, strategy and a timing breakdown for retrieval, reranking and generation.",
  },
];

const stack = ["Next.js", "TypeScript", "FastAPI", "PostgreSQL + pgvector", "FastEmbed", "Groq"];

function DemoCard() {
  return (
    <div className="panel overflow-hidden text-[13px] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
      <div className="h-9 px-4 flex items-center justify-between border-b border-stone-100/[0.06] text-[11px] text-stone-500">
        <span>Demo knowledge base · 3 documents</span>
        <span className="font-mono">hybrid · 1.4s</span>
      </div>

      <div className="p-5 space-y-4">
        <div className="ml-auto w-fit max-w-[85%] rounded-lg bg-raised px-3.5 py-2.5 text-stone-200">
          How fast did TechCloud grow, and what is its ARR?
        </div>

        <div className="text-stone-300 leading-relaxed max-w-[92%]">
          TechCloud revenue grew <span className="text-white">28% year over year to $18.2B</span>,
          making it the fastest-growing segment
          <Cite n={1} />. Annual recurring revenue reached{" "}
          <span className="text-white">$20.1B</span>
          <Cite n={2} />.
        </div>

        <div className="rounded-md border border-stone-100/[0.07] bg-sunken p-3.5">
          <div className="flex items-center justify-between mb-2 text-[11px] text-stone-500">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              techcorp_annual_report_2024.md
            </span>
            <span className="font-mono">[2] rerank 0.91</span>
          </div>
          <p className="font-mono text-[12px] leading-relaxed text-stone-400">
            TechCloud remained our growth engine, serving over 2.3 million active customers…{" "}
            <span className="mark text-stone-100">Annual recurring revenue (ARR) reached $20.1 billion</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function Cite({ n }: { n: number }) {
  return (
    <sup className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[17px] px-1 rounded text-[10px] font-medium bg-brand-400/15 text-brand-300 border border-brand-400/30 align-[2px]">
      {n}
    </sup>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-stone-100 overflow-x-hidden">
      <header className="border-b border-stone-100/[0.06]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
          <Link href="/">
            <Wordmark />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-6 text-[13px] text-stone-400">
            <a href="#how" className="hidden sm:block hover:text-white transition-colors">
              How it works
            </a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="hidden sm:block hover:text-white transition-colors">
              Source
            </a>
            <Link
              href="/chat"
              className="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-100 text-stone-950 font-medium hover:bg-white transition-colors"
            >
              Open app <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="ruled border-b border-stone-100/[0.06]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-16 sm:pb-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center">
          <div>
            <p className="text-[13px] text-stone-500 mb-5 font-mono">retrieval-augmented generation, with receipts</p>
            <h1 className="font-serif text-[44px] sm:text-[60px] leading-[1.02] tracking-[-0.01em] text-white">
              Answers you can trace
              <br />
              back to <span className="italic mark">the page</span>.
            </h1>
            <p className="mt-6 text-[16px] sm:text-[17px] leading-relaxed text-stone-400 max-w-lg">
              Upload reports, contracts or spreadsheets and ask questions across all of them. Every
              sentence in the answer links to the passage it came from, and RAGForge refuses
              to answer when the evidence is not there.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-brand-400 hover:bg-brand-300 text-stone-950 text-sm font-medium transition-colors"
              >
                Try it on the demo documents <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm text-stone-300 border border-stone-100/[0.12] hover:border-stone-100/[0.25] hover:text-white transition-colors"
              >
                Read the code <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
            <p className="mt-4 text-[12px] text-stone-500">
              No sign-up. Each browser gets its own private workspace with sample documents.
            </p>
          </div>

          <DemoCard />
        </div>
      </section>

      <section id="how" className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="grid lg:grid-cols-[280px_1fr] gap-10 lg:gap-16">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-white leading-tight">How a question is answered</h2>
            <p className="mt-4 text-sm text-stone-400 leading-relaxed">
              Two-stage retrieval keeps recall high and the prompt small. Nothing reaches the model
              without a chunk ID attached.
            </p>
          </div>
          <ol className="grid sm:grid-cols-2 gap-px bg-stone-100/[0.06] border border-stone-100/[0.06] rounded-lg overflow-hidden">
            {steps.map((s) => (
              <li key={s.n} className="bg-canvas p-6">
                <div className="font-mono text-xs text-brand-400 mb-3">{s.n}</div>
                <h3 className="text-[15px] font-medium text-white mb-2">{s.title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-stone-100/[0.06]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 grid lg:grid-cols-[280px_1fr] gap-10 lg:gap-16">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-white leading-tight">Built to be inspected</h2>
            <p className="mt-4 text-sm text-stone-400 leading-relaxed">
              A RAG system you can&apos;t look inside is hard to trust. These views show what happened
              on every query.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-10 gap-y-8">
            {inspect.map((f) => (
              <div key={f.title} className="border-t border-stone-100/[0.1] pt-4">
                <h3 className="text-[15px] font-medium text-white mb-1.5">{f.title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-100/[0.06]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row gap-4 sm:items-center justify-between text-xs text-stone-500">
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {stack.map((t, i) => (
              <span key={t}>
                {t}
                {i < stack.length - 1 && <span className="ml-3 text-stone-700">/</span>}
              </span>
            ))}
          </div>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-stone-300 transition-colors">
            github.com/heyvishal08/ragforge
          </a>
        </div>
      </footer>
    </div>
  );
}
