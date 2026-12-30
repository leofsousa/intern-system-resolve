import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

import { getLoginUrl, getOAuthCallbackUrl } from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";
import { getSupabasePublicEnv } from "@/lib/supabase/server";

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

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: getOAuthCallbackUrl(origin),
      },
    });

    if (error || !data.url) {
      return NextResponse.redirect(getLoginUrl(origin, "oauth_start_failed"));
    }

    const response = NextResponse.redirect(data.url);
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });

    return response;
  } catch {
    return NextResponse.redirect(getLoginUrl(origin, "oauth_start_failed"));
  }
}
