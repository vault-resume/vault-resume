import { useEffect, useState, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus,
  Trash2,
  FileText,
  ArrowRight,
  Shield,
  Wand2,
  Target,
  Lock,
} from "lucide-react";
import { Button } from "@/core/components/ui/button";
import { Badge } from "@/core/components/ui/badge";
import {
  Card,
  CardContent,
} from "@/core/components/ui/card";
import { IndustryPicker, getIndustryIcon, getIndustryLabel } from "@/core/components/IndustryPicker";
import { useResumeStore } from "@/core/resume-editor/store";
import { formatDate } from "@/lib/utils";
import { useQuotaControl, isOfficialDeploy } from "@/core/base-hooks";

const FEATURES = [
  { icon: Target, label: "智能诊断", desc: "六维评分" },
  { icon: Wand2, label: "STAR 润色", desc: "专业改写" },
  { icon: Shield, label: "本地存储", desc: "隐私优先" },
  { icon: Lock, label: "职位匹配", desc: "JD 对比" },
];

const UpgradeModal = isOfficialDeploy()
  ? lazy(() =>
      import("@/commercial/modal/UpgradeModal").then((m) => ({
        default: m.UpgradeModal,
      })),
    )
  : null;

export function HomePage() {
  const navigate = useNavigate();
  const { resumes, loading, error, fetchResumes, addResume, removeResume } =
    useResumeStore();
  const quota = useQuotaControl();
  const [selectedIndustry, setSelectedIndustry] = useState("tech");
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleCreate = async () => {
    if (!quota.checkCreateResumeAllow()) {
      if (isOfficialDeploy()) setShowUpgrade(true);
      return;
    }
    setCreating(true);
    const resume = await addResume(selectedIndustry);
    setCreating(false);
    if (resume) navigate(`/editor/${resume.id}`);
  };

  const remaining = quota.getRemainingQuota();

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-12 sm:px-10 sm:py-14">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative">
          <Badge className="mb-4">本地优先 · 数据不上传</Badge>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-lg text-3xl font-bold tracking-tight sm:text-4xl"
          >
            写一份让人
            <span className="text-primary"> 想点开 </span>
            的简历
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-3 max-w-md text-base text-muted-foreground"
          >
            诊断、润色、职位匹配 — 全部在浏览器完成，简历数据只存在你的电脑上。
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/60 px-3.5 py-3"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Create */}
      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">新建简历</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              选择目标岗位，获取针对性优化建议
            </p>
          </div>
          {remaining !== null && (
            <span className="text-xs text-muted-foreground">
              {quota.getQuotaMessage()}
            </span>
          )}
        </div>

        <Card>
          <CardContent className="p-6">
            <IndustryPicker
              selected={selectedIndustry}
              onSelect={setSelectedIndustry}
            />
            <div className="mt-6 flex items-center gap-3 border-t border-border pt-6">
              <Button size="lg" onClick={handleCreate} disabled={creating}>
                <Plus className="h-4 w-4" />
                {creating ? "创建中…" : "开始创建"}
              </Button>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Resume list */}
      <section>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">我的简历</h2>
        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl border border-border bg-muted/50"
              />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <FileText className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="mt-4 font-medium">还没有简历</p>
              <p className="mt-1 text-sm text-muted-foreground">
                选择行业后点击「开始创建」
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume, i) => (
              <motion.div
                key={resume.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Card className="group relative overflow-hidden transition-shadow duration-200 hover:shadow-[var(--shadow-card-hover)]">
                  <CardContent className="p-0">
                    {/* mini preview strip */}
                    <div className="border-b border-border bg-muted/30 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-base">
                          {getIndustryIcon(resume.industry)}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {getIndustryLabel(resume.industry)}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4">
                      <button
                        type="button"
                        className="flex flex-1 flex-col items-start gap-1 text-left"
                        onClick={() => navigate(`/editor/${resume.id}`)}
                      >
                        <p className="font-medium leading-snug group-hover:text-primary">
                          {resume.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          更新于 {formatDate(resume.updated_at)}
                        </p>
                      </button>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                          onClick={() => removeResume(resume.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => navigate(`/editor/${resume.id}`)}
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {UpgradeModal && (
        <Suspense fallback={null}>
          <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} />
        </Suspense>
      )}
    </div>
  );
}
