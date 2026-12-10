
import { useSearchParams } from "react-router";
import {
  ExternalLink,
  Code2,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";

import { useQuestions, useTopics } from "../hooks/useQuestions";
import type {
  Difficulty,
} from "../api/questions.api";

import type {
  CollectionType,
} from "../../collections/types/collection.types";

const difficulties: Difficulty[] = ["EASY", "MEDIUM", "HARD"];

const validCollections: CollectionType[] = [
  "ALL",
  "BLIND_75",
  "TOP_150",
];

const difficultyStyles: Record<Difficulty, string> = {
  EASY: "bg-emerald-500/10 text-emerald-400",
  MEDIUM: "bg-amber-500/10 text-amber-400",
  HARD: "bg-red-500/10 text-red-400",
};

export function QuestionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCollection = searchParams.get("collection");
  const collection = validCollections.includes(
    rawCollection as CollectionType,
  )
    ? (rawCollection as CollectionType)
    : undefined;

  const rawTopic = searchParams.get("topic_id");
  const topicId =
    rawTopic && Number.isInteger(Number(rawTopic)) && Number(rawTopic) > 0
      ? Number(rawTopic)
      : undefined;

  const rawDifficulty = searchParams.get("difficulty");
  const difficulty = difficulties.includes(rawDifficulty as Difficulty)
    ? (rawDifficulty as Difficulty)
    : undefined;

  const filters = {
    offset: 0,
    limit: 100,
    ...(collection ? { collection } : {}),
    ...(topicId ? { topic_id: topicId } : {}),
    ...(difficulty ? { difficulty } : {}),
  };

  const {
    data: questions,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuestions(filters);

  const { data: topics } = useTopics();

  function updateFilter(
    key: string,
    value: string,
  ) {
    const next = new URLSearchParams(searchParams);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    setSearchParams(next);
  }

  function clearFilters() {
    setSearchParams({});
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm text-indigo-400">Question library</p>
        <h1 className="mt-1 text-3xl font-bold text-white">
          Question Explorer
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Find coding problems by collection, topic and difficulty.
        </p>
      </section>

      {/* Filters */}
      <section className="rounded-xl border border-white/10 bg-[#111827] p-5">
        <div className="mb-5 flex items-center gap-2">
          <SlidersHorizontal size={18} className="text-indigo-400" />
          <h2 className="font-semibold text-white">Filters</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="collection"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              Collection
            </label>
            <select
              id="collection"
              value={collection ?? ""}
              onChange={(event) =>
                updateFilter("collection", event.target.value)
              }
              className="w-full rounded-lg border border-white/10 bg-[#090d18] px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="">All questions</option>
              <option value="BLIND_75">Blind 75</option>
              <option value="TOP_150">Top 150</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="topic"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              Topic
            </label>
            <select
              id="topic"
              value={topicId ?? ""}
              onChange={(event) =>
                updateFilter("topic_id", event.target.value)
              }
              className="w-full rounded-lg border border-white/10 bg-[#090d18] px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="">All topics</option>
              {topics?.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="difficulty"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              Difficulty
            </label>
            <select
              id="difficulty"
              value={difficulty ?? ""}
              onChange={(event) =>
                updateFilter("difficulty", event.target.value)
              }
              className="w-full rounded-lg border border-white/10 bg-[#090d18] px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="">All difficulties</option>
              {difficulties.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0) + item.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={clearFilters}
          className="mt-4 text-xs font-medium text-indigo-400 hover:text-indigo-300"
        >
          Clear all filters
        </button>
      </section>

      {/* Results */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white">Available questions</h2>
            <p className="mt-1 text-xs text-slate-500">
              {questions?.length ?? 0} questions returned
            </p>
          </div>

          <button
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {isLoading && (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-40 animate-pulse rounded-xl bg-[#111827]"
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
            <p className="font-semibold text-white">
              Unable to load questions
            </p>
            <button
              onClick={() => void refetch()}
              className="mt-3 rounded-lg bg-indigo-500 px-4 py-2 text-sm text-white"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && questions?.length === 0 && (
          <div className="rounded-xl border border-white/10 bg-[#111827] px-5 py-16 text-center">
            <Code2 size={32} className="mx-auto text-slate-600" />
            <h3 className="mt-4 font-semibold text-white">
              No questions found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try changing or clearing your filters.
            </p>
          </div>
        )}

        {!isLoading && !isError && questions && questions.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {questions.map((question) => (
              <article
                key={question.id}
                className="rounded-xl border border-white/10 bg-[#111827] p-5 transition hover:border-indigo-500/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {question.leetcode_id
                        ? `LeetCode #${question.leetcode_id}`
                        : `Question #${question.id}`}
                    </p>

                    <h3 className="mt-2 font-semibold text-white">
                      {question.title}
                    </h3>
                  </div>

                  <span
                    className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium ${difficultyStyles[question.difficulty]}`}
                  >
                    {question.difficulty}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {question.description.length > 150
                    ? `${question.description.slice(0, 150)}...`
                    : question.description}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/5 pt-4">
                  <span className="rounded-md bg-white/5 px-2 py-1 text-xs text-slate-400">
                    {question.topic.name}
                  </span>

                  {question.problem_url ? (
                    <a
                      href={question.problem_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                    >
                      Open problem <ExternalLink size={13} />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-600">
                      No external link
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
