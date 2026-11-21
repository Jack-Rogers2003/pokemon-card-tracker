import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { api, session } from "../api/client";

interface AuthState {
  email: string | null;
  isAuthenticated: boolean;
  authenticate: (mode: "login" | "register", email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState<string | null>(() =>
    session.token() ? session.email() : null,
  );

  const authenticate = useCallback<AuthState["authenticate"]>(async (mode, address, password) => {
    const { access_token } = await api.auth(mode, address, password);
    session.save(access_token, address);
    setEmail(address);
  }, []);

  const logout = useCallback(() => {
    session.clear();
    setEmail(null);
    queryClient.removeQueries({ queryKey: ["collection"] });
  }, [queryClient]);

  const value = useMemo(
    () => ({ email, isAuthenticated: email !== null, authenticate, logout }),
    [email, authenticate, logout],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
