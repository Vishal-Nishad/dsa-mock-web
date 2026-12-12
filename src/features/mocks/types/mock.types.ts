import type { CollectionType } from "../../collections/types/collection.types";

export type MockAttemptStatus =
  | "SOLVED"
  | "PARTIALLY_SOLVED"
  | "NOT_SOLVED"
  | "SKIPPED";

export type MockSessionStatus =
  | "IN_PROGRESS"
  | "COMPLETED"
  | "ABANDONED";

export interface MockCreateRequest {
  collection: CollectionType;
  question_count: number;
  topic_ids: number[] | null;
}

export interface MockQuestion {
  id: number;
  title: string;
  description: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  topic_id: number;
  topic: {
    id: number;
    name: string;
  };
  problem_url: string | null;
}

export interface MockSessionQuestion {
  id: number;
  question_id: number;
  position: number;
  question: MockQuestion;
}

export interface MockSessionResponse {
  id: number;
  collection: CollectionType;
  total_questions: number;
  selected_topic_ids: number[] | null;
  status: MockSessionStatus;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  session_questions: MockSessionQuestion[];
}

export interface MockAnswerSubmit {
  status: MockAttemptStatus;
  time_taken_seconds: number | null;
  notes: string | null;
}

export interface MockSessionResultQuestion {
  session_question_id: number;
  question_id: number;
  position: number;
  question: MockQuestion;
  attempt: {
    status: MockAttemptStatus;
    time_taken_seconds: number | null;
    notes: string | null;
  } | null;
}

export interface MockSessionResultResponse {
  id: number;
  collection: CollectionType;
  status: MockSessionStatus;
  total_questions: number;
  submitted_questions: number;
  remaining_questions: number;
  solved_count: number;
  partially_solved_count: number;
  not_solved_count: number;
  skipped_count: number;
  score_percentage: number;
  total_time_taken_seconds: number;
  started_at: string;
  completed_at: string | null;
  questions: MockSessionResultQuestion[];
}