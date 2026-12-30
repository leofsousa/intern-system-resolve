import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

import { getLoginUrl } from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";
import { getSupabasePublicEnv } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(
    isAuthRequired()
      ? getLoginUrl(request.nextUrl.origin)
      : new URL("/", request.nextUrl.origin),
    303,
  );

  try {
    const { url, anonKey } = getSupabasePublicEnv();
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    await supabase.auth.signOut();
  } catch {
    // Os cookies locais continuam sendo limpos caso a sessão remota já tenha expirado.
  }

  return response;
}
