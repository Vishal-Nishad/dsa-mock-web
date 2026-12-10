
import { apiClient } from "../../../lib/api/client";

import type {
  CollectionQuestionsResponse,
  CollectionSummary,
  CollectionType,
} from "../types/collection.types";

interface CollectionQuestionFilters {
  offset?: number;
  limit?: number;
  topic_id?: number;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
}

export const collectionsApi = {
  getAll: async (): Promise<CollectionSummary[]> => {
    const { data } = await apiClient.get<CollectionSummary[]>(
      "/collections/",
    );

    return data;
  },

  getQuestions: async (
    collection: CollectionType,
    filters: CollectionQuestionFilters = {},
  ): Promise<CollectionQuestionsResponse> => {
    const { data } =
      await apiClient.get<CollectionQuestionsResponse>(
        `/collections/${collection}/questions`,
        { params: filters },
      );

    return data;
  },
};
