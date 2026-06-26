export interface ResumeRecord {
  id: string;
  title: string;
  industry: string;
  template_id: string;
  content: ResumeContent;
  created_at: string;
  updated_at: string;
}

export interface ResumeContent {
  summary?: string;
  experience?: ExperienceItem[];
  education?: EducationItem[];
  skills?: string[];
  projects?: ProjectItem[];
  rawMarkdown?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  period: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  techStack?: string[];
}

export interface AISettings {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface KnowledgeChunk {
  id: string;
  resume_id: string | null;
  source_type: "jd" | "note" | "reference";
  content: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export const DEFAULT_AI_SETTINGS: AISettings = {
  baseUrl: "https://api.siliconflow.cn/v1",
  apiKey: "",
  model: "Qwen/Qwen2.5-7B-Instruct",
};

export const DEFAULT_RESUME_CONTENT: ResumeContent = {
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  rawMarkdown: "",
};
