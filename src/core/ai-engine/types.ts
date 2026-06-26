export type AIAction =
  | "analyze"
  | "roast"
  | "polish"
  | "match_jd"
  | "polish_sentence";

export interface AIRequest {
  action: AIAction;
  resumeText: string;
  industry?: string;
  jdText?: string;
  sentence?: string;
  mode?: "standard" | "data" | "expert";
}

export interface AIAnalysisResult {
  score: number;
  dimensions: {
    structure: number;
    impact: number;
    clarity: number;
    keywords: number;
    formatting: number;
    relevance: number;
  };
  suggestions: string[];
  roast?: string;
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onDone: () => void;
  onError: (error: Error) => void;
}
