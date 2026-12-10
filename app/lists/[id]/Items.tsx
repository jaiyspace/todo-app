"use client";
import { useOptimistic, useState, useTransition } from "react";
import { addItem, clearCompleted, deleteItem, reorderItems, toggleItem, updateItem } from "../actions";
import { type Filter, type Item, type Sort, filterItems, formatDue, isOverdue, moveItem, sortItems, todayStr } from "@/lib/items";

export function Items({ listId, items }: { listId: string; items: Item[] }) {
  const [view, setView] = useOptimistic(items, (_: Item[], next: Item[]) => next);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("due");
  const [adding, setAdding] = useState(false);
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
  const shown = filterItems(sortItems(view, sort, today), filter, today);
  const doneCount = view.filter((i) => i.done).length;
  const openCount = view.length - doneCount;
  const overdueCount = view.filter((i) => isOverdue(i, today)).length;
  const manual = sort === "manual";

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

  const tabs: [Filter, string, number][] = [
    ["all", "All", view.length], ["open", "Open", openCount], ["done", "Done", doneCount], ["overdue", "Overdue", overdueCount],
  ];

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2" aria-live="polite">
          <span className="badge">{openCount} open</span>
          <span className="badge">{doneCount} done</span>
          {overdueCount > 0 && <span className="badge overdue">{overdueCount} overdue</span>}
        </div>
        {!adding && <button className="btn btn-sm" onClick={() => setAdding(true)}>+ Add item</button>}
      </div>

      {adding && (
        <form
          className="card mb-4 grid gap-3 p-4"
          onSubmit={(e) => { e.preventDefault(); run(() => addItem(listId, text, due), () => { setText(""); setDue(""); setAdding(false); }); }}
        >
          <label className="grid gap-1 text-sm font-medium">
            Item
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs doing?" autoFocus />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Due date (optional)
            <input className="input" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </label>
          <div className="flex gap-2">
            <button className="btn btn-sm" disabled={pending}>Add item</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setAdding(false); setError(""); }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter items">
          {tabs.map(([key, label, n]) => (
            <button key={key} type="button" className="pill" aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label} {n}
            </button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 text-sm">
          Sort
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="due">Due date</option>
            <option value="newest">Newest first</option>
            <option value="manual">My order</option>
          </select>
        </label>
      </div>
      {doneCount > 0 && (
        <div className="mb-3 flex items-center justify-end gap-2">
          {confirmClear ? (
            <>
              <span className="text-sm">Remove {doneCount} done {doneCount === 1 ? "item" : "items"}?</span>
              <button className="btn btn-danger btn-sm" disabled={pending} onClick={() => run(() => clearCompleted(listId), () => setConfirmClear(false))}>Yes</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(false)}>No</button>
            </>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(true)}>Clear completed</button>
          )}
        </div>
      )}

      {error && <p role="alert" className="mb-3 text-sm" style={{ color: "var(--danger)" }}>{error}</p>}
      {shown.length === 0 && (
        <p className="card p-6 text-center" style={{ color: "var(--muted)" }}>
          {view.length === 0 ? "This list is empty. Tap + Add item to start." : "No items match this filter."}
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {shown.map((it, idx) => {
          const overdue = isOverdue(it, today);
          return (
            <li
              key={it.id}
              className={`card flex flex-wrap items-center gap-x-3 gap-y-2 p-3 ${overdue ? "overdue" : ""}`}
              draggable={manual && filter === "all" && editing !== it.id}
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
                  <button className="btn btn-sm">Save</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>Cancel</button>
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
                    {manual && (
                      <>
                        <button className="btn btn-ghost btn-sm" aria-label={`Move "${it.text}" up`} disabled={idx === 0 || pending} onClick={() => reorder(it.id, shown[idx - 1].id, "up")}>↑</button>
                        <button className="btn btn-ghost btn-sm" aria-label={`Move "${it.text}" down`} disabled={idx === shown.length - 1 || pending} onClick={() => reorder(it.id, shown[idx + 1].id, "down")}>↓</button>
                      </>
                    )}
                    <button className="btn btn-ghost btn-sm" aria-label={`Edit "${it.text}"`} onClick={() => { setDraft(it.text); setDraftDue(it.due_date ?? ""); setEditing(it.id); }}>Edit</button>
                    <button className="btn btn-ghost btn-sm" aria-label={`Delete "${it.text}"`} onClick={() => run(() => deleteItem(it.id))}>Delete</button>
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
