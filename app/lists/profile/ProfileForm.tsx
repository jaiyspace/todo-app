"use client";
import { useActionState } from "react";
import { updateProfile } from "../../auth-actions";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="card grid max-w-md gap-4 p-5" noValidate>
      <div className="text-sm">
        <span className="font-medium">Email</span>
        <p style={{ color: "var(--muted)" }}>{email}</p>
      </div>
      <label className="grid gap-1 text-sm font-medium">
        Your name
        <input className="input" name="name" defaultValue={name} maxLength={50} autoComplete="name" />
      </label>
      {state?.error && <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{state.error}</p>}
      {state?.message && <p role="status" className="text-sm">{state.message}</p>}
      <div>
        <button className="btn btn-sm" disabled={pending}>Save name</button>
      </div>
    </form>
  );
}
