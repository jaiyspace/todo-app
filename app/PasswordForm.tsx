"use client";
import Link from "next/link";
import { useActionState } from "react";
import { PasswordInput } from "./PasswordInput";
import type { AuthState } from "./auth-actions";

export function PasswordForm({
  mode,
  action,
}: {
  mode: "request" | "update";
  action: (s: AuthState, fd: FormData) => Promise<AuthState>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const request = mode === "request";
  return (
    <main id="main" className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-4">
      <h1 className="mb-1 text-2xl font-bold">{request ? "Reset your password" : "Choose a new password"}</h1>
      <p className="mb-6 text-sm" style={{ color: "var(--muted)" }}>
        {request ? "Enter your email and we'll send you a reset link." : "Enter a new password for your account."}
      </p>
      <form action={formAction} className="card flex flex-col gap-4 p-5" noValidate>
        {request ? (
          <label className="flex flex-col gap-1 text-sm font-medium">
            Email
            <input className="input" name="email" type="email" autoComplete="email" />
          </label>
        ) : (
          <>
            <label className="flex flex-col gap-1 text-sm font-medium">
              New password
              <PasswordInput name="password" autoComplete="new-password" />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Confirm new password
              <PasswordInput name="confirm" autoComplete="new-password" />
            </label>
          </>
        )}
        {state?.error && <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{state.error}</p>}
        {state?.message && <p role="status" className="text-sm">{state.message}</p>}
        <button className="btn" disabled={pending}>{pending ? "Please wait…" : request ? "Send reset link" : "Save password"}</button>
      </form>
      {request && <p className="mt-4 text-center text-sm"><Link className="font-semibold underline" href="/login">Back to log in</Link></p>}
    </main>
  );
}
