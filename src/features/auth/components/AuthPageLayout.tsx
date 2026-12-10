
import type { ReactNode } from "react";
import { BrainCircuit } from "lucide-react";
import { Link } from "react-router";

interface AuthPageLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthPageLayout({
  title,
  description,
  children,
}: AuthPageLayoutProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090d18] px-4 py-10 text-slate-200">
      <div className="w-full max-w-md">
        <Link to="/login" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500">
            <BrainCircuit size={25} className="text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">
            DSA Arena
          </span>
        </Link>

        <section className="rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl sm:p-8">
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            {description}
          </p>

          <div className="mt-7">{children}</div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-600">
          Practice consistently. Improve every day.
        </p>
      </div>
    </main>
  );
}
