
import { apiClient } from "../../../lib/api/client";

import type { CollectionType } from "../../collections/types/collection.types";

import type {
  CollectionProgress,
  TopicProgress,
} from "../types/progress.types";

export const progressApi = {
  getCollections: async (): Promise<CollectionProgress[]> => {
    const { data } = await apiClient.get<CollectionProgress[]>(
      "/progress/collections",
    );

    return data;
  },

  getTopics: async (
    collection: CollectionType = "ALL",
  ): Promise<TopicProgress[]> => {
    const { data } = await apiClient.get<TopicProgress[]>(
      "/progress/topics",
      {
        params: { collection },
      },
    );

    return data;
  },
};
