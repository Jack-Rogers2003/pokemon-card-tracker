import { useEffect, useRef } from "react";
import { type Card, type CardStatus, IMAGE_BASE_URL } from "../../api/client";
import { CheckIcon, CloseIcon, StarIcon } from "../../components/Icons";

interface Props {
  card: Card;
  status?: CardStatus;
  onStatusChange: (status: CardStatus | null) => void;
  onClose: () => void;
}

export function CardModal({ card, status, onStatusChange, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const src =
    card.image_hires_url ?? (card.image_path ? `${IMAGE_BASE_URL}/${card.image_path}` : null);
  const toggle = (option: CardStatus) => () => onStatusChange(status === option ? null : option);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click is a convenience; Esc closes a modal dialog natively
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
      className="m-auto w-[min(92vw,52rem)] overflow-hidden rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm"
    >
      <div className="grid gap-0 md:grid-cols-[minmax(0,22rem)_1fr]">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 p-6">
          {src ? (
            <img src={src} alt={card.name} className="mx-auto max-h-[70vh] rounded-xl shadow-2xl" />
          ) : (
            <div className="grid aspect-[5/7] place-items-center rounded-xl bg-slate-800 text-slate-400">
              No image
            </div>
          )}
        </div>
        <div className="flex flex-col p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">{card.name}</h2>
              <p className="mt-1 text-sm text-slate-500">
                #{card.number} · {card.set_id} · {card.language.toUpperCase()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
            <button
              type="button"
              aria-pressed={status === "have"}
              onClick={toggle("have")}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg font-medium ring-1 transition ${
                status === "have"
                  ? "bg-emerald-600 text-white ring-emerald-600"
                  : "bg-white ring-slate-300 hover:bg-slate-50"
              }`}
            >
              <CheckIcon /> {status === "have" ? "In collection" : "I have this"}
            </button>
            <button
              type="button"
              aria-pressed={status === "want"}
              onClick={toggle("want")}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg font-medium ring-1 transition ${
                status === "want"
                  ? "bg-amber-400 text-amber-950 ring-amber-400"
                  : "bg-white ring-slate-300 hover:bg-slate-50"
              }`}
            >
              <StarIcon /> {status === "want" ? "On wishlist" : "I want this"}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
