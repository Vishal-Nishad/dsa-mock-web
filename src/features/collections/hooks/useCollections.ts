
import { useQuery } from "@tanstack/react-query";

import { collectionsApi } from "../api/collections.api";

export const collectionKeys = {
  all: ["collections"] as const,
  lists: () => [...collectionKeys.all, "list"] as const,
};

export function useCollections() {
  return useQuery({
    queryKey: collectionKeys.lists(),
    queryFn: collectionsApi.getAll,
  });
}
