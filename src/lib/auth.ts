import { Account, Models } from "node-appwrite";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { createAppwriteSessionClient } from "@/lib/appwrite/server";
import {
  authSessionCookieName,
  isAdminRoleEnforced,
  isAuthRequired,
} from "@/lib/auth-config";
import { getPersonByUserId } from "@/server/people-repository";
import type { Person } from "@/types/domain";

export { authSessionCookieName, oauthStateCookieName } from "@/lib/auth-config";

export type AuthUser = Models.User<Models.Preferences>;

export type AuthContext = {
  user: AuthUser;
  person: Person;
};

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get(authSessionCookieName)?.value;

  if (!session) {
    return null;
  }

  try {
    const account = new Account(createAppwriteSessionClient(session));
    return await account.get();
  } catch {
    return null;
  }
}

export async function getCurrentAuthContext(): Promise<AuthContext | null> {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const person = await getPersonByUserId(user.$id);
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

export function getSessionCookieOptions(expiresAt?: string) {
  const expires = expiresAt ? new Date(expiresAt) : undefined;

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(expires ? { expires } : {}),
  };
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

