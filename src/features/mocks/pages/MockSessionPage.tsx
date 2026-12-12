
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  LoaderCircle,
  Save,
  Send,
} from "lucide-react";

import { useMockSession } from "../hooks/useMocks";
import { mocksApi } from "../api/mocks.api";

import type {
  MockAttemptStatus,
  MockSessionQuestion,
} from "../types/mock.types";

import { getApiErrorMessage } from "../../../lib/utils/getApiErrorMessage";

const statusOptions: {
  value: MockAttemptStatus;
  label: string;
}[] = [
  { value: "SOLVED", label: "Solved" },
  { value: "PARTIALLY_SOLVED", label: "Partially solved" },
  { value: "NOT_SOLVED", label: "Not solved" },
  { value: "SKIPPED", label: "Skipped" },
];

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
}

function QuestionNavigation({
  questions,
  currentIndex,
  submittedIds,
  onSelect,
}: {
  questions: MockSessionQuestion[];
  currentIndex: number;
  submittedIds: Set<number>;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
      <h2 className="font-semibold text-white">Questions</h2>

      <p className="mt-1 text-xs text-slate-500">
        Select a question to navigate.
      </p>

      <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-6">
        {questions.map((item, index) => {
          const isCurrent = index === currentIndex;
          const isSubmitted = submittedIds.has(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Go to question ${index + 1}`}
              aria-current={isCurrent ? "step" : undefined}
              className={`relative flex h-10 items-center justify-center rounded-lg border text-sm font-semibold transition ${
                isCurrent
                  ? "border-indigo-400 bg-indigo-500 text-white"
                  : isSubmitted
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-white/10 bg-[#090d18] text-slate-400 hover:border-white/30"
              }`}
            >
              {index + 1}

              {isSubmitted && (
                <CheckCircle2
                  size={11}
                  className="absolute -right-1 -top-1"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-2 text-xs text-slate-500">
        <p>
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-indigo-400" />
          Current question
        </p>

        <p>
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
          Submitted
        </p>

        <p>
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-slate-500" />
          Not submitted
        </p>
      </div>
    </div>
  );
}

export function MockSessionPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const id = Number(sessionId);
  const validId = Number.isInteger(id) && id > 0;

  const {
    data: session,
    isLoading,
    isError,
    error,
    refetch,
  } = useMockSession(id, validId);

  const [currentIndex, setCurrentIndex] = useState(0);

  const [answerStatus, setAnswerStatus] =
    useState<MockAttemptStatus | "">("");

  const [notes, setNotes] = useState("");

  const [timerState, setTimerState] = useState<{
    questionId: number;
    seconds: number;
  } | null>(null);

  const [submittedIds, setSubmittedIds] = useState<Set<number>>(
    () => new Set(),
  );

  const questionStartRef = useRef<number | null>(null);

  const questions = session
    ? [...session.session_questions].sort(
        (a, b) => a.position - b.position,
      )
    : [];

  const currentQuestion = questions[currentIndex];
  const currentQuestionId = currentQuestion?.id;

  const elapsedSeconds =
    timerState !== null &&
    currentQuestionId !== undefined &&
    timerState.questionId === currentQuestionId
        ? timerState.seconds
        : 0;

  useEffect(() => {
    if (session?.status === "COMPLETED") {
      navigate(`/mocks/${id}/result`, { replace: true });
    }
  }, [session?.status, id, navigate]);

  useEffect(() => {
    if (currentQuestionId === undefined) {
        return;
    }

    const startedAt = Date.now();
    questionStartRef.current = startedAt;

    const interval = window.setInterval(() => {
        setTimerState({
        questionId: currentQuestionId,
        seconds: Math.floor((Date.now() - startedAt) / 1000),
        });
    }, 1000);

    return () => window.clearInterval(interval);
    }, [currentQuestionId]);

  const submitMutation = useMutation({
    mutationFn: ({
      sessionId: mockSessionId,
      sessionQuestionId,
      status,
      timeTaken,
      notes: answerNotes,
    }: {
      sessionId: number;
      sessionQuestionId: number;
      status: MockAttemptStatus;
      timeTaken: number;
      notes: string | null;
    }) =>
      mocksApi.submitAnswer(
        mockSessionId,
        sessionQuestionId,
        {
          status,
          time_taken_seconds: timeTaken,
          notes: answerNotes,
        },
      ),

    onSuccess: (_, variables) => {
      setSubmittedIds((current) => {
        const next = new Set(current);
        next.add(variables.sessionQuestionId);
        return next;
      });
    },
  });

  const completeMutation = useMutation({
    mutationFn: () => mocksApi.complete(id),

    onSuccess: () => {
      navigate(`/mocks/${id}/result`);
    },
  });

  function navigateToQuestion(index: number) {
    if (index < 0 || index >= questions.length) {
      return;
    }

    setCurrentIndex(index);
    setAnswerStatus("");
    setNotes("");
  }

  function submitCurrentAnswer() {
    if (!currentQuestion || !answerStatus) {
      return;
    }

    const startedAt = questionStartRef.current ?? Date.now();

    const timeTaken = Math.floor(
      (Date.now() - startedAt) / 1000,
    );

    submitMutation.mutate({
      sessionId: id,
      sessionQuestionId: currentQuestion.id,
      status: answerStatus,
      timeTaken,
      notes: notes.trim() || null,
    });
  }

  const allQuestionsSubmitted =
    questions.length > 0 &&
    submittedIds.size === questions.length;

  if (!validId) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        Invalid mock session ID.
        <Link
          to="/mocks"
          className="ml-2 text-indigo-400"
        >
          Start another session
        </Link>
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

  if (isError || !session) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="font-semibold text-white">
          Unable to load mock session
        </h2>

        <p className="mt-2 text-sm text-red-300">
          {getApiErrorMessage(error, "Please try again.")}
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

  if (session.status === "ABANDONED") {
    return (
      <div className="rounded-xl border border-white/10 bg-[#111827] p-8 text-center">
        <h2 className="text-xl font-semibold text-white">
          This session was abandoned
        </h2>

        <Link
          to="/mocks"
          className="mt-5 inline-flex rounded-lg bg-indigo-500 px-5 py-3 text-sm font-semibold text-white"
        >
          Start a new mock
        </Link>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#111827] p-8 text-center">
        <h2 className="font-semibold text-white">
          No questions are available in this session.
        </h2>
      </div>
    );
  }

  const question = currentQuestion.question;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/mocks"
            className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft size={14} />
            Mock configuration
          </Link>

          <h1 className="mt-3 text-2xl font-bold text-white">
            Mock Interview #{session.id}
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            {session.collection.replace("_", " ")} ·{" "}
            {questions.length} questions
          </p>
        </div>

        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-5 py-3">
          <p className="text-xs text-slate-500">
            Current question time
          </p>

          <p className="mt-1 font-mono text-2xl font-bold text-indigo-300">
            {formatTime(elapsedSeconds)}
          </p>
        </div>
      </section>

      {/* Overall progress */}
      <section className="rounded-xl border border-white/10 bg-[#111827] p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">
            Session progress
          </span>

          <span className="font-semibold text-white">
            {submittedIds.size} / {questions.length} submitted
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all"
            style={{
              width: `${
                (submittedIds.size / questions.length) * 100
              }%`,
            }}
          />
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Current question */}
        <section className="space-y-5">
          <article className="rounded-xl border border-white/10 bg-[#111827] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Question {currentIndex + 1} of {questions.length}
              </span>

              <span
                className={`rounded-md px-3 py-1 text-xs font-semibold ${
                  question.difficulty === "EASY"
                    ? "bg-emerald-500/10 text-emerald-400"
                    : question.difficulty === "MEDIUM"
                      ? "bg-amber-500/10 text-amber-400"
                      : "bg-red-500/10 text-red-400"
                }`}
              >
                {question.difficulty}
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-bold text-white">
              {question.title}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {question.topic.name}
              {question.id ? ` · Question ID ${question.id}` : ""}
            </p>

            <div className="mt-7 border-t border-white/5 pt-6">
              <h3 className="font-semibold text-white">
                Problem description
              </h3>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-300">
                {question.description}
              </p>
            </div>

            {question.problem_url && (
              <a
                href={question.problem_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-lg border border-indigo-500/30 px-4 py-3 text-sm font-medium text-indigo-300 transition hover:bg-indigo-500/10"
              >
                Open problem on LeetCode
                <ExternalLink size={15} />
              </a>
            )}
          </article>

          {/* Answer submission */}
          <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
            <h3 className="font-semibold text-white">
              Record your outcome
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Submit the result of your attempt before moving on.
            </p>

            {submittedIds.has(currentQuestion.id) ? (
              <div className="mt-5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
                  <CheckCircle2 size={17} />
                  Answer submitted successfully
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  This question has been recorded in your mock session.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-5">
                  <label
                    htmlFor="answer-status"
                    className="mb-2 block text-xs font-medium text-slate-400"
                  >
                    Your outcome
                  </label>

                  <select
                    id="answer-status"
                    value={answerStatus}
                    onChange={(event) =>
                      setAnswerStatus(
                        event.target.value as MockAttemptStatus | "",
                      )
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                  >
                    <option value="">Select your outcome</option>

                    {statusOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="answer-notes"
                    className="mb-2 block text-xs font-medium text-slate-400"
                  >
                    Notes (optional)
                  </label>

                  <textarea
                    id="answer-notes"
                    rows={4}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Record your approach, mistakes, or things to revise..."
                    className="w-full resize-y rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500"
                  />
                </div>

                {submitMutation.isError && (
                  <p
                    role="alert"
                    className="mt-4 text-sm text-red-400"
                  >
                    {getApiErrorMessage(
                      submitMutation.error,
                      "Unable to submit your answer.",
                    )}
                  </p>
                )}

                <button
                  type="button"
                  onClick={submitCurrentAnswer}
                  disabled={
                    !answerStatus || submitMutation.isPending
                  }
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitMutation.isPending ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Submit outcome
                    </>
                  )}
                </button>
              </>
            )}
          </section>

          {/* Question navigation */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => navigateToQuestion(currentIndex - 1)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-30"
            >
              <ArrowLeft size={16} />
              Previous
            </button>

            <button
              type="button"
              disabled={currentIndex === questions.length - 1}
              onClick={() => navigateToQuestion(currentIndex + 1)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-30"
            >
              Next
              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        {/* Sidebar */}
        <aside className="space-y-5">
          <QuestionNavigation
            questions={questions}
            currentIndex={currentIndex}
            submittedIds={submittedIds}
            onSelect={navigateToQuestion}
          />

          <section className="rounded-xl border border-white/10 bg-[#111827] p-5">
            <h3 className="font-semibold text-white">
              Complete interview
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Submit an outcome for every question. Use SKIPPED for
              questions you did not attempt.
            </p>

            {completeMutation.isError && (
              <p
                role="alert"
                className="mt-3 text-xs text-red-400"
              >
                {getApiErrorMessage(
                  completeMutation.error,
                  "Unable to complete the session.",
                )}
              </p>
            )}

            <button
              type="button"
              disabled={
                !allQuestionsSubmitted ||
                completeMutation.isPending
              }
              onClick={() => completeMutation.mutate()}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {completeMutation.isPending ? (
                <>
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                  Completing...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Complete interview
                </>
              )}
            </button>

            {!allQuestionsSubmitted && (
              <p className="mt-3 text-center text-xs text-slate-500">
                {questions.length - submittedIds.size} questions
                remaining
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
