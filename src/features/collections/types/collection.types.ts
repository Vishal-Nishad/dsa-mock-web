
export type CollectionType = "ALL" | "BLIND_75" | "TOP_150";

export interface CollectionSummary {
  name: CollectionType;
  description: string;
  total_questions: number;
}

export interface CollectionQuestionsResponse {
  items: Question[];
  total: number;
  offset: number;
  limit: number;
}

export interface Question {
  id: number;
  title: string;
  description: string;
  leetcode_id: number | null;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  topic_id: number;
  topic: {
    id: number;
    name: string;
  };
  problem_url: string | null;
  is_blind_75: boolean;
  is_top_150: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
