"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createList } from "./actions";

export function CreateList({ defaultOpen }: { defaultOpen: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (!open) {
    return <button className="btn btn-sm mb-4" onClick={() => setOpen(true)}>+ New list</button>;
  }
  return (
    <form
      className="card mb-4 grid gap-3 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await createList(name);
          if (r.error) setError(r.error);
          else { setError(""); setName(""); setOpen(false); if (r.id) router.push(`/lists/${r.id}`); }
        });
      }}
    >
      <label className="grid gap-1 text-sm font-medium">
        List name
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Groceries" autoFocus />
      </label>
      {error && <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
      <div className="flex gap-2">
        <button className="btn btn-sm" disabled={pending}>Create list</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setOpen(false); setError(""); }}>Cancel</button>
      </div>
    </form>
  );
}
