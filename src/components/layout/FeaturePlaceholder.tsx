
interface FeaturePlaceholderProps {
  title: string;
  description: string;
}

export function FeaturePlaceholder({
  title,
  description,
}: FeaturePlaceholderProps) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#111827] p-8">
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
      <p className="mt-8 text-sm text-slate-500">
        This feature will be implemented and connected to the backend
        in its development phase.
      </p>
    </section>
  );
}
