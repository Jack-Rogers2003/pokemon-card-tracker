import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api, refreshSession, session } from "../api/client";

interface AuthState {
  email: string | null;
  isReady: boolean;
  isAuthenticated: boolean;
  authenticate: (mode: "login" | "register", email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    refreshSession()
      .then(({ email: restoredEmail }) => {
        if (active) setEmail(restoredEmail);
      })
      .catch(() => session.clear())
      .finally(() => {
        if (active) setIsReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const authenticate = useCallback<AuthState["authenticate"]>(async (mode, address, password) => {
    const result = await api.auth(mode, address, password);
    session.saveAccessToken(result.access_token);
    setEmail(result.email);
  }, []);

  const logout = useCallback(() => {
    void api.logout().catch(() => undefined);
    session.clear();
    setEmail(null);
    queryClient.removeQueries({ queryKey: ["collection"] });
  }, [queryClient]);

  const value = useMemo(
    () => ({ email, isReady, isAuthenticated: email !== null, authenticate, logout }),
    [email, isReady, authenticate, logout],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
