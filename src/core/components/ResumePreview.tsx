import { useMemo } from "react";
import { cn } from "@/lib/utils";

function simpleMarkdownToHtml(md: string): string {
  const lines = md.split("\n");
  const html: string[] = [];
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      continue;
    }
    if (trimmed.startsWith("# ")) {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      html.push(`<h1>${escapeHtml(trimmed.slice(2))}</h1>`);
    } else if (trimmed.startsWith("## ")) {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      html.push(`<h2>${escapeHtml(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith("### ")) {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      html.push(`<h3>${escapeHtml(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith("- ")) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${escapeHtml(trimmed.slice(2))}</li>`);
    } else {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
      html.push(`<p>${escapeHtml(trimmed)}</p>`);
    }
  }
  if (inList) html.push("</ul>");
  return html.join("");
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function ResumePreview({
  markdown,
  className,
  scale = 1,
}: {
  markdown: string;
  className?: string;
  scale?: number;
}) {
  const html = useMemo(() => simpleMarkdownToHtml(markdown), [markdown]);

  return (
    <div
      className={cn("resume-paper overflow-hidden rounded-lg", className)}
      style={{ transform: scale !== 1 ? `scale(${scale})` : undefined, transformOrigin: "top center" }}
    >
      <div
        className="prose-resume p-8"
        dangerouslySetInnerHTML={{ __html: html || "<p class='text-muted-foreground text-sm'>预览将在此显示…</p>" }}
      />
    </div>
  );
}
