import { createContext, useContext, useEffect, useMemo, useState } from "react";

interface AuthState {
  user: { email: string } | null;
  loading: boolean;
  subscribed: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refreshSubscription: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const cached = localStorage.getItem("pfpt_auth");
    if (cached) {
      const parsed = JSON.parse(cached) as { email: string; subscribed: boolean };
      setUser({ email: parsed.email });
      setSubscribed(!!parsed.subscribed);
    }
    setLoading(false);
  }, []);

  const signIn: AuthState["signIn"] = async (email, _password) => {
    setUser({ email });
    const cached = JSON.parse(localStorage.getItem("pfpt_auth") || "{}");
    localStorage.setItem("pfpt_auth", JSON.stringify({ ...cached, email }));
    return {};
  };

  const signUp: AuthState["signUp"] = async (email, _password) => {
    setUser({ email });
    localStorage.setItem("pfpt_auth", JSON.stringify({ email, subscribed: false }));
    return {};
  };

  const signOut = async () => {
    setUser(null);
    setSubscribed(false);
    localStorage.removeItem("pfpt_auth");
  };

  const refreshSubscription = async () => {
    const cached = localStorage.getItem("pfpt_auth");
    if (cached) setSubscribed(!!JSON.parse(cached).subscribed);
  };

  const value = useMemo<AuthState>(
    () => ({ user, loading, subscribed, signIn, signUp, signOut, refreshSubscription }),
    [user, loading, subscribed]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
