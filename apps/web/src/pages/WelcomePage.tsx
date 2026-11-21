import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { buttonClass } from "../components/Button";
import { BoltIcon, CameraIcon, GlobeIcon, ListIcon } from "../components/Icons";

function HeroCard({ className, from, to }: { className: string; from: string; to: string }) {
  return (
    <div
      className={`absolute aspect-[5/7] w-44 rounded-2xl bg-gradient-to-br p-2 shadow-2xl ring-1 ring-white/30 sm:w-52 ${from} ${to} ${className}`}
    >
      <div className="size-full rounded-xl bg-white/15 p-3 backdrop-blur-sm">
        <div className="h-3 w-1/2 rounded-full bg-white/60" />
        <div className="mt-3 aspect-square rounded-lg bg-white/25" />
        <div className="mt-3 space-y-2">
          <div className="h-2 rounded-full bg-white/40" />
          <div className="h-2 w-4/5 rounded-full bg-white/40" />
          <div className="h-2 w-3/5 rounded-full bg-white/40" />
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      <div className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-slate-600">{children}</p>
    </div>
  );
}

const STEPS = [
  ["Create a free account", "Sign up with just an email and password. No credit card, no clutter."],
  ["Browse every card", "Search by name in any language and open a card for a full-size look."],
  ["Mark what you own", "Tap Have or Want. Your collection and wishlist stay in sync everywhere."],
] as const;

export function WelcomePage() {
  const { isAuthenticated } = useAuth();
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
        <div className="pointer-events-none absolute -top-32 -left-24 size-96 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 size-96 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-indigo-100 ring-1 ring-white/15">
              Free Pokémon card collection tracker
            </p>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-6xl">
              Every card.
              <br />
              Every language.
              <br />
              <span className="bg-gradient-to-r from-amber-300 to-rose-300 bg-clip-text text-transparent">
                One collection.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-300">
              Keep track of the cards you own and the ones you are hunting for, across every set and
              language, with a collection that stays fast even with thousands of cards.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {isAuthenticated ? (
                <Link to="/collection" className={buttonClass("light", "lg")}>
                  Open my collection
                </Link>
              ) : (
                <Link to="/register" className={buttonClass("light", "lg")}>
                  Get started, it&apos;s free
                </Link>
              )}
              <Link to="/browse" className={buttonClass("outline-light", "lg")}>
                Browse cards
              </Link>
            </div>
          </div>
          <div className="relative mx-auto hidden h-96 w-full max-w-md lg:block" aria-hidden="true">
            <HeroCard
              className="top-8 left-2 -rotate-12 animate-float [--tw-rot:-12deg]"
              from="from-sky-400"
              to="to-indigo-600"
            />
            <HeroCard
              className="top-0 left-28 z-10 rotate-3 animate-float [--tw-rot:3deg] [animation-delay:-2s]"
              from="from-amber-300"
              to="to-rose-500"
            />
            <HeroCard
              className="top-14 left-52 rotate-12 animate-float [--tw-rot:12deg] [animation-delay:-4s]"
              from="from-emerald-300"
              to="to-teal-600"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Built for collectors</h2>
          <p className="mt-4 text-lg text-slate-600">
            Everything you need to know what you have, and what to chase next.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Feature icon={<GlobeIcon />} title="Multi-language">
            Browse cards in English, Japanese, French, German and more, all in one place.
          </Feature>
          <Feature icon={<ListIcon />} title="Have and want lists">
            One tap to mark a card as owned or wishlisted, with instant feedback.
          </Feature>
          <Feature icon={<BoltIcon />} title="Fast at any size">
            Smooth scrolling through tens of thousands of cards, with search that keeps up.
          </Feature>
          <Feature icon={<CameraIcon />} title="Card scanner">
            Point your camera at a card and add it automatically. Coming soon.
          </Feature>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            How it works
          </h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, body], i) => (
              <li key={title} className="relative">
                <span className="grid size-10 place-items-center rounded-full bg-indigo-600 text-lg font-semibold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-slate-600">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-indigo-800 px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to start your collection?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-indigo-100">
            It takes less than a minute to sign up.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={isAuthenticated ? "/collection" : "/register"}
              className={buttonClass("light", "lg")}
            >
              {isAuthenticated ? "Go to my collection" : "Create free account"}
            </Link>
            {!isAuthenticated && (
              <Link to="/login" className={buttonClass("outline-light", "lg")}>
                I already have an account
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
