
import type { CollectionType } from "../../collections/types/collection.types";

export interface CollectionProgress {
  collection: CollectionType;
  total_questions: number;
  attempted_questions: number;
  solved_questions: number;
  unattempted_questions: number;
  attempted_not_solved_questions: number;
  completion_percentage: number;
}

export interface TopicProgress {
  topic_id: number;
  topic_name: string;
  total_questions: number;
  attempted_questions: number;
  solved_questions: number;
  unattempted_questions: number;
  attempted_not_solved_questions: number;
  completion_percentage: number;
}
