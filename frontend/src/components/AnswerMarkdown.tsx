import { Fragment, type ReactNode } from "react";

/**
 * Minimal markdown renderer for model answers: paragraphs, headings, bullet
 * and numbered lists, **bold**, *italic*, `code`, and [n] citation markers
 * (rendered through `renderCitation` so they stay clickable).
 */
export default function AnswerMarkdown({
  content,
  renderCitation,
}: {
  content: string;
  renderCitation: (n: number, key: string) => ReactNode;
}) {
  const inline = (text: string, keyBase: string): ReactNode[] =>
    text
      .split(/(\[\d+\]|\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g)
      .filter(Boolean)
      .map((part, i) => {
        const key = `${keyBase}-${i}`;
        const cite = part.match(/^\[(\d+)\]$/);
        if (cite) return renderCitation(parseInt(cite[1], 10), key);
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={key}>{part.slice(2, -2)}</strong>;
        if (part.startsWith("`") && part.endsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>;
        if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return <em key={key}>{part.slice(1, -1)}</em>;
        return <Fragment key={key}>{part}</Fragment>;
      });

  const blocks: ReactNode[] = [];
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  let list = null as { ordered: boolean; items: string[] } | null;
  let para: string[] = [];
  let table: string[][] = [];

  const flushTable = () => {
    if (table.length) {
      const k = `t${blocks.length}`;
      const [head, ...body] = table;
      blocks.push(
        <div key={k} className="table-wrap">
          <table>
            <thead>
              <tr>{head.map((c, i) => <th key={i}>{inline(c, `${k}-h${i}`)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((row, r) => (
                <tr key={r}>{row.map((c, i) => <td key={i}>{inline(c, `${k}-${r}-${i}`)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      table = [];
    }
  };

  const flushPara = () => {
    if (para.length) {
      const k = `p${blocks.length}`;
      blocks.push(<p key={k}>{inline(para.join(" "), k)}</p>);
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      const k = `l${blocks.length}`;
      const items = list.items.map((it, i) => <li key={i}>{inline(it, `${k}-${i}`)}</li>);
      blocks.push(list.ordered ? <ol key={k}>{items}</ol> : <ul key={k}>{items}</ul>);
      list = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const heading = line.match(/^#{1,6}\s+(.*)$/);

    if (line.startsWith("|")) {
      flushPara();
      flushList();
      const cells = line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) table.push(cells);
      continue;
    }
    flushTable();

    if (!line) {
      flushPara();
      flushList();
    } else if (heading) {
      flushPara();
      flushList();
      const k = `h${blocks.length}`;
      blocks.push(<h4 key={k}>{inline(heading[1], k)}</h4>);
    } else if (bullet || numbered) {
      flushPara();
      const ordered = !!numbered;
      if (list && list.ordered !== ordered) flushList();
      if (!list) list = { ordered, items: [] };
      list.items.push((bullet || numbered)![1]);
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  flushTable();

  return <div className="prose-answer">{blocks}</div>;
}
