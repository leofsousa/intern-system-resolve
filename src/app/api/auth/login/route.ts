import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

import { getLoginUrl, getSafeRedirectPath } from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";
import { getSupabasePublicEnv } from "@/lib/supabase/server";
import { ensurePersonForUser } from "@/server/people-repository";

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

export async function POST(request: NextRequest) {
  if (!isAuthRequired()) {
    return NextResponse.redirect(new URL("/", request.nextUrl.origin), 303);
  }

  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nextPath = getSafeRedirectPath(String(formData.get("next") ?? ""));
  const origin = request.nextUrl.origin;

  if (!email || !password) {
    return NextResponse.redirect(
      getLoginUrl(origin, "missing_credentials"),
      303,
    );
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

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      const code = error?.code ?? "";
      if (
        code === "invalid_credentials" ||
        error?.status === 400 ||
        error?.status === 401
      ) {
        return NextResponse.redirect(
          getLoginUrl(origin, "invalid_credentials"),
          303,
        );
      }

      if (code === "user_banned") {
        return NextResponse.redirect(
          getLoginUrl(origin, "account_inactive"),
          303,
        );
      }

      if (process.env.NODE_ENV !== "production") {
        console.error("Falha no login por e-mail:", error);
      }
      return NextResponse.redirect(getLoginUrl(origin, "login_failed"), 303);
    }

    const user = data.user;
    const displayName =
      typeof user.user_metadata?.name === "string" &&
      user.user_metadata.name.trim()
        ? user.user_metadata.name.trim()
        : typeof user.user_metadata?.full_name === "string" &&
            user.user_metadata.full_name.trim()
          ? user.user_metadata.full_name.trim()
          : (user.email ?? email);

    const person = await ensurePersonForUser({
      userId: user.id,
      name: displayName,
      email: user.email ?? email,
    });

    if (!person.active) {
      await supabase.auth.signOut().catch(() => {});
      return NextResponse.redirect(
        getLoginUrl(origin, "account_inactive"),
        303,
      );
    }

    const response = NextResponse.redirect(new URL(nextPath, origin), 303);
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });

    return response;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Falha no login por e-mail:", error);
    }

    return NextResponse.redirect(getLoginUrl(origin, "login_failed"), 303);
  }
}
