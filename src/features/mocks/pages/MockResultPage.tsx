
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";

import { useMockResult } from "../hooks/useMocks";
import type { MockAttemptStatus } from "../types/mock.types";
import { getApiErrorMessage } from "../../../lib/utils/getApiErrorMessage";

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

const statusStyles: Record<MockAttemptStatus, string> = {
  SOLVED: "bg-emerald-500/10 text-emerald-400",
  PARTIALLY_SOLVED: "bg-amber-500/10 text-amber-400",
  NOT_SOLVED: "bg-red-500/10 text-red-400",
  SKIPPED: "bg-slate-500/10 text-slate-400",
};

const statusLabels: Record<MockAttemptStatus, string> = {
  SOLVED: "Solved",
  PARTIALLY_SOLVED: "Partially solved",
  NOT_SOLVED: "Not solved",
  SKIPPED: "Skipped",
};

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: typeof Trophy;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <Icon size={20} className={color} />
      </div>

      <p className="mt-4 text-3xl font-bold text-white">
        {value}
      </p>
    </div>
  );
}

export function MockResultPage() {
  const { sessionId } = useParams();

  const id = Number(sessionId);
  const validId = Number.isInteger(id) && id > 0;

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useMockResult(id, validId);

  if (!validId) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        Invalid session ID.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-indigo-400"
        />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="font-semibold text-white">
          Unable to load mock result
        </h2>

        <p className="mt-2 text-sm text-red-300">
          {getApiErrorMessage(
            error,
            "The result could not be retrieved.",
          )}
        </p>

        <button
          onClick={() => void refetch()}
          className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 text-sm text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  const score = Math.min(
    100,
    Math.max(0, data.score_percentage),
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10">
          <Trophy size={32} className="text-indigo-400" />
        </div>

        <p className="mt-5 text-sm font-medium text-indigo-400">
          Mock interview completed
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          Your Performance
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Review your results and identify areas for improvement.
        </p>
      </section>

      <section className="rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-[#111827] p-8 text-center">
        <p className="text-sm text-slate-400">
          Overall score
        </p>

        <p className="mt-3 text-6xl font-bold tracking-tight text-white">
          {score.toFixed(1)}
          <span className="text-3xl text-indigo-300">%</span>
        </p>

        <div
          className="mx-auto mt-6 h-3 max-w-md overflow-hidden rounded-full bg-slate-700"
          role="progressbar"
          aria-label="Mock interview score"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-700"
            style={{ width: `${score}%` }}
          />
        </div>

        <p className="mt-4 text-xs text-slate-500">
          {data.solved_count} solved out of {data.total_questions} questions
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Solved"
          value={data.solved_count}
          icon={CheckCircle2}
          color="text-emerald-400"
        />

        <StatCard
          label="Partially solved"
          value={data.partially_solved_count}
          icon={Target}
          color="text-amber-400"
        />

        <StatCard
          label="Not solved"
          value={data.not_solved_count}
          icon={XCircle}
          color="text-red-400"
        />

        <StatCard
          label="Skipped"
          value={data.skipped_count}
          icon={Clock3}
          color="text-slate-400"
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <p className="text-xs text-slate-500">
            Total time taken
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {formatDuration(data.total_time_taken_seconds)}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <p className="text-xs text-slate-500">
            Questions submitted
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {data.submitted_questions} / {data.total_questions}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white">
            Question-wise performance
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Review the outcome recorded for each question.
          </p>
        </div>

        <div className="divide-y divide-white/5">
          {data.questions
            .slice()
            .sort((a, b) => a.position - b.position)
            .map((item) => (
              <article
                key={item.session_question_id}
                className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    Question {item.position} · {item.question.difficulty}
                  </p>

                  <h3 className="mt-1 font-medium text-white">
                    {item.question.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {item.question.topic.name}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {item.attempt ? (
                    <>
                      <span className="text-xs text-slate-500">
                        {item.attempt.time_taken_seconds !== null
                          ? formatDuration(
                              item.attempt.time_taken_seconds,
                            )
                          : "Time unavailable"}
                      </span>

                      <span
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold ${statusStyles[item.attempt.status]}`}
                      >
                        {statusLabels[item.attempt.status]}
                      </span>
                    </>
                  ) : (
                    <span className="rounded-md bg-slate-500/10 px-3 py-1.5 text-xs text-slate-400">
                      No attempt recorded
                    </span>
                  )}
                </div>
              </article>
            ))}
        </div>
      </section>

      <section className="flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          to="/mocks"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
        >
          Start another mock
        </Link>

        <Link
          to="/progress"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
        >
          View progress
        </Link>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
        >
          <ArrowLeft size={16} />
          Dashboard
        </Link>
      </section>
    </div>
  );
}
