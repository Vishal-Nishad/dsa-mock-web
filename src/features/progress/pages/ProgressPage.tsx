
import { useState } from "react";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock3,
  Target,
  TrendingUp,
} from "lucide-react";

import { useDashboardOverview } from "../../dashboard/hooks/useDashboard";
import {
  useCollectionProgress,
  useTopicProgress,
} from "../hooks/useProgress";

import type { CollectionType } from "../../collections/types/collection.types";
import type { AttemptStatus } from "../../dashboard/types/dashboard.types";

import { getApiErrorMessage } from "../../../lib/utils/getApiErrorMessage";

const collectionLabels: Record<CollectionType, string> = {
  ALL: "All Questions",
  BLIND_75: "Blind 75",
  TOP_150: "Top 150",
};

const statusStyles: Record<AttemptStatus, string> = {
  SOLVED: "bg-emerald-500/10 text-emerald-400",
  PARTIALLY_SOLVED: "bg-amber-500/10 text-amber-400",
  NOT_SOLVED: "bg-red-500/10 text-red-400",
  SKIPPED: "bg-slate-500/10 text-slate-400",
};

const statusLabels: Record<AttemptStatus, string> = {
  SOLVED: "Solved",
  PARTIALLY_SOLVED: "Partially solved",
  NOT_SOLVED: "Not solved",
  SKIPPED: "Skipped",
};

function ProgressBar({ percentage }: { percentage: number }) {
  const safePercentage = Math.min(
    100,
    Math.max(0, percentage),
  );

  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-slate-700"
      role="progressbar"
      aria-valuenow={safePercentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Completion percentage"
    >
      <div
        className="h-full rounded-full bg-indigo-500 transition-all duration-500"
        style={{ width: `${safePercentage}%` }}
      />
    </div>
  );
}

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: typeof Activity;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <Icon size={20} className="text-indigo-400" />
      </div>

      <p className="mt-4 text-3xl font-bold text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

export function ProgressPage() {
  const [collection, setCollection] =
    useState<CollectionType>("ALL");

  const overviewQuery = useDashboardOverview();
  const collectionsQuery = useCollectionProgress();
  const topicsQuery = useTopicProgress(collection);

  const isLoading =
    overviewQuery.isLoading ||
    collectionsQuery.isLoading ||
    topicsQuery.isLoading;

  const isError =
    overviewQuery.isError ||
    collectionsQuery.isError ||
    topicsQuery.isError;

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <Activity
          size={32}
          className="animate-pulse text-indigo-400"
        />
      </div>
    );
  }

  if (isError) {
    const error =
      overviewQuery.error ??
      collectionsQuery.error ??
      topicsQuery.error;

    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="font-semibold text-white">
          Unable to load progress analytics
        </h2>

        <p className="mt-2 text-sm text-red-300">
          {getApiErrorMessage(
            error,
            "Please refresh the page and try again.",
          )}
        </p>
      </div>
    );
  }

  const overview = overviewQuery.data;
  const collections = collectionsQuery.data ?? [];
  const topics = topicsQuery.data ?? [];

  if (!overview) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#111827] p-6 text-slate-400">
        No progress information is available yet.
      </div>
    );
  }

  const questionProgress = overview.question_progress;
  const mockSessions = overview.mock_sessions;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <section>
        <p className="text-sm font-medium text-indigo-400">
          Performance tracking
        </p>

        <h1 className="mt-1 text-3xl font-bold text-white">
          Your Progress
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Track your problem-solving activity and identify areas
          that need improvement.
        </p>
      </section>

      {/* Main metrics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total questions"
          value={questionProgress.total_questions}
          description="Available active questions"
          icon={BookOpen}
        />

        <MetricCard
          label="Attempted"
          value={questionProgress.attempted_questions}
          description="Questions you have attempted"
          icon={Activity}
        />

        <MetricCard
          label="Solved"
          value={questionProgress.solved_questions}
          description="Successfully solved questions"
          icon={CheckCircle2}
        />

        <MetricCard
          label="Total attempts"
          value={overview.total_attempts}
          description="Recorded attempts"
          icon={Target}
        />
      </section>

      {/* Overall question progress */}
      <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Overall question progress
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Your progress across all available questions.
            </p>
          </div>

          <p className="text-2xl font-bold text-indigo-400">
            {questionProgress.completion_percentage.toFixed(1)}%
          </p>
        </div>

        <div className="mt-5">
          <ProgressBar
            percentage={questionProgress.completion_percentage}
          />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">
              Unattempted
            </p>

            <p className="mt-1 text-xl font-semibold text-white">
              {questionProgress.unattempted_questions}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Attempted but not solved
            </p>

            <p className="mt-1 text-xl font-semibold text-white">
              {questionProgress.attempted_not_solved_questions}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Solved questions
            </p>

            <p className="mt-1 text-xl font-semibold text-emerald-400">
              {questionProgress.solved_questions}
            </p>
          </div>
        </div>
      </section>

      {/* Mock session statistics */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Mock interview activity
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total sessions"
            value={mockSessions.total_sessions}
            description="All created mock sessions"
            icon={Activity}
          />

          <MetricCard
            label="Completed"
            value={mockSessions.completed_sessions}
            description="Successfully completed"
            icon={CheckCircle2}
          />

          <MetricCard
            label="In progress"
            value={mockSessions.in_progress_sessions}
            description="Sessions not yet completed"
            icon={Clock3}
          />

          <MetricCard
            label="Abandoned"
            value={mockSessions.abandoned_sessions}
            description="Sessions marked abandoned"
            icon={TrendingUp}
          />
        </div>
      </section>

      {/* Collection progress */}
      <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
        <h2 className="text-lg font-semibold text-white">
          Collection-wise progress
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Compare your progress across the available collections.
        </p>

        {collections.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            No collection progress available yet.
          </p>
        ) : (
          <div className="mt-6 space-y-6">
            {collections.map((item) => (
              <div key={item.collection}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {collectionLabels[item.collection]}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {item.solved_questions} solved ·{" "}
                      {item.attempted_questions} attempted ·{" "}
                      {item.total_questions} total
                    </p>
                  </div>

                  <p className="text-sm font-semibold text-indigo-400">
                    {item.completion_percentage.toFixed(1)}%
                  </p>
                </div>

                <ProgressBar
                  percentage={item.completion_percentage}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Topic progress */}
      <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Topic-wise progress
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Identify topics where you need more practice.
            </p>
          </div>

          <select
            value={collection}
            onChange={(event) =>
              setCollection(event.target.value as CollectionType)
            }
            aria-label="Filter topic progress by collection"
            className="rounded-lg border border-white/10 bg-[#090d18] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Questions</option>
            <option value="BLIND_75">Blind 75</option>
            <option value="TOP_150">Top 150</option>
          </select>
        </div>

        {topics.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">
            No topic progress is available for this collection.
          </p>
        ) : (
          <div className="mt-6 space-y-6">
            {topics.map((topic) => (
              <div key={topic.topic_id}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {topic.topic_name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {topic.solved_questions} solved ·{" "}
                      {topic.unattempted_questions} unattempted ·{" "}
                      {topic.total_questions} total
                    </p>
                  </div>

                  <p className="text-sm font-semibold text-indigo-400">
                    {topic.completion_percentage.toFixed(1)}%
                  </p>
                </div>

                <ProgressBar
                  percentage={topic.completion_percentage}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent attempts */}
      <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
        <h2 className="text-lg font-semibold text-white">
          Recent activity
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Your latest recorded question attempts.
        </p>

        {overview.recent_attempts.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-white/10 p-8 text-center">
            <Activity
              size={28}
              className="mx-auto text-slate-600"
            />

            <p className="mt-3 text-sm text-slate-400">
              No attempts recorded yet.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Start solving questions to see your activity here.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-white/5">
            {overview.recent_attempts.map((attempt) => (
              <article
                key={attempt.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="text-sm font-medium text-white">
                    {attempt.question_title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {attempt.topic_name} ·{" "}
                    {new Date(attempt.attempted_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {attempt.time_taken_seconds !== null && (
                    <span className="text-xs text-slate-500">
                      {Math.floor(attempt.time_taken_seconds / 60)}m{" "}
                      {attempt.time_taken_seconds % 60}s
                    </span>
                  )}

                  <span
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${statusStyles[attempt.status]}`}
                  >
                    {statusLabels[attempt.status]}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
