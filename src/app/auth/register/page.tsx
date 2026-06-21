"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

type RegisterErrors = Partial<Record<"firstName" | "lastName" | "email" | "password" | "confirmPassword" | "form", string>>;

function validateRegisterForm(firstName: string, lastName: string, email: string, password: string, confirmPassword: string) {
  const errors: RegisterErrors = {};

  if (!firstName.trim()) errors.firstName = "First name is required";
  if (!lastName.trim()) errors.lastName = "Last name is required";
  if (!email.trim()) errors.email = "Email is required";
  if (password.length < 8) errors.password = "Password must be at least 8 characters";
  if (confirmPassword !== password) errors.confirmPassword = "Passwords must match";

  return errors;
}

export default function RegisterPage() {
  const router = useRouter();
  const { register, user, loading } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(user.role === "admin" ? "/admin" : "/");
    }
  }, [loading, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateRegisterForm(firstName, lastName, email, password, confirmPassword);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsLoading(true);

    try {
      await register({
        firstName,
        lastName,
        email,
        password,
      });
      setIsSuccess(true);
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : "Unable to create account." });
    } finally {
      setIsLoading(false);
    }
  }

  if (isSuccess) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFBF5] px-5 py-10 text-[#2D2D2D]">
        <section className="w-full max-w-md rounded-4xl border border-[#DDD] bg-white/90 p-8 text-center shadow-2xl shadow-[#20C997]/15">
          <p className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#20C997] text-white">
            <Check className="h-8 w-8" />
          </p>
          <h1 className="mt-5 text-4xl font-semibold">Account created!</h1>
          <p className="mt-3 text-[#666]">Welcome, {firstName}. You can now sign in.</p>
          <Link href="/auth/login" className="mt-7 inline-flex w-full justify-center rounded-3xl bg-[#FF6B6B] px-6 py-4 font-semibold text-white">
            Go to sign in
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFFBF5] px-5 py-10 text-[#2D2D2D]">
      <section className="w-full max-w-md rounded-4xl border border-[#DDD] bg-white/90 p-8 shadow-2xl shadow-[#FF6B6B]/15">
        <div className="text-center">
          <p className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF6B6B] font-semibold text-white">TA</p>
          <h1 className="mt-5 text-4xl font-semibold">Create your account</h1>
          <p className="mt-3 text-sm text-[#666]">Join thousands of smart travelers</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
          <label className="grid gap-2 text-sm font-semibold">
            First name
            <input value={firstName} required onChange={(event) => setFirstName(event.target.value)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 outline-none focus:border-[#FF6B6B]" />
            {errors.firstName ? <span className="text-xs text-red-500">{errors.firstName}</span> : null}
          </label>

          <label className="grid gap-2 text-sm font-semibold">
            Last name
            <input value={lastName} required onChange={(event) => setLastName(event.target.value)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 outline-none focus:border-[#FF6B6B]" />
            {errors.lastName ? <span className="text-xs text-red-500">{errors.lastName}</span> : null}
          </label>

          <label className="grid gap-2 text-sm font-semibold">
            Email
            <input type="email" value={email} required onChange={(event) => setEmail(event.target.value)} className="rounded-3xl border border-[#DDD] bg-white px-4 py-4 outline-none focus:border-[#FF6B6B]" />
            {errors.email ? <span className="text-xs text-red-500">{errors.email}</span> : null}
          </label>

          <label className="grid gap-2 text-sm font-semibold">
            Password
            <span className="flex rounded-3xl border border-[#DDD] bg-white focus-within:border-[#FF6B6B]">
              <input type={showPassword ? "text" : "password"} value={password} required minLength={8} onChange={(event) => setPassword(event.target.value)} className="min-w-0 flex-1 rounded-3xl px-4 py-4 outline-none" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="px-4 text-[#666]" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </span>
            {errors.password ? <span className="text-xs text-red-500">{errors.password}</span> : null}
          </label>

          <label className="grid gap-2 text-sm font-semibold">
            Confirm password
            <span className="flex rounded-3xl border border-[#DDD] bg-white focus-within:border-[#FF6B6B]">
              <input type={showConfirmPassword ? "text" : "password"} value={confirmPassword} required onChange={(event) => setConfirmPassword(event.target.value)} className="min-w-0 flex-1 rounded-3xl px-4 py-4 outline-none" />
              <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} className="px-4 text-[#666]" aria-label={showConfirmPassword ? "Hide password" : "Show password"}>
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </span>
            {errors.confirmPassword ? <span className="text-xs text-red-500">{errors.confirmPassword}</span> : null}
          </label>

          {errors.form ? <p className="rounded-3xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-500">{errors.form}</p> : null}

          <button type="submit" disabled={isLoading} className="flex w-full items-center justify-center gap-2 rounded-3xl bg-[#FF6B6B] px-6 py-4 font-semibold text-white disabled:opacity-70">
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {isLoading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <Link href="/auth/login" className="mt-6 block text-center text-sm font-semibold text-[#FF6B6B]">
          Already have an account? Sign in →
        </Link>
      </section>
    </main>
  );
}
