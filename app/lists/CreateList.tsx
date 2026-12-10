"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createList } from "./actions";

export function CreateList() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="mb-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await createList(name);
          if (r.error) setError(r.error);
          else { setError(""); setName(""); if (r.id) router.push(`/lists/${r.id}`); }
        });
      }}
    >
      <label htmlFor="new-list" className="mb-1 block text-sm font-medium">Name your new list</label>
      <div className="flex gap-2">
        <input
          id="new-list"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New list name, e.g. Groceries"
          aria-label="New list name"
        />
        <button className="btn shrink-0" disabled={pending}>Add list</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
    </form>
  );
}
