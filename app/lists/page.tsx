import { createClient } from "@/lib/supabase";
import { CreateList } from "./CreateList";
import { ListRow } from "./ListRow";

export default async function ListsPage() {
  const supabase = await createClient();
  const { data: lists, error } = await supabase
    .from("lists")
    .select("id,name,items(done)")
    .order("created_at");
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Your lists</h1>
      <p className="mb-4 text-sm" style={{ color: "var(--muted)" }}>
        Create a list, then tap <b>Open</b> on it to add items, set due dates, filter and reorder.
      </p>
      <CreateList />
      {error && <p role="alert" style={{ color: "var(--danger)" }}>Couldn&apos;t load lists: {error.message}</p>}
      {lists?.length === 0 && (
        <p className="card p-6 text-center" style={{ color: "var(--muted)" }}>
          No lists yet. Create your first one above.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {lists?.map((l) => (
          <ListRow key={l.id} id={l.id} name={l.name} open={l.items.filter((i) => !i.done).length} total={l.items.length} />
        ))}
      </ul>
    </>
  );
}
