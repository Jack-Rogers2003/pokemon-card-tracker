import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Card, CardStatus } from "../../api/client";
import { CardTile } from "./CardTile";

const MIN_TILE_WIDTH = 176;
const TILE_CHROME = 84; // padding + caption + buttons below the image

interface Props {
  cards: Card[];
  statuses: Record<string, CardStatus>;
  onStatusChange: (cardId: string, status: CardStatus | null) => void;
  onOpen: (card: Card) => void;
  onEndReached?: () => void;
}

export function CardGrid({ cards, statuses, onStatusChange, onOpen, onEndReached }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [offset, setOffset] = useState(0);

  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The list can move down the page as content above it changes, so re-measure every render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const top = (listRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
    setOffset((prev) => (Math.abs(prev - top) < 1 ? prev : top));
  });

  const columns = Math.max(2, Math.floor(width / MIN_TILE_WIDTH));
  const cellWidth = width / columns;
  const rowHeight = Math.round((cellWidth - 16) * 1.4) + TILE_CHROME;
  const rowCount = Math.ceil(cards.length / columns);

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => rowHeight,
    overscan: 4,
    scrollMargin: offset,
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure rows when their height changes
  useEffect(() => {
    virtualizer.measure();
  }, [rowHeight, virtualizer]);

  const rows = virtualizer.getVirtualItems();
  const lastIndex = rows.at(-1)?.index ?? 0;
  useEffect(() => {
    if (rowCount > 0 && lastIndex >= rowCount - 3) onEndReached?.();
  }, [lastIndex, rowCount, onEndReached]);

  return (
    <div ref={listRef} className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
      {rows.map((row) => (
        <div
          key={row.key}
          className="absolute top-0 left-0 grid w-full"
          style={{
            height: rowHeight,
            transform: `translateY(${row.start - offset}px)`,
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          }}
        >
          {cards.slice(row.index * columns, (row.index + 1) * columns).map((card) => (
            <CardTile
              key={card.id}
              card={card}
              status={statuses[card.id]}
              onStatusChange={(s) => onStatusChange(card.id, s)}
              onOpen={() => onOpen(card)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

const SKELETON_IDS = Array.from({ length: 12 }, (_, i) => `skeleton-${i}`);

export function CardGridSkeleton() {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
      aria-hidden="true"
    >
      {SKELETON_IDS.map((id) => (
        <div key={id} className="p-2">
          <div className="aspect-[5/7] animate-pulse rounded-xl bg-slate-200" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-8 animate-pulse rounded-lg bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
