import { useEffect, useState } from "react";
import { Save, Database, Key, CheckCircle2 } from "lucide-react";
import { Button } from "@/core/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/core/components/ui/card";
import { Badge } from "@/core/components/ui/badge";
import {
  getAISettings,
  saveAISettings,
} from "@/core/storage/settings-store";
import type { AISettings } from "@/core/storage/types";
import { DEFAULT_AI_SETTINGS } from "@/core/storage/types";
import { isOfficialDeploy } from "@/core/base-hooks";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      {hint && (
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      )}
      <div className="mt-2">{children}</div>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20";

export function SettingsPage() {
  const [settings, setSettings] = useState<AISettings>(DEFAULT_AI_SETTINGS);
  const [saved, setSaved] = useState(false);
  const deployMode = import.meta.env.VITE_PUBLIC_DEPLOY_MODE;

  useEffect(() => {
    getAISettings().then(setSettings);
  }, []);

  const handleSave = async () => {
    await saveAISettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">设置</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          配置仅存于本机，不会上传到任何服务器
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-4 w-4 text-primary" />
            AI 代理
          </CardTitle>
          <CardDescription>
            自带密钥（BYOK），兼容 OpenAI API 格式
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label="API Base URL" hint="如 SiliconFlow、DeepSeek、OpenAI 等">
            <input
              className={inputClass}
              value={settings.baseUrl}
              onChange={(e) =>
                setSettings({ ...settings, baseUrl: e.target.value })
              }
              placeholder="https://api.siliconflow.cn/v1"
            />
          </Field>
          <Field label="API Key">
            <input
              type="password"
              className={inputClass}
              value={settings.apiKey}
              onChange={(e) =>
                setSettings({ ...settings, apiKey: e.target.value })
              }
              placeholder="sk-..."
            />
          </Field>
          <Field label="模型名称">
            <input
              className={inputClass}
              value={settings.model}
              onChange={(e) =>
                setSettings({ ...settings, model: e.target.value })
              }
              placeholder="Qwen/Qwen2.5-7B-Instruct"
            />
          </Field>
          <Button onClick={handleSave} className="w-full sm:w-auto">
            {saved ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saved ? "已保存" : "保存配置"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            本地存储
          </CardTitle>
          <CardDescription>PGlite 数据库，持久化至 IndexedDB</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2.5">
              <dt className="text-muted-foreground">简历数据库</dt>
              <dd className="font-mono text-xs">idb://vault-resume-db</dd>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2.5">
              <dt className="text-muted-foreground">向量维度</dt>
              <dd>384 · pgvector HNSW</dd>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2.5">
              <dt className="text-muted-foreground">部署模式</dt>
              <dd>
                <Badge variant={deployMode === "local" ? "default" : "secondary"}>
                  {deployMode === "local" ? "本地私有化" : "官方托管"}
                </Badge>
              </dd>
            </div>
          </dl>
          {!isOfficialDeploy() && (
            <p className="mt-4 rounded-lg bg-accent px-3 py-2.5 text-xs text-accent-foreground">
              本地模式：无份数限制、无广告、全功能开放
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
