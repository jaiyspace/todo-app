"use client";
import { useActionState, useEffect, useState } from "react";
import { updateProfile } from "../../auth-actions";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  const [value, setValue] = useState(name);
  const [hiddenFor, setHiddenFor] = useState<unknown>(null);

  useEffect(() => {
    if (!state?.message) return;
    const t = setTimeout(() => setHiddenFor(state), 3000);
    return () => clearTimeout(t);
  }, [state]);

  const changed = value.trim() !== name;
  const showMessage = state?.message && hiddenFor !== state && !changed;

  return (
    <form action={action} className="card grid max-w-md gap-4 p-5" noValidate>
      <div className="text-sm">
        <span className="font-medium">Email</span>
        <p style={{ color: "var(--muted)" }}>{email}</p>
      </div>
      <label className="grid gap-1 text-sm font-medium">
        Your name
        <input className="input" name="name" value={value} onChange={(e) => setValue(e.target.value)} maxLength={50} autoComplete="name" />
      </label>
      {state?.error && changed && <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{state.error}</p>}
      {showMessage && <p role="status" className="text-sm">{state.message}</p>}
      {changed && (
        <div>
          <button className="btn btn-sm" disabled={pending}>{pending ? "Saving…" : "Save name"}</button>
        </div>
      )}
    </form>
  );
}
