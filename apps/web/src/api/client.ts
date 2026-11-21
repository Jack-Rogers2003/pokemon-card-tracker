export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
export const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL ?? `${API_URL}/images`;

export type CardStatus = "have" | "want";

export interface Card {
  id: string;
  language: string;
  set_id: string;
  name: string;
  number: string;
  image_path: string | null;
  image_hires_url: string | null;
}

export interface CollectionEntry {
  card_id: string;
  status: CardStatus;
}

export type CollectionCard = Card & { status: CardStatus };

const TOKEN_KEY = "card-tracker-token";
const EMAIL_KEY = "card-tracker-email";

export const session = {
  token: (): string | null => localStorage.getItem(TOKEN_KEY),
  email: (): string | null => localStorage.getItem(EMAIL_KEY),
  save: (token: string, email: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(EMAIL_KEY, email);
  },
  clear: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
  },
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = session.token();
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!res.ok) throw new ApiError(res.status, res.statusText);
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const api = {
  listCards: (language: string, offset: number, limit: number, q: string) =>
    request<Card[]>(
      `/cards?${new URLSearchParams({ language, offset: String(offset), limit: String(limit), q })}`,
    ),
  listCollection: () => request<CollectionEntry[]>("/collection"),
  listCollectionCards: (status: CardStatus) =>
    request<CollectionCard[]>(`/collection/cards?status=${status}`),
  setStatus: (cardId: string, status: CardStatus | null) =>
    request<undefined>(`/collection/${encodeURIComponent(cardId)}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
  auth: (mode: "login" | "register", email: string, password: string) =>
    request<{ access_token: string }>(`/auth/${mode}`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
};
