"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

export type AuthState = { error?: string } | undefined;

export async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Please enter your email and password." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Wrong email or password." };
  redirect("/lists");
}

export async function signup(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Please enter an email and a password." };
  if (password.length < 6) return { error: "Password must be at least 6 characters." };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    return {
      error: /already/i.test(error.message)
        ? "An account with this email already exists. Please log in."
        : error.message,
    };
  }
  if (data.user && data.user.identities?.length === 0) {
    return { error: "An account with this email already exists. Please log in." };
  }
  if (!data.session) return { error: "Check your email to confirm your account, then log in." };
  redirect("/lists");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
