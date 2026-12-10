import { createClient } from "@/lib/supabase";
import { displayName } from "@/lib/user";
import { CreateList } from "./CreateList";
import { ListRow } from "./ListRow";

export default async function ListsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: lists, error } = await supabase
    .from("lists")
    .select("id,name,items(done)")
    .order("created_at", { ascending: false });
  return (
    <>
      <h1 className="text-2xl font-bold">Hi, {displayName(user)}</h1>
      <h2 className="mb-1 mt-1 text-sm font-medium" style={{ color: "var(--muted)" }}>Your lists</h2>
      <p className="mb-4 text-sm" style={{ color: "var(--muted)" }}>Tap a list to open it and manage its items.</p>
      <CreateList defaultOpen={lists?.length === 0} />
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
