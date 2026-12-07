import { Account, OAuthProvider } from "node-appwrite";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import {
  getLoginUrl,
  getOAuthCallbackUrl,
  oauthStateCookieName,
} from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";
import { createAppwritePublicServerClient } from "@/lib/appwrite/server";

export async function GET(request: NextRequest) {
  if (!isAuthRequired()) {
    return NextResponse.redirect(new URL("/", request.nextUrl.origin));
  }

  const state = randomUUID();
  const origin = request.nextUrl.origin;
  const account = new Account(createAppwritePublicServerClient());

  try {
    const redirectUrl = await account.createOAuth2Token({
      provider: OAuthProvider.Google,
      success: getOAuthCallbackUrl(origin),
      failure: getLoginUrl(origin, "oauth_failed").toString(),
      state,
    });

    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set(oauthStateCookieName, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 10 * 60,
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.redirect(getLoginUrl(origin, "oauth_start_failed"));
  }
}
