"use client";
import { useOptimistic, useState, useTransition } from "react";
import { addItem, clearCompleted, deleteItem, reorderItems, toggleItem, updateItem } from "../actions";
import { type Filter, type Item, filterItems, formatDue, isOverdue, moveItem, sortDoneLast, todayStr } from "@/lib/items";

export function Items({ listId, items }: { listId: string; items: Item[] }) {
  const [view, setView] = useOptimistic(items, (_: Item[], next: Item[]) => next);
  const [filter, setFilter] = useState<Filter>("all");
  const [text, setText] = useState("");
  const [due, setDue] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [draftDue, setDraftDue] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const today = todayStr();
  const shown = filterItems(sortDoneLast(view), filter);
  const doneCount = view.filter((i) => i.done).length;
  const openCount = view.length - doneCount;

  function run(fn: () => Promise<{ error?: string }>, after?: () => void) {
    start(async () => {
      const r = await fn();
      if (r.error) setError(r.error);
      else { setError(""); after?.(); }
    });
  }
  function reorder(id: string, neighborId: string, dir: "up" | "down") {
    const next = moveItem(view, id, neighborId, dir);
    start(async () => {
      setView(next);
      const r = await reorderItems(next.map((i) => i.id));
      setError(r.error ?? "");
    });
  }

  const tabs: [Filter, string, number][] = [["all", "All", view.length], ["open", "Open", openCount], ["done", "Done", doneCount]];

  return (
    <>
      <p className="mb-4 text-sm" style={{ color: "var(--muted)" }} aria-live="polite">
        {openCount} {openCount === 1 ? "item" : "items"} open · {doneCount} done
      </p>
      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={(e) => { e.preventDefault(); run(() => addItem(listId, text, due), () => { setText(""); setDue(""); }); }}
      >
        <input className="input flex-1 basis-48" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add an item…" aria-label="New item" />
        <input className="input w-auto" type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date (optional)" />
        <button className="btn" disabled={pending}>Add</button>
      </form>

      <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Filter items">
        {tabs.map(([key, label, n]) => (
          <button key={key} type="button" aria-pressed={filter === key} className={`btn btn-ghost ${filter === key ? "btn-active" : ""}`} onClick={() => setFilter(key)}>
            {label} ({n})
          </button>
        ))}
        {doneCount > 0 && (
          <span className="ml-auto flex items-center gap-2">
            {confirmClear ? (
              <>
                <span className="text-sm">Remove {doneCount} done?</span>
                <button className="btn btn-danger" disabled={pending} onClick={() => run(() => clearCompleted(listId), () => setConfirmClear(false))}>Yes</button>
                <button className="btn btn-ghost" onClick={() => setConfirmClear(false)}>No</button>
              </>
            ) : (
              <button className="btn btn-ghost" onClick={() => setConfirmClear(true)}>Clear completed</button>
            )}
          </span>
        )}
      </div>

      {error && <p role="alert" className="mb-3 text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
      {shown.length === 0 && (
        <p className="card p-6 text-center" style={{ color: "var(--muted)" }}>
          {view.length === 0 ? "This list is empty. Add your first item above." : "No items match this filter."}
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {shown.map((it, idx) => {
          const overdue = isOverdue(it, today);
          return (
            <li
              key={it.id}
              className={`card flex flex-wrap items-center gap-x-3 gap-y-2 p-3 ${overdue ? "overdue" : ""}`}
              draggable={editing !== it.id && filter === "all"}
              onDragStart={() => setDragId(it.id)}
              onDragOver={(e) => { if (dragId) e.preventDefault(); }}
              onDrop={() => {
                if (dragId && dragId !== it.id) {
                  const from = view.findIndex((x) => x.id === dragId);
                  const to = view.findIndex((x) => x.id === it.id);
                  reorder(dragId, it.id, from < to ? "down" : "up");
                }
                setDragId(null);
              }}
              onDragEnd={() => setDragId(null)}
            >
              <input
                type="checkbox"
                className="check"
                checked={it.done}
                aria-label={`Mark "${it.text}" as ${it.done ? "not done" : "done"}`}
                onChange={() => run(() => toggleItem(it.id, !it.done))}
              />
              {editing === it.id ? (
                <form
                  className="flex min-w-0 flex-1 flex-wrap gap-2"
                  onSubmit={(e) => { e.preventDefault(); run(() => updateItem(it.id, draft, draftDue), () => setEditing(null)); }}
                >
                  <input className="input flex-1 basis-40" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Item text" autoFocus />
                  <input className="input w-auto" type="date" value={draftDue} onChange={(e) => setDraftDue(e.target.value)} aria-label="Due date" />
                  <button className="btn">Save</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
                </form>
              ) : (
                <>
                  <div className="min-w-0 flex-1 basis-40">
                    <span className={`break-words ${it.done ? "line-through opacity-60" : ""}`}>{it.text}</span>
                    {it.due_date && (
                      <span className={`badge ml-2 ${overdue ? "overdue" : ""}`} suppressHydrationWarning>
                        {overdue ? "Overdue · " : "Due "}{formatDue(it.due_date)}
                      </span>
                    )}
                  </div>
                  <div className="ml-auto flex gap-1">
                    <button className="btn btn-ghost" aria-label={`Move "${it.text}" up`} disabled={idx === 0 || pending} onClick={() => reorder(it.id, shown[idx - 1].id, "up")}>↑</button>
                    <button className="btn btn-ghost" aria-label={`Move "${it.text}" down`} disabled={idx === shown.length - 1 || pending} onClick={() => reorder(it.id, shown[idx + 1].id, "down")}>↓</button>
                    <button className="btn btn-ghost" aria-label={`Edit "${it.text}"`} onClick={() => { setDraft(it.text); setDraftDue(it.due_date ?? ""); setEditing(it.id); }}>Edit</button>
                    <button className="btn btn-ghost" aria-label={`Delete "${it.text}"`} onClick={() => run(() => deleteItem(it.id))}>Delete</button>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
