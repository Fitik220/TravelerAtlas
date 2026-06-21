"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { login, user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(user.role === "admin" ? "/admin" : "/");
    }
  }, [loading, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const user = await login(email, password);
      router.push(user.role === "admin" ? "/admin" : "/");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFFBF5] px-5 py-10 text-[#2D2D2D]">
      <section className="w-full max-w-md rounded-4xl border border-[#DDD] bg-white/90 p-8 shadow-2xl shadow-[#FF6B6B]/15">
        <div className="text-center">
          <p className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF6B6B] font-semibold text-white">TA</p>
          <h1 className="mt-5 text-4xl font-semibold">Welcome back</h1>
          <p className="mt-3 text-sm text-[#666]">Sign in to your Traveler Atlas account</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
          <label className="grid gap-2 text-sm font-semibold">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 outline-none focus:border-[#FF6B6B]"
            />
          </label>

          <label className="grid gap-2 text-sm font-semibold">
            Password
            <span className="flex rounded-3xl border border-[#DDD] bg-white focus-within:border-[#FF6B6B]">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-w-0 flex-1 rounded-3xl px-4 py-4 outline-none"
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="px-4 text-[#666]" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </span>
          </label>

          {errorMessage ? <p className="rounded-3xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-500">{errorMessage}</p> : null}

          <button type="submit" disabled={isLoading} className="flex w-full items-center justify-center gap-2 rounded-3xl bg-[#FF6B6B] px-6 py-4 font-semibold text-white disabled:opacity-70">
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <Link href="/auth/register" className="mt-6 block text-center text-sm font-semibold text-[#FF6B6B]">
          No account? Create one →
        </Link>
      </section>
    </main>
  );
}
