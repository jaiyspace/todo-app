import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { logout } from "../auth-actions";
import { displayName } from "@/lib/user";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (
    <>
      <header className="border-b" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/lists" className="text-lg font-bold">✓ Todo</Link>
          <div className="flex items-center gap-3">
            <Link href="/lists/profile" className="max-w-[10rem] truncate text-sm font-medium underline" aria-label="Your profile">
              {displayName(user)}
            </Link>
            <form action={logout}>
              <button className="btn btn-ghost btn-sm">Log out</button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">{children}</main>
    </>
  );
}
