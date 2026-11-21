export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-semibold tracking-tight">
      <span className="relative grid size-8 place-items-center">
        <span className="absolute size-6 -rotate-12 rounded-md bg-amber-400" />
        <span className="absolute size-6 rotate-6 rounded-md bg-indigo-500 ring-2 ring-white/80" />
      </span>
      <span className={light ? "text-white" : "text-slate-900"}>Card Tracker</span>
    </span>
  );
}
