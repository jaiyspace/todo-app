export type Item = { id: string; text: string; done: boolean; due_date: string | null; created_at?: string };
export type Filter = "all" | "open" | "done" | "overdue";
export type Sort = "due" | "newest" | "manual";

export function todayStr(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function isOverdue(i: Pick<Item, "done" | "due_date">, today = todayStr()): boolean {
  return !i.done && !!i.due_date && i.due_date < today;
}

export function sortDoneLast<T extends { done: boolean }>(items: T[]): T[] {
  return [...items.filter((i) => !i.done), ...items.filter((i) => i.done)];
}

export function filterItems<T extends { done: boolean; due_date?: string | null }>(items: T[], f: Filter, today = todayStr()): T[] {
  if (f === "open") return items.filter((i) => !i.done);
  if (f === "done") return items.filter((i) => i.done);
  if (f === "overdue") return items.filter((i) => isOverdue({ done: i.done, due_date: i.due_date ?? null }, today));
  return items;
}

const byNewest = (a: { created_at?: string }, b: { created_at?: string }) => (b.created_at ?? "").localeCompare(a.created_at ?? "");

export function sortItems<T extends Item>(items: T[], mode: Sort, today = todayStr()): T[] {
  if (mode === "manual") return sortDoneLast(items);
  const open = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done).sort(byNewest);
  if (mode === "newest") return [...open.sort(byNewest), ...done];
  const upcoming = open.filter((i) => i.due_date && i.due_date >= today).sort((a, b) => a.due_date!.localeCompare(b.due_date!));
  const undated = open.filter((i) => !i.due_date).sort(byNewest);
  const overdue = open.filter((i) => i.due_date && i.due_date < today).sort((a, b) => b.due_date!.localeCompare(a.due_date!));
  return [...upcoming, ...undated, ...overdue, ...done];
}

export function moveItem<T extends { id: string }>(all: T[], id: string, neighborId: string, dir: "up" | "down"): T[] {
  const moved = all.find((i) => i.id === id);
  const rest = all.filter((i) => i.id !== id);
  const n = rest.findIndex((i) => i.id === neighborId);
  if (!moved || n < 0) return all;
  rest.splice(dir === "up" ? n : n + 1, 0, moved);
  return rest;
}

export function formatDue(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
