import { highlight, type Lang } from "@/lib/highlight";

interface Props {
  code: string;
  lang: Lang;
  label?: string;
}

/**
 * Server-rendered code sample — always LTR even when page is RTL Arabic.
 */
export function CodeBlock({ code, lang, label }: Props) {
  const html = highlight(code.replace(/\n$/, ""), lang);
  return (
    <figure
      dir="ltr"
      className="my-5 overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117] text-left shadow-[0_10px_28px_rgba(0,0,0,0.3)]"
    >
      <figcaption className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-2">
        <span className="flex gap-1.5" aria-hidden>
          <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="ml-2 truncate font-mono text-xs text-slate-400">
          {label ?? `${lang} example`}
        </span>
      </figcaption>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed">
        <code
          className="font-mono text-slate-200"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </pre>
    </figure>
  );
}
