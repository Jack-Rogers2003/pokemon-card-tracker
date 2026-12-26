import { useQueryClient } from "@tanstack/react-query";
import { Link, NavLink, Outlet } from "react-router-dom";
import { IS_DEMO } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { resetDemoState } from "../demo/client";
import { buttonClass } from "./Button";
import { Logo } from "./Logo";

const REPO_URL = "https://github.com/Jack-Rogers2003/pokemon-card-tracker";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition ${
    isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

export function Layout() {
  const { isAuthenticated, email, logout } = useAuth();
  const queryClient = useQueryClient();

  const handleResetDemo = () => {
    resetDemoState();
    void queryClient.invalidateQueries({ queryKey: ["collection"] });
    if (!isAuthenticated) window.location.reload();
  };

  return (
    <div className="flex min-h-screen flex-col">
      {IS_DEMO && (
        <div className="bg-indigo-950 px-4 py-2 text-center text-xs text-indigo-100 sm:text-sm">
          <span>
            Interactive demo using original placeholder card art stored locally in your browser.
          </span>{" "}
          <button
            type="button"
            onClick={handleResetDemo}
            className="font-semibold text-white underline hover:text-amber-300"
          >
            Reset demo
          </button>
          <span aria-hidden="true" className="mx-2 text-indigo-400">
            ·
          </span>
          <a href={REPO_URL} className="font-semibold text-white underline hover:text-amber-300">
            View source
          </a>
        </div>
      )}
      {IS_DEMO && (
        <div className="bg-indigo-950 px-4 py-2 text-center text-xs text-indigo-100 sm:text-sm">
          <span>
            Interactive demo using original placeholder card art stored locally in your browser.
          </span>{" "}
          <button
            type="button"
            onClick={handleResetDemo}
            className="font-semibold text-white underline hover:text-amber-300"
          >
            Reset demo
          </button>
          <span aria-hidden="true" className="mx-2 text-indigo-400">
            ·
          </span>
          <a href={REPO_URL} className="font-semibold text-white underline hover:text-amber-300">
            View source
          </a>
        </div>
      )}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/" aria-label="Card Tracker home">
              <Logo />
            </Link>
            <nav className="flex items-center gap-1" aria-label="Main">
              <NavLink to="/browse" className={navClass}>
                Browse
              </NavLink>
              {isAuthenticated && (
                <NavLink to="/collection" className={navClass}>
                  My collection
                </NavLink>
              )}
            </nav>
          </div>
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="hidden max-w-48 truncate text-sm text-slate-500 md:block">
                {email}
              </span>
              <button type="button" onClick={logout} className={buttonClass("secondary")}>
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className={buttonClass("ghost")}>
                Log in
              </Link>
              <Link to="/register" className={`${buttonClass("primary")} hidden sm:inline-flex`}>
                Sign up free
              </Link>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        {IS_DEMO ? (
          "Demo mode uses original generated sample cards and SVG artwork. "
        ) : (
          <>
            Card data and images from{" "}
            <a className="underline hover:text-slate-800" href="https://tcgdex.dev">
              TCGdex
            </a>
            .{" "}
          </>
        )}
        Not affiliated with Nintendo, Creatures or The Pokémon Company.
      </footer>
    </div>
  );
}
