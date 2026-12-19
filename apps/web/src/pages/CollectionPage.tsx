import { useState } from "react";
import { Link } from "react-router-dom";
import type { Card, CardStatus } from "../api/client";
import { Button, buttonClass } from "../components/Button";
import { CardGrid, CardGridSkeleton } from "../features/cards/CardGrid";
import { CardModal } from "../features/cards/CardModal";
import {
  useCollection,
  useCollectionCards,
  useCollectionProgress,
} from "../features/cards/useCards";

const TABS: { id: CardStatus; label: string }[] = [
  { id: "have", label: "Owned" },
  { id: "want", label: "Wishlist" },
];
const EMPTY: Record<CardStatus, string> = {
  have: "You have not marked any cards as owned yet.",
  want: "Your wishlist is empty. Mark cards you are hunting for with Want.",
};

export function CollectionPage() {
  const [tab, setTab] = useState<CardStatus>("have");
  const [selected, setSelected] = useState<Card | null>(null);
  const { statuses, counts, setStatus } = useCollection();
  const { data, isLoading, isError, isFetching, refetch: refetchCards } = useCollectionCards(tab);
  const progress = useCollectionProgress();
  const setProgress = progress.data ?? [];
  const cards = data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
      <div className="pt-8 pb-6">
        <h1 className="text-3xl font-bold tracking-tight">My collection</h1>
        <div className="mt-6 inline-flex rounded-xl bg-slate-200/70 p-1" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === t.id
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label} <span className="ml-1 text-slate-400">{counts[t.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <section aria-labelledby="set-progress-heading" className="mb-8">
        <h2 id="set-progress-heading" className="mb-3 text-lg font-semibold">
          Set progress
        </h2>
        {progress.isLoading ? (
          <p className="text-sm text-slate-500">Loading set progress…</p>
        ) : progress.isError ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <p>Could not load set progress.</p>
            <Button
              variant="secondary"
              loading={progress.isFetching}
              onClick={() => void progress.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : setProgress.length === 0 ? (
          <p className="text-sm text-slate-500">No synced sets yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {setProgress.map((set) => {
              const percent = Math.round((set.have / set.total) * 100);
              return (
                <li
                  key={`${set.language}:${set.set_id}`}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-medium">
                      {set.set_id} <span className="text-xs text-slate-500">{set.language}</span>
                    </h3>
                    <span className="text-sm text-slate-600">
                      {set.have} / {set.total} owned
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${set.language} ${set.set_id} collection progress`}
                    aria-valuemin={0}
                    aria-valuemax={set.total}
                    aria-valuenow={set.have}
                    className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
                  >
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-[width]"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {set.want} wanted · {percent}% collected
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {isLoading ? (
        <CardGridSkeleton />
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-20 text-center text-slate-600"
        >
          <p>Could not load your collection.</p>
          <Button variant="secondary" loading={isFetching} onClick={() => void refetchCards()}>
            Try again
          </Button>
        </div>
      ) : cards.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 py-20 text-center">
          <p className="text-lg font-medium">{EMPTY[tab]}</p>
          <Link to="/browse" className={`${buttonClass("primary")} mt-6`}>
            Browse cards
          </Link>
        </div>
      ) : (
        <CardGrid
          cards={cards}
          statuses={statuses}
          onStatusChange={setStatus}
          onOpen={setSelected}
        />
      )}

      {selected && (
        <CardModal
          card={selected}
          status={statuses[selected.id]}
          onStatusChange={(s) => setStatus(selected.id, s)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
