
import { apiClient } from "../../../lib/api/client";

import type { Question } from "../../collections/types/collection.types";

export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export interface Topic {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuestionFilters {
  offset?: number;
  limit?: number;
  topic_id?: number;
  difficulty?: Difficulty;
  collection?: "ALL" | "BLIND_75" | "TOP_150";
}

export const questionsApi = {
  getAll: async (
    filters: QuestionFilters = {},
  ): Promise<Question[]> => {
    const { data } = await apiClient.get<Question[]>("/questions/", {
      params: filters,
    });

    return data;
  },

  getTopics: async (): Promise<Topic[]> => {
    const { data } = await apiClient.get<Topic[]>("/topics/");

    return data;
  },
};
