import type {
  Card,
  CardStatus,
  CollectionCard,
  CollectionEntry,
  CollectionProgress,
} from "../api/client";
import { DEMO_CARDS, DEMO_EMAIL, DEMO_INITIAL_COLLECTION } from "./seed";

const STORAGE_KEY = "card-tracker:demo-state:v1";

interface DemoState {
  email: string;
  signedIn: boolean;
  collection: Record<string, CardStatus>;
}

function defaultState(): DemoState {
  return {
    email: DEMO_EMAIL,
    signedIn: true,
    collection: Object.fromEntries(DEMO_INITIAL_COLLECTION.map((e) => [e.card_id, e.status])),
  };
}

function loadState(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    if (
      typeof parsed.email !== "string" ||
      typeof parsed.signedIn !== "boolean" ||
      typeof parsed.collection !== "object" ||
      parsed.collection === null
    ) {
      return defaultState();
    }
    return {
      email: parsed.email,
      signedIn: parsed.signedIn,
      collection: { ...parsed.collection },
    };
  } catch {
    return defaultState();
  }
}

function saveState(state: DemoState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing errors in demo mode.
  }
}

let state: DemoState | null = null;

function currentState(): DemoState {
  state ??= loadState();
  return state;
}

export function resetDemoState(): void {
  state = defaultState();
  saveState(state);
}

export interface DemoSessionResponse {
  access_token: string;
  email: string;
  token_type: string;
}

function makeSession(email: string): DemoSessionResponse {
  return {
    access_token: "demo-access-token",
    email,
    token_type: "bearer",
  };
}

export async function demoRefreshSession(): Promise<DemoSessionResponse> {
  const s = currentState();
  if (!s.signedIn) throw new Error("Demo session signed out");
  return makeSession(s.email);
}

export const demoApi = {
  listCards: async (
    language: string,
    offset: number,
    limit: number,
    q: string,
  ): Promise<Card[]> => {
    const needle = q.trim().toLowerCase();
    return DEMO_CARDS.filter((card) => {
      if (language && card.language !== language) return false;
      if (needle && !card.name.toLowerCase().includes(needle)) return false;
      return true;
    }).slice(offset, offset + limit);
  },

  listCollection: async (): Promise<CollectionEntry[]> => {
    const s = currentState();
    return Object.entries(s.collection).map(([card_id, status]) => ({ card_id, status }));
  },

  listCollectionCards: async (status: CardStatus): Promise<CollectionCard[]> => {
    const s = currentState();
    return DEMO_CARDS.filter((card) => s.collection[card.id] === status).map((card) => ({
      ...card,
      status,
    }));
  },

  listCollectionProgress: async (): Promise<CollectionProgress[]> => {
    const s = currentState();
    const groups = new Map<string, CollectionProgress>();
    for (const card of DEMO_CARDS) {
      const key = `${card.language}:${card.set_id}`;
      const existing = groups.get(key) ?? {
        language: card.language,
        set_id: card.set_id,
        total: 0,
        have: 0,
        want: 0,
      };
      existing.total += 1;
      const status = s.collection[card.id];
      if (status === "have") existing.have += 1;
      else if (status === "want") existing.want += 1;
      groups.set(key, existing);
    }
    return [...groups.values()].sort(
      (a, b) => a.language.localeCompare(b.language) || a.set_id.localeCompare(b.set_id),
    );
  },

  setStatus: async (cardId: string, status: CardStatus | null): Promise<undefined> => {
    const s = currentState();
    if (status === null) delete s.collection[cardId];
    else s.collection[cardId] = status;
    saveState(s);
    return undefined;
  },

  auth: async (_mode: "login" | "register", email: string): Promise<DemoSessionResponse> => {
    const normalized = email.trim().toLowerCase() || DEMO_EMAIL;
    const s = currentState();
    s.email = normalized;
    s.signedIn = true;
    saveState(s);
    return makeSession(normalized);
  },

  logout: async (): Promise<void> => {
    const s = currentState();
    s.signedIn = false;
    saveState(s);
  },
};
