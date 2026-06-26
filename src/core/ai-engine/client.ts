import { getAISettings } from "@/core/storage/settings-store";
import type { AIRequest, StreamCallbacks } from "./types";

const SYSTEM_PROMPTS: Record<AIRequest["action"], string> = {
  analyze:
    "你是一位资深 HR，请分析简历并返回 JSON：{ score, dimensions: { structure, impact, clarity, keywords, formatting, relevance }, suggestions: string[] }",
  roast: "你是一位毒舌 HR，用幽默犀利的方式点评简历，直击痛点，200字以内。",
  polish:
    "你是一位简历专家，使用 STAR 法则润色简历，保持事实不变，突出量化成果。",
  match_jd:
    "对比简历与职位描述，返回 JSON：{ matchScore, matchedKeywords, missingKeywords, suggestions }",
  polish_sentence:
    "优化单句简历描述，使其更专业、有数据支撑。",
};

async function buildHeaders(apiKey: string): Promise<HeadersInit> {
  return {
    "Content-Type": "application/json",
    Authorization: apiKey ? `Bearer ${apiKey}` : "",
  };
}

function buildUserPrompt(req: AIRequest): string {
  const parts = [`行业：${req.industry ?? "通用"}`, `简历内容：\n${req.resumeText}`];
  if (req.jdText) parts.push(`职位描述：\n${req.jdText}`);
  if (req.sentence) parts.push(`待优化句子：\n${req.sentence}`);
  if (req.mode) parts.push(`润色模式：${req.mode}`);
  return parts.join("\n\n");
}

export async function streamAI(
  req: AIRequest,
  callbacks: StreamCallbacks,
): Promise<void> {
  const settings = await getAISettings();
  const url = `${settings.baseUrl.replace(/\/$/, "")}/chat/completions`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: await buildHeaders(settings.apiKey),
      body: JSON.stringify({
        model: settings.model,
        stream: true,
        messages: [
          { role: "system", content: SYSTEM_PROMPTS[req.action] },
          { role: "user", content: buildUserPrompt(req) },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`AI 请求失败: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("无法读取响应流");

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const data = trimmed.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const parsed = JSON.parse(data);
          const token = parsed.choices?.[0]?.delta?.content;
          if (token) callbacks.onToken(token);
        } catch {
          // skip malformed SSE chunks
        }
      }
    }

    callbacks.onDone();
  } catch (err) {
    callbacks.onError(err instanceof Error ? err : new Error(String(err)));
  }
}

export async function callAI(req: AIRequest): Promise<string> {
  const settings = await getAISettings();
  const url = `${settings.baseUrl.replace(/\/$/, "")}/chat/completions`;

  const response = await fetch(url, {
    method: "POST",
    headers: await buildHeaders(settings.apiKey),
    body: JSON.stringify({
      model: settings.model,
      messages: [
        { role: "system", content: SYSTEM_PROMPTS[req.action] },
        { role: "user", content: buildUserPrompt(req) },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`AI 请求失败: ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? "";
}
