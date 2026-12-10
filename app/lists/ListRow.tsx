"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteList, renameList } from "./actions";

export function ListRow({ id, name, open, total }: { id: string; name: string; open: number; total: number }) {
  const [mode, setMode] = useState<"view" | "rename" | "confirm">("view");
  const [draft, setDraft] = useState(name);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function run(fn: () => Promise<{ error?: string }>) {
    start(async () => {
      const r = await fn();
      if (r.error) setError(r.error);
      else { setError(""); setMode("view"); }
    });
  }

  return (
    <li className="card p-4">
      {mode === "rename" ? (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => { e.preventDefault(); run(() => renameList(id, draft)); }}
        >
          <input className="input flex-1" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="List name" autoFocus />
          <button className="btn" disabled={pending}>Save</button>
          <button type="button" className="btn btn-ghost" onClick={() => { setMode("view"); setDraft(name); setError(""); }}>Cancel</button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href={`/lists/${id}`} className="min-w-0 flex-1">
            <span className="block truncate text-lg font-semibold">{name}</span>
            <span className="text-sm" style={{ color: "var(--muted)" }}>
              {open} {open === 1 ? "item" : "items"} open · {total} total
            </span>
          </Link>
          {mode === "confirm" ? (
            <div className="flex items-center gap-2">
              <span className="text-sm">Delete this list?</span>
              <button className="btn btn-danger" disabled={pending} onClick={() => run(() => deleteList(id))}>Yes, delete</button>
              <button className="btn btn-ghost" onClick={() => setMode("view")}>Cancel</button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Link href={`/lists/${id}`} className="btn inline-flex items-center" aria-label={`Open list ${name} to add and manage items`}>Open →</Link>
              <button className="btn btn-ghost" aria-label={`Rename list ${name}`} onClick={() => { setDraft(name); setMode("rename"); }}>Rename</button>
              <button className="btn btn-ghost" aria-label={`Delete list ${name}`} onClick={() => setMode("confirm")}>Delete</button>
            </div>
          )}
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
    </li>
  );
}
