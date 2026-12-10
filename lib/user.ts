import type { User } from "@supabase/supabase-js";

export function displayName(user: User | null): string {
  const name = user?.user_metadata?.full_name;
  if (typeof name === "string" && name.trim()) return name.trim();
  return user?.email?.split("@")[0] ?? "there";
}
