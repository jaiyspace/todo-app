"use client";
import { useState, useTransition } from "react";
import { addItem, deleteItem, toggleItem, updateItem } from "../actions";

type Item = { id: string; text: string; done: boolean };

export function Items({ listId, items }: { listId: string; items: Item[] }) {
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function run(fn: () => Promise<{ error?: string }>, after?: () => void) {
    start(async () => {
      const r = await fn();
      if (r.error) setError(r.error);
      else { setError(""); after?.(); }
    });
  }

  return (
    <>
      <form
        className="mb-4 flex gap-2"
        onSubmit={(e) => { e.preventDefault(); run(() => addItem(listId, text), () => setText("")); }}
      >
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add an item…" aria-label="New item" />
        <button className="btn shrink-0" disabled={pending}>Add</button>
      </form>
      {error && <p role="alert" className="mb-3 text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
      {items.length === 0 && (
        <p className="card p-6 text-center" style={{ color: "var(--muted)" }}>This list is empty. Add your first item above.</p>
      )}
      <ul className="flex flex-col gap-2">
        {items.map((it) => (
          <li key={it.id} className="card flex items-center gap-3 p-3">
            <input
              type="checkbox"
              className="h-6 w-6 shrink-0 cursor-pointer accent-indigo-600"
              checked={it.done}
              aria-label={`Mark "${it.text}" as ${it.done ? "not done" : "done"}`}
              onChange={() => run(() => toggleItem(it.id, !it.done))}
            />
            {editing === it.id ? (
              <form
                className="flex flex-1 flex-wrap gap-2"
                onSubmit={(e) => { e.preventDefault(); run(() => updateItem(it.id, draft), () => setEditing(null)); }}
              >
                <input className="input flex-1" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Item text" autoFocus />
                <button className="btn">Save</button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              </form>
            ) : (
              <>
                <span className={`min-w-0 flex-1 break-words ${it.done ? "line-through opacity-50" : ""}`}>{it.text}</span>
                <button className="btn btn-ghost" onClick={() => { setDraft(it.text); setEditing(it.id); }}>Edit</button>
                <button className="btn btn-ghost" aria-label={`Delete "${it.text}"`} onClick={() => run(() => deleteItem(it.id))}>Delete</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
