import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import {
  ArrowRight,
  BrainCircuit,
  Check,
  LoaderCircle,
} from "lucide-react";

import { useCollections } from "../../collections/hooks/useCollections";
import { useTopics } from "../../questions/hooks/useQuestions";

import { mocksApi } from "../api/mocks.api";

import type { MockCreateRequest } from "../types/mock.types";
import type { CollectionType } from "../../collections/types/collection.types";

import { getApiErrorMessage } from "../../../lib/utils/getApiErrorMessage";

const questionCounts = [5, 10, 15, 20, 25, 30, 50, 75, 100, 150];

const collectionLabels: Record<CollectionType, string> = {
  ALL: "All Questions",
  BLIND_75: "Blind 75",
  TOP_150: "Top 150",
};

export function MockSetupPage() {
  const navigate = useNavigate();

  const {
    data: collections,
    isLoading: collectionsLoading,
    isError: collectionsError,
  } = useCollections();

  const {
    data: topics,
    isLoading: topicsLoading,
    isError: topicsError,
  } = useTopics();

  const [collection, setCollection] =
    useState<CollectionType>("BLIND_75");

  const [questionCount, setQuestionCount] = useState(10);

  // null means all active topics are selected.
  const [selectedTopicIds, setSelectedTopicIds] =
    useState<number[] | null>(null);

  const activeTopics = (topics ?? []).filter(
    (topic) => topic.is_active,
  );

  const selectedIds =
    selectedTopicIds ??
    activeTopics.map((topic) => topic.id);

  const createMutation = useMutation({
    mutationFn: (payload: MockCreateRequest) =>
      mocksApi.create(payload),

    onSuccess: (session) => {
      navigate(`/mocks/${session.id}`);
    },
  });

  function toggleTopic(topicId: number) {
    const currentIds = selectedIds;

    const nextIds = currentIds.includes(topicId)
      ? currentIds.filter((id) => id !== topicId)
      : [...currentIds, topicId];

    setSelectedTopicIds(
      nextIds.length === activeTopics.length
        ? null
        : nextIds,
    );
  }

  function selectAllTopics() {
    setSelectedTopicIds(null);
  }

  function clearTopics() {
    setSelectedTopicIds([]);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selectedIds.length === 0) {
      return;
    }

    const payload: MockCreateRequest = {
      collection,
      question_count: questionCount,
      topic_ids:
        selectedIds.length === activeTopics.length
          ? null
          : selectedIds,
    };

    createMutation.mutate(payload);
  }

  if (collectionsLoading || topicsLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <LoaderCircle
          className="animate-spin text-indigo-400"
          size={32}
        />
      </div>
    );
  }

  if (collectionsError || topicsError || !collections || !topics) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="font-semibold text-white">
          Unable to load mock configuration
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Please refresh the page and try again.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section>
        <p className="text-sm text-indigo-400">
          Interview practice
        </p>

        <h1 className="mt-1 text-3xl font-bold text-white">
          Configure Mock Interview
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Customize your question set and start your practice session.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Collection */}
        <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
          <h2 className="text-lg font-semibold text-white">
            1. Choose your collection
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Select the question library for your mock interview.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {collections.map((item) => {
              const isSelected = collection === item.name;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setCollection(item.name)}
                  className={`rounded-xl border p-5 text-left transition ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-white/10 bg-[#090d18] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {collectionLabels[item.name]}
                    </span>

                    {isSelected && (
                      <Check
                        size={18}
                        className="text-indigo-400"
                      />
                    )}
                  </div>

                  <p className="mt-3 text-2xl font-bold text-white">
                    {item.total_questions}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Available questions
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Question count */}
        <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
          <h2 className="text-lg font-semibold text-white">
            2. Number of questions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Choose how many questions you want in this session.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {questionCounts.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setQuestionCount(count)}
                className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                  questionCount === count
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-300"
                    : "border-white/10 bg-[#090d18] text-slate-400 hover:border-white/20"
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </section>

        {/* Topics */}
        <section className="rounded-xl border border-white/10 bg-[#111827] p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-white">
                3. Select topics
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Choose the topics you want to practice.
              </p>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={selectAllTopics}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
              >
                Select all
              </button>

              <button
                type="button"
                onClick={clearTopics}
                className="text-xs font-medium text-slate-400 hover:text-white"
              >
                Clear all
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeTopics.map((topic) => {
              const checked = selectedIds.includes(topic.id);

              return (
                <label
                  key={topic.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition ${
                    checked
                      ? "border-indigo-500/40 bg-indigo-500/5"
                      : "border-white/10 bg-[#090d18]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleTopic(topic.id)}
                    className="h-4 w-4 accent-indigo-500"
                  />

                  <span className="text-sm text-slate-300">
                    {topic.name}
                  </span>
                </label>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            {selectedIds.length} of {activeTopics.length} topics selected.
          </p>

          {selectedIds.length === 0 && (
            <p className="mt-2 text-xs text-red-400">
              Select at least one topic to continue.
            </p>
          )}
        </section>

        {/* Error */}
        {createMutation.isError && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300"
          >
            {getApiErrorMessage(
              createMutation.error,
              "Unable to create mock session.",
            )}
          </div>
        )}

        {/* Start */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-white">
              Ready to begin?
            </p>

            <p className="mt-1 text-sm text-slate-400">
              {questionCount} questions · {collectionLabels[collection]} ·{" "}
              {selectedIds.length} topics
            </p>
          </div>

          <button
            type="submit"
            disabled={
              createMutation.isPending ||
              selectedIds.length === 0 ||
              activeTopics.length === 0
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createMutation.isPending ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Creating session...
              </>
            ) : (
              <>
                <BrainCircuit size={17} />
                Start Mock Interview
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}