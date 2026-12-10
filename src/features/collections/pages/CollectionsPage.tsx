
import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  Code2,
  LibraryBig,
  RefreshCw,
} from "lucide-react";

import { useCollections } from "../hooks/useCollections";

const collectionInfo = {
  ALL: {
    title: "All Questions",
    subtitle: "Complete coding question library",
    icon: LibraryBig,
    color: "text-indigo-400",
  },
  BLIND_75: {
    title: "Blind 75",
    subtitle: "75 essential interview questions",
    icon: BookOpen,
    color: "text-emerald-400",
  },
  TOP_150: {
    title: "Top 150",
    subtitle: "Extended interview preparation list",
    icon: Code2,
    color: "text-amber-400",
  },
};

export function CollectionsPage() {
  const { data, isLoading, isError, refetch } = useCollections();

  if (isLoading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-56 animate-pulse rounded-xl bg-[#111827]"
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="font-semibold text-white">
          Unable to load collections
        </h2>
        <button
          onClick={() => void refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm text-white"
        >
          <RefreshCw size={15} /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm text-indigo-400">Practice library</p>
        <h1 className="mt-1 text-3xl font-bold text-white">
          Collections
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Choose a curated question collection and start practicing.
        </p>
      </section>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {data.map((collection) => {
          const info = collectionInfo[collection.name];
          const Icon = info.icon;

          return (
            <article
              key={collection.name}
              className="flex flex-col rounded-xl border border-white/10 bg-[#111827] p-6 transition hover:border-indigo-500/40"
            >
              <div className="flex items-start justify-between">
                <div className={`rounded-xl bg-white/5 p-3 ${info.color}`}>
                  <Icon size={25} />
                </div>

                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
                  {collection.total_questions} questions
                </span>
              </div>

              <h2 className="mt-6 text-xl font-semibold text-white">
                {info.title}
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                {collection.description || info.subtitle}
              </p>

              <div className="mt-auto pt-7">
                <Link
                  to={`/questions?collection=${collection.name}`}
                  className="flex items-center justify-center gap-2 rounded-lg bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-400 transition hover:bg-indigo-500/20"
                >
                  Explore questions <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
