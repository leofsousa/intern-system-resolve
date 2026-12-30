import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import { isAdminRoleEnforced, isAuthRequired } from "@/lib/auth-config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPersonByUserId } from "@/server/people-repository";
import type { Person } from "@/types/domain";

export type AuthUser = User;

export type AuthContext = {
  user: AuthUser;
  person: Person;
};

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return null;
    }
    return data.user;
  } catch {
    return null;
  }
}

export async function getCurrentAuthContext(): Promise<AuthContext | null> {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const person = await getPersonByUserId(user.id);
  if (!person || !person.active) {
    return null;
  }

  return { user, person };
}

export async function requireAuth(): Promise<AuthContext | null> {
  if (!isAuthRequired()) {
    return null;
  }

  const context = await getCurrentAuthContext();
  if (!context) {
    throw new Error("UNAUTHORIZED");
  }
  return context;
}

export async function requireAdmin(): Promise<AuthContext | null> {
  if (!isAuthRequired()) {
    return null;
  }

  const context = await requireAuth();
  if (!context) {
    throw new Error("FORBIDDEN");
  }

  if (isAdminRoleEnforced() && context.person.role !== "admin") {
    throw new Error("FORBIDDEN");
  }

  return context;
}

export async function requireAuthOrRedirect(): Promise<AuthContext | null> {
  try {
    return await requireAuth();
  } catch {
    redirect("/login");
  }
}

export async function requireAdminOrRedirect(): Promise<AuthContext | null> {
  try {
    return await requireAdmin();
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      redirect("/login");
    }
    redirect("/");
  }
}

export function getSafeRedirectPath(nextPath?: string | null) {
  if (
    !nextPath ||
    !nextPath.startsWith("/") ||
    nextPath.startsWith("//") ||
    nextPath === "/login" ||
    nextPath.startsWith("/login?")
  ) {
    return "/";
  }

  return nextPath;
}

export function getOAuthCallbackUrl(origin: string) {
  return new URL("/oauth", origin).toString();
}

export function getLoginUrl(origin: string, error?: string) {
  const url = new URL("/login", origin);
  if (error) {
    url.searchParams.set("error", error);
  }
  return url;
}
