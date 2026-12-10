import { describe, expect, it } from "vitest";
import { filterItems, isOverdue, moveItem, sortDoneLast, todayStr } from "./items";

const items = [
  { id: "a", done: true },
  { id: "b", done: false },
  { id: "c", done: false },
];

describe("items helpers", () => {
  it("puts done items last", () => {
    expect(sortDoneLast(items).map((i) => i.id)).toEqual(["b", "c", "a"]);
  });
  it("filters open and done", () => {
    expect(filterItems(items, "open")).toHaveLength(2);
    expect(filterItems(items, "done")).toHaveLength(1);
    expect(filterItems(items, "all")).toHaveLength(3);
  });
  it("flags only open items past their due date as overdue", () => {
    expect(isOverdue({ done: false, due_date: "2020-01-01" }, "2026-01-01")).toBe(true);
    expect(isOverdue({ done: true, due_date: "2020-01-01" }, "2026-01-01")).toBe(false);
    expect(isOverdue({ done: false, due_date: "2026-01-01" }, "2026-01-01")).toBe(false);
    expect(isOverdue({ done: false, due_date: null }, "2026-01-01")).toBe(false);
  });
  it("moves an item before or after its neighbour", () => {
    expect(moveItem(items, "c", "b", "up").map((i) => i.id)).toEqual(["a", "c", "b"]);
    expect(moveItem(items, "a", "b", "down").map((i) => i.id)).toEqual(["b", "a", "c"]);
  });
  it("formats today as YYYY-MM-DD", () => {
    expect(todayStr(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});
