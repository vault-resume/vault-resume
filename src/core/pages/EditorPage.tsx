import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  Target,
  Flame,
  Wand2,
  Download,
  Save,
  Loader2,
  Eye,
  Bot,
  Briefcase,
  BookMarked,
} from "lucide-react";
import { Button } from "@/core/components/ui/button";
import { ResumePreview } from "@/core/components/ResumePreview";
import { getIndustryLabel } from "@/core/components/IndustryPicker";
import { Badge } from "@/core/components/ui/badge";
import { getResume } from "@/core/storage/resume-store";
import { useResumeStore } from "@/core/resume-editor/store";
import { resumeToMarkdown, TEMPLATES } from "@/core/resume-editor/templates";
import { streamAI } from "@/core/ai-engine/client";
import type { ResumeRecord } from "@/core/storage/types";
import { addKnowledgeChunk } from "@/core/storage/knowledge-store";
import { cn } from "@/lib/utils";

type SideTab = "preview" | "ai" | "jd";

const AI_ACTIONS = [
  { id: "analyze" as const, label: "智能诊断", icon: Target, desc: "综合评分与建议" },
  { id: "roast" as const, label: "毒舌点评", icon: Flame, desc: "HR 视角犀利点评" },
  { id: "polish" as const, label: "STAR 润色", icon: Wand2, desc: "量化成果改写" },
];

export function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const { saveResume } = useResumeStore();
  const [resume, setResume] = useState<ResumeRecord | null>(null);
  const [markdown, setMarkdown] = useState("");
  const [jdText, setJdText] = useState("");
  const [aiOutput, setAiOutput] = useState("");
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [sideTab, setSideTab] = useState<SideTab>("preview");
  const [mobileTab, setMobileTab] = useState<SideTab | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    if (!id) return;
    getResume(id).then((r) => {
      if (r) {
        setResume(r);
        setMarkdown(resumeToMarkdown(r));
      }
    });
  }, [id]);

  const persist = useCallback(async () => {
    if (!resume) return;
    setSaving(true);
    await saveResume(resume.id, {
      title: resume.title,
      content: { ...resume.content, rawMarkdown: markdown },
    });
    setSaving(false);
    setLastSaved(new Date());
  }, [resume, markdown, saveResume]);

  const runAI = async (
    action: "analyze" | "roast" | "polish" | "match_jd",
  ) => {
    setSideTab("ai");
    setAiLoading(action);
    setAiOutput("");
    await streamAI(
      {
        action,
        resumeText: markdown,
        industry: resume?.industry,
        jdText: action === "match_jd" ? jdText : undefined,
      },
      {
        onToken: (t) => setAiOutput((prev) => prev + t),
        onDone: () => setAiLoading(null),
        onError: (e) => {
          setAiOutput(`错误: ${e.message}`);
          setAiLoading(null);
        },
      },
    );
  };

  const saveJdToKnowledge = async () => {
    if (!id || !jdText.trim()) return;
    await addKnowledgeChunk({
      resume_id: id,
      source_type: "jd",
      content: jdText,
      metadata: { savedAt: new Date().toISOString() },
    });
    setAiOutput("✓ JD 已保存到本地知识库");
    setSideTab("ai");
  };

  const exportPdf = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>${resume?.title ?? "简历"}</title>
      <style>
        body { font-family: "Noto Sans SC", system-ui, sans-serif; max-width: 720px; margin: 48px auto; line-height: 1.7; color: #1c1917; }
        h1 { font-size: 22px; margin-bottom: 4px; }
        h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #0f766e; border-bottom: 1px solid #e7e5e4; padding-bottom: 4px; margin-top: 20px; }
        h3 { font-size: 14px; margin-top: 12px; }
        p, li { font-size: 13px; }
      </style>
      </head><body>${markdown.replace(/\n/g, "<br>")}</body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (!resume) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const template = TEMPLATES.find((t) => t.id === resume.template_id);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* Toolbar */}
      <div className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-4 py-2.5">
        <input
          className="min-w-0 flex-1 bg-transparent text-base font-semibold outline-none placeholder:text-muted-foreground"
          value={resume.title}
          onChange={(e) => setResume({ ...resume, title: e.target.value })}
          placeholder="简历标题"
        />

        <Badge variant="outline">{getIndustryLabel(resume.industry)}</Badge>

        <select
          className="h-8 rounded-md border border-border bg-background px-2 text-xs font-medium outline-none"
          value={resume.template_id}
          onChange={(e) =>
            setResume({ ...resume, template_id: e.target.value })
          }
          title={template?.description}
        >
          {TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-2">
          {lastSaved && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              已保存 {lastSaved.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          <Button variant="outline" size="sm" onClick={persist} disabled={saving}>
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            保存
          </Button>
          <Button size="sm" onClick={exportPdf}>
            <Download className="h-3.5 w-3.5" />
            导出 PDF
          </Button>
        </div>
      </div>

      {/* Main split */}
      <div className="flex min-h-0 flex-1">
        {/* Editor pane */}
        <div className="flex min-w-0 flex-1 flex-col border-r border-border">
          <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-2">
            <span className="text-xs font-medium text-muted-foreground">
              编辑
            </span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">Markdown</span>
          </div>
          <textarea
            className="min-h-0 flex-1 resize-none bg-background p-5 font-mono text-[13px] leading-relaxed outline-none"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder={"# 你的名字\n\n## 个人简介\n简要介绍你的背景和优势…\n\n## 工作经历\n### 职位 @ 公司\n2022.01 – 至今\n- 用数据描述你的成果"}
            spellCheck={false}
          />
        </div>

        {/* Side panel */}
        <div className="hidden w-[420px] shrink-0 flex-col bg-muted/20 lg:flex">
          {/* Tab bar */}
          <div className="flex shrink-0 border-b border-border bg-card">
            {(
              [
                { id: "preview" as const, label: "预览", icon: Eye },
                { id: "ai" as const, label: "AI", icon: Bot },
                { id: "jd" as const, label: "职位", icon: Briefcase },
              ] as const
            ).map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setSideTab(tabId)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-medium transition-colors",
                  sideTab === tabId
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {sideTab === "preview" && (
              <ResumePreview markdown={markdown} />
            )}

            {sideTab === "ai" && (
              <div className="space-y-4">
                <div className="grid gap-2">
                  {AI_ACTIONS.map(({ id: actionId, label, icon: Icon, desc }) => (
                    <button
                      key={actionId}
                      type="button"
                      disabled={!!aiLoading}
                      onClick={() => runAI(actionId)}
                      className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-primary/40 hover:bg-accent/50 disabled:opacity-50"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent">
                        {aiLoading === actionId ? (
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        ) : (
                          <Icon className="h-4 w-4 text-primary" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                {aiOutput && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      输出结果
                    </p>
                    <pre className="whitespace-pre-wrap text-[13px] leading-relaxed">
                      {aiOutput}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {sideTab === "jd" && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium">职位描述</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    粘贴 JD，分析简历匹配度
                  </p>
                </div>
                <textarea
                  className="w-full resize-none rounded-xl border border-border bg-card p-3 text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-ring/30"
                  rows={10}
                  placeholder="粘贴完整的职位描述…"
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    disabled={!!aiLoading || !jdText.trim()}
                    onClick={() => runAI("match_jd")}
                  >
                    {aiLoading === "match_jd" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Target className="h-3.5 w-3.5" />
                    )}
                    分析匹配度
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!jdText.trim()}
                    onClick={saveJdToKnowledge}
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom tabs */}
      <div className="flex border-t border-border bg-card lg:hidden">
        {(
          [
            { id: "preview" as const, label: "预览", icon: Eye },
            { id: "ai" as const, label: "AI", icon: Bot },
            { id: "jd" as const, label: "职位", icon: Briefcase },
          ] as const
        ).map(({ id: tabId, label, icon: Icon }) => (
          <button
            key={tabId}
            type="button"
            onClick={() =>
              setMobileTab(mobileTab === tabId ? null : tabId)
            }
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium",
              mobileTab === tabId ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Mobile panel overlay */}
      {mobileTab === "preview" && (
        <div className="fixed inset-x-0 bottom-12 top-14 z-30 overflow-y-auto bg-muted/30 p-4 lg:hidden">
          <ResumePreview markdown={markdown} />
        </div>
      )}
      {mobileTab === "ai" && (
        <div className="fixed inset-x-0 bottom-12 top-14 z-30 overflow-y-auto bg-background p-4 lg:hidden">
          <div className="space-y-3">
            {AI_ACTIONS.map(({ id: actionId, label, icon: Icon }) => (
              <Button
                key={actionId}
                variant="outline"
                className="w-full justify-start"
                disabled={!!aiLoading}
                onClick={() => runAI(actionId)}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Button>
            ))}
            {aiOutput && (
              <pre className="whitespace-pre-wrap rounded-xl border border-border bg-card p-4 text-sm">
                {aiOutput}
              </pre>
            )}
          </div>
        </div>
      )}
      {mobileTab === "jd" && (
        <div className="fixed inset-x-0 bottom-12 top-14 z-30 overflow-y-auto bg-background p-4 lg:hidden">
          <div className="space-y-3">
            <textarea
              className="w-full rounded-xl border border-border bg-card p-3 text-sm"
              rows={8}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="粘贴职位描述…"
            />
            <Button
              className="w-full"
              disabled={!jdText.trim()}
              onClick={() => runAI("match_jd")}
            >
              分析匹配度
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
