"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearStoredUserId,
  getStoredUser,
  loginUser,
  registerUser,
  type PublicAuthUser,
  type RegisterUserInput,
} from "@/lib/auth/mockApiAuth";

type AuthContextValue = {
  user: PublicAuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<PublicAuthUser>;
  register: (input: RegisterUserInput) => Promise<PublicAuthUser>;
  signOut: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<PublicAuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    try {
      const nextUser = await getStoredUser();
      setUser(nextUser);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function hydrateUser() {
      try {
        const nextUser = await getStoredUser();
        if (isMounted) {
          setUser(nextUser);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void hydrateUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async login(email, password) {
        const nextUser = await loginUser(email, password);
        setUser(nextUser);
        return nextUser;
      },
      async register(input) {
        return registerUser(input);
      },
      signOut() {
        clearStoredUserId();
        setUser(null);
        router.push("/auth/login");
      },
      async refreshUser() {
        await loadCurrentUser();
      },
    }),
    [loadCurrentUser, loading, router, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
