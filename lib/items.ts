export type Item = { id: string; text: string; done: boolean; due_date: string | null };
export type Filter = "all" | "open" | "done";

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

export function filterItems<T extends { done: boolean }>(items: T[], f: Filter): T[] {
  if (f === "open") return items.filter((i) => !i.done);
  if (f === "done") return items.filter((i) => i.done);
  return items;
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
