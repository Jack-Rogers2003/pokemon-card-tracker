import { useState } from "react";
import { Link } from "react-router-dom";
import type { Card, CardStatus } from "../api/client";
import { buttonClass } from "../components/Button";
import { CardGrid, CardGridSkeleton } from "../features/cards/CardGrid";
import { CardModal } from "../features/cards/CardModal";
import { useCollection, useCollectionCards } from "../features/cards/useCards";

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
  const { data, isLoading, isError } = useCollectionCards(tab);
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

      {isLoading ? (
        <CardGridSkeleton />
      ) : isError ? (
        <p role="alert" className="py-20 text-center text-slate-600">
          Could not load your collection.
        </p>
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
