export const INDUSTRY_GROUPS = [
  {
    label: "技术类",
    items: [
      { id: "tech", label: "技术 / 程序员", icon: "💻" },
      { id: "devops", label: "运维 / SRE", icon: "🖥️" },
      { id: "security", label: "网络安全", icon: "🛡️" },
      { id: "qa", label: "测试工程师", icon: "🐛" },
    ],
  },
  {
    label: "产品与设计",
    items: [
      { id: "pm", label: "产品经理", icon: "📦" },
      { id: "design", label: "UI/UX 设计师", icon: "🎨" },
    ],
  },
  {
    label: "业务与职能",
    items: [
      { id: "data", label: "数据分析师", icon: "📊" },
      { id: "marketing", label: "市场 / 运营", icon: "📢" },
      { id: "sales", label: "销售", icon: "💼" },
      { id: "hr", label: "人力资源", icon: "👥" },
      { id: "finance", label: "会计 / 财务", icon: "🧮" },
    ],
  },
] as const;

export type IndustryId = (typeof INDUSTRY_GROUPS)[number]["items"][number]["id"];

export const INDUSTRIES = INDUSTRY_GROUPS.flatMap((g) => [...g.items]);

export const TEMPLATES = [
  { id: "classic", label: "经典", description: "简洁专业，适合大多数场景" },
  { id: "modern", label: "现代", description: "左右分栏，突出技能" },
  { id: "minimal", label: "极简", description: "一页纸，信息密度高" },
] as const;

export function resumeToMarkdown(resume: {
  title: string;
  content: {
    summary?: string;
    experience?: Array<{
      company: string;
      role: string;
      period: string;
      bullets: string[];
    }>;
    education?: Array<{
      school: string;
      degree: string;
      period: string;
    }>;
    skills?: string[];
    projects?: Array<{ name: string; description: string }>;
    rawMarkdown?: string;
  };
}): string {
  if (resume.content.rawMarkdown?.trim()) {
    return resume.content.rawMarkdown;
  }

  const lines: string[] = [`# ${resume.title}`, ""];
  if (resume.content.summary) {
    lines.push("## 个人简介", resume.content.summary, "");
  }
  if (resume.content.experience?.length) {
    lines.push("## 工作经历");
    for (const exp of resume.content.experience) {
      lines.push(`### ${exp.role} @ ${exp.company}`, exp.period);
      for (const b of exp.bullets) lines.push(`- ${b}`);
      lines.push("");
    }
  }
  if (resume.content.education?.length) {
    lines.push("## 教育背景");
    for (const edu of resume.content.education) {
      lines.push(`- ${edu.school} · ${edu.degree} (${edu.period})`);
    }
    lines.push("");
  }
  if (resume.content.skills?.length) {
    lines.push("## 技能", resume.content.skills.join(" · "), "");
  }
  if (resume.content.projects?.length) {
    lines.push("## 项目经历");
    for (const p of resume.content.projects) {
      lines.push(`### ${p.name}`, p.description, "");
    }
  }
  return lines.join("\n");
}
