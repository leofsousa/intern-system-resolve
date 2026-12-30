import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

import { getLoginUrl } from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";
import { getSupabasePublicEnv } from "@/lib/supabase/server";
import { ensurePersonForUser } from "@/server/people-repository";

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

export async function GET(request: NextRequest) {
  if (!isAuthRequired()) {
    return NextResponse.redirect(new URL("/", request.nextUrl.origin));
  }

  const origin = request.nextUrl.origin;
  const code = request.nextUrl.searchParams.get("code");
  const oauthError = request.nextUrl.searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(getLoginUrl(origin, "oauth_failed"));
  }

  if (!code) {
    return NextResponse.redirect(getLoginUrl(origin, "invalid_oauth_state"));
  }

  const pendingCookies: CookieToSet[] = [];

  try {
    const { url, anonKey } = getSupabasePublicEnv();
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          pendingCookies.push(...cookiesToSet);
        },
      },
    });

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.user) {
      return NextResponse.redirect(getLoginUrl(origin, "oauth_callback_failed"));
    }

    const user = data.user;
    const displayName =
      typeof user.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name.trim()
        ? user.user_metadata.full_name.trim()
        : typeof user.user_metadata?.name === "string" &&
            user.user_metadata.name.trim()
          ? user.user_metadata.name.trim()
          : (user.email ?? "");

    const person = await ensurePersonForUser({
      userId: user.id,
      name: displayName || user.email || "Usuário",
      email: user.email ?? "",
    });

    if (!person.active) {
      await supabase.auth.signOut().catch(() => {});
      return NextResponse.redirect(getLoginUrl(origin, "account_inactive"));
    }

    const response = NextResponse.redirect(new URL("/", origin));
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });

    return response;
  } catch {
    return NextResponse.redirect(getLoginUrl(origin, "oauth_callback_failed"));
  }
}
