
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Code2,
  Clock3,
  Target,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import { useDashboardOverview } from "../hooks/useDashboard";
import type {
  AttemptStatus,
  RecentAttempt,
} from "../types/dashboard.types";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatDuration(seconds: number | null) {
  if (seconds === null) return "—";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes === 0) return `${remainingSeconds}s`;

  return `${minutes}m ${remainingSeconds}s`;
}

const statusStyles: Record<AttemptStatus, string> = {
  SOLVED: "bg-emerald-500/10 text-emerald-400",
  PARTIALLY_SOLVED: "bg-amber-500/10 text-amber-400",
  NOT_SOLVED: "bg-red-500/10 text-red-400",
  SKIPPED: "bg-slate-500/10 text-slate-400",
};

function StatusBadge({ status }: { status: AttemptStatus }) {
  const labels: Record<AttemptStatus, string> = {
    SOLVED: "Solved",
    PARTIALLY_SOLVED: "Partial",
    NOT_SOLVED: "Not solved",
    SKIPPED: "Skipped",
  };

  return (
    <span
      className={`rounded-md px-2 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  iconColor,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: typeof BookOpen;
  iconColor: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <div className={`rounded-lg bg-white/5 p-2 ${iconColor}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function RecentActivity({ attempts }: { attempts: RecentAttempt[] }) {
  if (attempts.length === 0) {
    return (
      <div className="py-12 text-center">
        <Code2 size={32} className="mx-auto text-slate-600" />
        <p className="mt-3 text-sm font-medium text-slate-300">
          No activity yet
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Solve your first question to see your activity here.
        </p>
        <Link
          to="/questions"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300"
        >
          Explore questions <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  return (
    <div className="divide-y divide-white/5">
      {attempts.map((attempt) => (
        <div
          key={attempt.id}
          className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-200">
              {attempt.question_title}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {attempt.topic_name} · {formatDate(attempt.attempted_at)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="text-xs text-slate-500">
              {formatDuration(attempt.time_taken_seconds)}
            </span>
            <StatusBadge status={attempt.status} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useDashboardOverview();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-white/5" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-xl border border-white/5 bg-[#111827]"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl bg-[#111827]" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="font-semibold text-white">
          Unable to load dashboard
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          {error instanceof Error
            ? error.message
            : "Something went wrong while fetching your progress."}
        </p>
        <button
          onClick={() => void refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400"
        >
          <RefreshCw size={15} /> Try again
        </button>
      </div>
    );
  }

  const progress = data.question_progress;
  const sessions = data.mock_sessions;

  const completion = Math.min(
    100,
    Math.max(0, progress.completion_percentage),
  );

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-indigo-400">Your workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Track your coding practice and interview preparation.
          </p>
        </div>

        <button
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            size={15}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total questions"
          value={progress.total_questions}
          description="Available active questions"
          icon={BookOpen}
          iconColor="text-indigo-400"
        />

        <StatCard
          label="Attempted"
          value={progress.attempted_questions}
          description="Unique questions attempted"
          icon={Code2}
          iconColor="text-blue-400"
        />

        <StatCard
          label="Solved"
          value={progress.solved_questions}
          description="Questions solved successfully"
          icon={CheckCircle2}
          iconColor="text-emerald-400"
        />

        <StatCard
          label="Total attempts"
          value={data.total_attempts}
          description="All recorded attempts"
          icon={TrendingUp}
          iconColor="text-amber-400"
        />
      </section>

      {/* Progress and sessions */}
      <section className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#111827] p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">
                Overall question progress
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your progress across all active questions
              </p>
            </div>

            <Target className="text-indigo-400" size={22} />
          </div>

          <div className="mt-7 flex items-end justify-between">
            <div>
              <p className="text-4xl font-bold text-white">
                {completion.toFixed(1)}%
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Overall completion
              </p>
            </div>

            <p className="text-sm text-slate-400">
              {progress.attempted_questions} / {progress.total_questions}
            </p>
          </div>

          <div
            className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-700/70"
            role="progressbar"
            aria-label="Question completion"
            aria-valuenow={completion}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xl font-semibold text-emerald-400">
                {progress.solved_questions}
              </p>
              <p className="mt-1 text-xs text-slate-500">Solved</p>
            </div>

            <div>
              <p className="text-xl font-semibold text-amber-400">
                {progress.attempted_not_solved_questions}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Attempted, not solved
              </p>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-xl font-semibold text-slate-300">
                {progress.unattempted_questions}
              </p>
              <p className="mt-1 text-xs text-slate-500">Not attempted</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">Mock interviews</h2>
              <p className="mt-1 text-xs text-slate-500">
                Your interview session history
              </p>
            </div>
            <ClipboardList className="text-indigo-400" size={22} />
          </div>

          <p className="mt-6 text-4xl font-bold text-white">
            {sessions.total_sessions}
          </p>
          <p className="mt-1 text-xs text-slate-500">Total sessions</p>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Completed</span>
              <span className="font-medium text-emerald-400">
                {sessions.completed_sessions}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">In progress</span>
              <span className="font-medium text-indigo-400">
                {sessions.in_progress_sessions}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Abandoned</span>
              <span className="font-medium text-slate-400">
                {sessions.abandoned_sessions}
              </span>
            </div>
          </div>

          <Link
            to="/mocks"
            className="mt-7 flex items-center justify-center gap-2 rounded-lg bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-400 transition hover:bg-indigo-500/20"
          >
            Start a mock interview <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Continue practicing
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          <Link
            to="/collections"
            className="group rounded-xl border border-white/10 bg-[#111827] p-5 transition hover:border-indigo-500/40"
          >
            <BookOpen className="text-indigo-400" size={22} />
            <h3 className="mt-4 font-semibold text-white">
              Browse collections
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Practice Blind 75 and Top 150.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-400">
              Explore <ArrowRight size={15} className="transition group-hover:translate-x-1" />
            </span>
          </Link>

          <Link
            to="/questions"
            className="group rounded-xl border border-white/10 bg-[#111827] p-5 transition hover:border-indigo-500/40"
          >
            <Code2 className="text-blue-400" size={22} />
            <h3 className="mt-4 font-semibold text-white">
              Solve questions
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Find problems by topic and difficulty.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-400">
              View questions <ArrowRight size={15} className="transition group-hover:translate-x-1" />
            </span>
          </Link>

          <Link
            to="/progress"
            className="group rounded-xl border border-white/10 bg-[#111827] p-5 transition hover:border-indigo-500/40"
          >
            <Clock3 className="text-amber-400" size={22} />
            <h3 className="mt-4 font-semibold text-white">
              Review progress
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Understand your strengths and gaps.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-400">
              View analytics <ArrowRight size={15} className="transition group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>

      {/* Recent activity */}
      <section className="rounded-xl border border-white/10 bg-[#111827] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white">Recent activity</h2>
            <p className="mt-1 text-xs text-slate-500">
              Your latest question attempts
            </p>
          </div>

          <Link
            to="/questions"
            className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
          >
            Explore questions
          </Link>
        </div>

        <RecentActivity attempts={data.recent_attempts} />
      </section>
    </div>
  );
}
