import { type Card, type CardStatus, IMAGE_BASE_URL } from "../../api/client";
import { CheckIcon, StarIcon } from "../../components/Icons";

interface Props {
  card: Card;
  status?: CardStatus;
  onStatusChange: (status: CardStatus | null) => void;
  onOpen?: () => void;
}

const BADGE: Record<CardStatus, string> = {
  have: "bg-emerald-500 text-white",
  want: "bg-amber-400 text-amber-950",
};
const ACTIVE: Record<CardStatus, string> = {
  have: "bg-emerald-600 text-white ring-emerald-600",
  want: "bg-amber-400 text-amber-950 ring-amber-400",
};

function StatusButton({
  option,
  current,
  onClick,
}: {
  option: CardStatus;
  current?: CardStatus;
  onClick: () => void;
}) {
  const active = current === option;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 ${
        active ? ACTIVE[option] : "bg-white text-slate-600 ring-slate-300 hover:bg-slate-50"
      }`}
    >
      {option === "have" ? <CheckIcon className="size-3.5" /> : <StarIcon className="size-3.5" />}
      {option === "have" ? "Have" : "Want"}
    </button>
  );
}

export function CardTile({ card, status, onStatusChange, onOpen }: Props) {
  const toggle = (option: CardStatus) => () => onStatusChange(status === option ? null : option);
  const imageUrl =
    card.image_hires_url?.replace(/\/high\.webp$/, "/low.webp") ??
    (card.image_path ? `${IMAGE_BASE_URL}/${card.image_path}` : null);
  return (
    <article className="flex h-full flex-col gap-2 p-2">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${card.name}`}
        className="relative block overflow-hidden rounded-xl bg-slate-200 shadow-sm ring-1 ring-slate-900/10 transition duration-200 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="aspect-[5/7]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center bg-gradient-to-br from-slate-200 to-slate-300 p-3 text-center text-sm font-medium text-slate-500">
              {card.name}
            </div>
          )}
        </div>
        {status && (
          <span
            className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[11px] font-semibold shadow ${BADGE[status]}`}
          >
            {status === "have" ? "Owned" : "Wanted"}
          </span>
        )}
      </button>
      <p className="h-5 truncate text-sm">
        <span className="text-slate-400">#{card.number}</span>{" "}
        <span className="font-medium text-slate-800">{card.name}</span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        <StatusButton option="have" current={status} onClick={toggle("have")} />
        <StatusButton option="want" current={status} onClick={toggle("want")} />
      </div>
    </article>
  );
}
