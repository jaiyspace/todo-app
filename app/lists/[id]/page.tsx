import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Items } from "./Items";

export default async function ListPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: list } = await supabase.from("lists").select("id,name").eq("id", id).maybeSingle();
  if (!list) notFound();
  const { data: items } = await supabase
    .from("items")
    .select("id,text,done")
    .eq("list_id", id)
    .order("done")
    .order("created_at");
  const open = (items ?? []).filter((i) => !i.done).length;
  return (
    <>
      <Link href="/lists" className="text-sm underline">← All lists</Link>
      <h1 className="mt-2 text-2xl font-bold">{list.name}</h1>
      <p className="mb-4 text-sm" style={{ color: "var(--muted)" }}>{open} open</p>
      <Items listId={list.id} items={items ?? []} />
    </>
  );
}
