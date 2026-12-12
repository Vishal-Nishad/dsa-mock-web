
import { useQuery } from "@tanstack/react-query";

import type { CollectionType } from "../../collections/types/collection.types";

import { progressApi } from "../api/progress.api";

export const progressKeys = {
  all: ["progress"] as const,

  collections: () =>
    [...progressKeys.all, "collections"] as const,

  topics: (collection: CollectionType) =>
    [...progressKeys.all, "topics", collection] as const,
};

export function useCollectionProgress() {
  return useQuery({
    queryKey: progressKeys.collections(),
    queryFn: progressApi.getCollections,
  });
}

export function useTopicProgress(
  collection: CollectionType,
) {
  return useQuery({
    queryKey: progressKeys.topics(collection),
    queryFn: () => progressApi.getTopics(collection),
  });
}
