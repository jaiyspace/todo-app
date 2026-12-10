"use client";
import Link from "next/link";
import { useActionState } from "react";
import { PasswordInput } from "./PasswordInput";
import type { AuthState } from "./auth-actions";

export function AuthForm({
  mode,
  action,
}: {
  mode: "login" | "signup";
  action: (s: AuthState, fd: FormData) => Promise<AuthState>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const isLogin = mode === "login";
  return (
    <main id="main" className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-4">
      <h1 className="mb-1 text-2xl font-bold">{isLogin ? "Welcome back" : "Create your account"}</h1>
      <p className="mb-6 text-sm" style={{ color: "var(--muted)" }}>
        {isLogin ? "Log in to see your to-do lists." : "Sign up to start making lists."}
      </p>
      <form action={formAction} className="card flex flex-col gap-4 p-5" noValidate>
        {!isLogin && (
          <label className="flex flex-col gap-1 text-sm font-medium">
            Your name
            <input className="input" name="name" type="text" autoComplete="name" maxLength={50} />
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input className="input" name="email" type="email" autoComplete="email" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <PasswordInput name="password" autoComplete={isLogin ? "current-password" : "new-password"} />
        </label>
        {isLogin && (
          <Link className="text-sm underline" href="/forgot-password">Forgot your password?</Link>
        )}
        {state?.error && (
          <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>
            {state.error}
          </p>
        )}
        <button className="btn" disabled={pending}>
          {pending ? "Please wait…" : isLogin ? "Log in" : "Sign up"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link className="font-semibold underline" href={isLogin ? "/signup" : "/login"}>
          {isLogin ? "Sign up" : "Log in"}
        </Link>
      </p>
    </main>
  );
}
