import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase";
import type { Item } from "@/lib/items";
import { Items } from "./Items";
import { ListTitle } from "./ListTitle";

export default async function ListPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: list } = await supabase.from("lists").select("id,name").eq("id", id).maybeSingle();
  if (!list) notFound();
  const first = await supabase
    .from("items")
    .select("id,text,done,due_date,created_at")
    .eq("list_id", id)
    .order("position")
    .order("created_at");
  let items = first.data;
  if (first.error) {
    // database not migrated yet: fall back to the basic columns
    const r = await supabase.from("items").select("id,text,done,created_at").eq("list_id", id).order("created_at");
    items = (r.data ?? []).map((i) => ({ ...i, due_date: null }));
  }
  return (
    <>
      <Link href="/lists" className="text-sm underline">← All lists</Link>
      <ListTitle id={list.id} name={list.name} />
      <Items listId={list.id} items={(items ?? []) as Item[]} />
    </>
  );
}
