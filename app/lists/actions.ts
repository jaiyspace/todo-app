"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase";

type Result = { error?: string; id?: string };

async function db() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return supabase;
}

async function finish(error: { message: string } | null): Promise<Result> {
  if (error) return { error: error.message };
  revalidatePath("/lists", "layout");
  return {};
}

export async function createList(name: string): Promise<Result> {
  const n = name.trim();
  if (!n) return { error: "Please enter a list name." };
  const s = await db();
  const { data, error } = await s.from("lists").insert({ name: n }).select("id").single();
  const r = await finish(error);
  return r.error ? r : { id: data?.id };
}

export async function renameList(id: string, name: string): Promise<Result> {
  const n = name.trim();
  if (!n) return { error: "List name can't be empty." };
  const s = await db();
  return finish((await s.from("lists").update({ name: n }).eq("id", id)).error);
}

export async function deleteList(id: string): Promise<Result> {
  const s = await db();
  return finish((await s.from("lists").delete().eq("id", id)).error);
}

export async function addItem(listId: string, text: string, due: string): Promise<Result> {
  const t = text.trim();
  if (!t) return { error: "Please enter some text for the item." };
  const s = await db();
  let { error } = await s.from("items").insert({ list_id: listId, text: t, ...(due ? { due_date: due } : {}) });
  if (error && /due_date/.test(error.message)) {
    error = (await s.from("items").insert({ list_id: listId, text: t })).error;
  }
  return finish(error);
}

export async function updateItem(id: string, text: string, due: string): Promise<Result> {
  const t = text.trim();
  if (!t) return { error: "Item text can't be empty." };
  const s = await db();
  let { error } = await s.from("items").update({ text: t, due_date: due || null }).eq("id", id);
  if (error && /due_date/.test(error.message)) {
    error = (await s.from("items").update({ text: t }).eq("id", id)).error;
  }
  return finish(error);
}

export async function toggleItem(id: string, done: boolean): Promise<Result> {
  const s = await db();
  return finish((await s.from("items").update({ done }).eq("id", id)).error);
}

export async function deleteItem(id: string): Promise<Result> {
  const s = await db();
  return finish((await s.from("items").delete().eq("id", id)).error);
}

export async function clearCompleted(listId: string): Promise<Result> {
  const s = await db();
  return finish((await s.from("items").delete().eq("list_id", listId).eq("done", true)).error);
}

export async function reorderItems(ids: string[]): Promise<Result> {
  const s = await db();
  const results = await Promise.all(ids.map((id, i) => s.from("items").update({ position: i + 1 }).eq("id", id)));
  return finish(results.find((r) => r.error)?.error ?? null);
}
