"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import type { AuthState } from "./auth-actions";

export function AuthForm({
  mode,
  action,
}: {
  mode: "login" | "signup";
  action: (s: AuthState, fd: FormData) => Promise<AuthState>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [show, setShow] = useState(false);
  const isLogin = mode === "login";
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-4">
      <h1 className="mb-1 text-2xl font-bold">{isLogin ? "Welcome back" : "Create your account"}</h1>
      <p className="mb-6 text-sm" style={{ color: "var(--muted)" }}>
        {isLogin ? "Log in to see your to-do lists." : "Sign up to start making lists."}
      </p>
      <form action={formAction} className="card flex flex-col gap-4 p-5" noValidate>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input className="input" name="email" type="email" autoComplete="email" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <div className="relative">
            <input
              className="input pr-12"
              name="password"
              type={show ? "text" : "password"}
              autoComplete={isLogin ? "current-password" : "new-password"}
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? "Hide password" : "Show password"}
              aria-pressed={show}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center"
              style={{ color: "var(--muted)" }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
                {show && <path d="M3 3l18 18" />}
              </svg>
            </button>
          </div>
        </label>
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
