
import { useQuery } from "@tanstack/react-query";

import {
  questionsApi,
  type QuestionFilters,
} from "../api/questions.api";

export const questionKeys = {
  all: ["questions"] as const,
  lists: () => [...questionKeys.all, "list"] as const,
  list: (filters: QuestionFilters) =>
    [...questionKeys.lists(), filters] as const,
  topics: ["topics"] as const,
};

export function useQuestions(filters: QuestionFilters) {
  return useQuery({
    queryKey: questionKeys.list(filters),
    queryFn: () => questionsApi.getAll(filters),
  });
}

export function useTopics() {
  return useQuery({
    queryKey: questionKeys.topics,
    queryFn: questionsApi.getTopics,
  });
}
