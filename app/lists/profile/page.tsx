import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { displayName } from "@/lib/user";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const saved = user?.user_metadata?.full_name;
  return (
    <>
      <Link href="/lists" className="text-sm underline">← All lists</Link>
      <h1 className="my-3 text-2xl font-bold">Your profile</h1>
      <ProfileForm name={typeof saved === "string" ? saved : displayName(user)} email={user?.email ?? ""} />
    </>
  );
}
