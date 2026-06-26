import { create } from "zustand";
import type { ResumeRecord } from "@/core/storage/types";
import {
  listResumes,
  createResume,
  deleteResume,
  updateResume,
} from "@/core/storage/resume-store";
import { useQuotaControl } from "@/core/base-hooks";

interface ResumeState {
  resumes: ResumeRecord[];
  loading: boolean;
  error: string | null;
  fetchResumes: () => Promise<void>;
  addResume: (industry?: string) => Promise<ResumeRecord | null>;
  removeResume: (id: string) => Promise<void>;
  saveResume: (
    id: string,
    patch: Partial<Pick<ResumeRecord, "title" | "content" | "template_id">>,
  ) => Promise<void>;
}

export const useResumeStore = create<ResumeState>((set, get) => ({
  resumes: [],
  loading: false,
  error: null,

  fetchResumes: async () => {
    set({ loading: true, error: null });
    try {
      const resumes = await listResumes();
      set({ resumes, loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "加载失败",
        loading: false,
      });
    }
  },

  addResume: async (industry = "tech") => {
    const quota = useQuotaControl();
    if (!quota.checkCreateResumeAllow()) {
      set({ error: quota.getQuotaMessage() ?? "已达简历份数上限" });
      return null;
    }
    try {
      const resume = await createResume({ industry });
      quota.onResumeCreated?.();
      set({ resumes: [resume, ...get().resumes], error: null });
      return resume;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "创建失败" });
      return null;
    }
  },

  removeResume: async (id) => {
    await deleteResume(id);
    set({ resumes: get().resumes.filter((r) => r.id !== id) });
  },

  saveResume: async (id, patch) => {
    const updated = await updateResume(id, patch);
    set({
      resumes: get().resumes.map((r) => (r.id === id ? updated : r)),
    });
  },
}));
