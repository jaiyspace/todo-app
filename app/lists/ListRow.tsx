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
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); run(() => renameList(id, draft)); }}>
          <input className="input flex-1 basis-48" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="List name" autoFocus />
          <button className="btn btn-sm" disabled={pending}>Save</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setMode("view"); setDraft(name); setError(""); }}>Cancel</button>
        </form>
      ) : (
        <>
          <h2 className="break-words text-lg font-semibold">
            <Link href={`/lists/${id}`} className="hover:underline">{name}</Link>
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="badge">{open} open</span>
            <span className="badge">{total} total</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {mode === "confirm" ? (
              <>
                <span className="text-sm">Delete this list and its items?</span>
                <button className="btn btn-danger btn-sm" disabled={pending} onClick={() => run(() => deleteList(id))}>Yes, delete</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setMode("view")}>Cancel</button>
              </>
            ) : (
              <>
                <Link href={`/lists/${id}`} className="btn btn-sm inline-flex items-center" aria-label={`Open list ${name}`}>Open →</Link>
                <button className="btn btn-ghost btn-sm" aria-label={`Rename list ${name}`} onClick={() => { setDraft(name); setMode("rename"); }}>Rename</button>
                <button className="btn btn-ghost btn-sm" aria-label={`Delete list ${name}`} onClick={() => setMode("confirm")}>Delete</button>
              </>
            )}
          </div>
        </>
      )}
      {error && <p role="alert" className="mt-2 text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
    </li>
  );
}
