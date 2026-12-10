"use client";
import { useState, useTransition } from "react";
import { renameList } from "../actions";

export function ListTitle({ id, name }: { id: string; name: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="my-3">
      {editing ? (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await renameList(id, draft);
              if (r.error) setError(r.error);
              else { setError(""); setEditing(false); }
            });
          }}
        >
          <input className="input flex-1" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="List name" autoFocus />
          <button className="btn" disabled={pending}>Save name</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(false); setDraft(name); setError(""); }}>Cancel</button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="min-w-0 break-words text-2xl font-bold">{name}</h1>
          <button className="btn btn-ghost btn-sm" onClick={() => { setDraft(name); setEditing(true); }}>Rename list</button>
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
    </div>
  );
}
