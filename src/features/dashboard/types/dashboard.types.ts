
export type AttemptStatus =
  | "SOLVED"
  | "PARTIALLY_SOLVED"
  | "NOT_SOLVED"
  | "SKIPPED";

export interface QuestionProgress {
  total_questions: number;
  attempted_questions: number;
  solved_questions: number;
  unattempted_questions: number;
  attempted_not_solved_questions: number;
  completion_percentage: number;
}

export interface MockSessionProgress {
  total_sessions: number;
  completed_sessions: number;
  in_progress_sessions: number;
  abandoned_sessions: number;
}

export interface RecentAttempt {
  id: number;
  question_id: number;
  question_title: string;
  topic_name: string;
  status: AttemptStatus;
  time_taken_seconds: number | null;
  attempted_at: string;
}

export interface ProgressOverview {
  question_progress: QuestionProgress;
  mock_sessions: MockSessionProgress;
  total_attempts: number;
  recent_attempts: RecentAttempt[];
}
