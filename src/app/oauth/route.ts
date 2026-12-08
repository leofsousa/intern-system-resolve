import { Account } from "node-appwrite";
import { NextRequest, NextResponse } from "next/server";

import {
  authSessionCookieName,
  getLoginUrl,
  getSessionCookieOptions,
  oauthStateCookieName,
} from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";
import {
  createAppwriteServerClient,
  createAppwriteSessionClient,
} from "@/lib/appwrite/server";
import { ensurePersonForUser } from "@/server/people-repository";

export async function GET(request: NextRequest) {
  if (!isAuthRequired()) {
    return NextResponse.redirect(new URL("/", request.nextUrl.origin));
  }

  const origin = request.nextUrl.origin;
  const searchParams = request.nextUrl.searchParams;
  const userId = searchParams.get("userId");
  const secret = searchParams.get("secret");
  const returnedState = searchParams.get("state");
  const storedState = request.cookies.get(oauthStateCookieName)?.value;

  if (!userId || !secret || !returnedState || returnedState !== storedState) {
    return NextResponse.redirect(getLoginUrl(origin, "invalid_oauth_state"));
  }

  try {
    const account = new Account(createAppwriteServerClient());
    const session = await account.createSession({ userId, secret });
    const sessionAccount = new Account(
      createAppwriteSessionClient(session.secret),
    );
    const user = await sessionAccount.get();
    const person = await ensurePersonForUser({
      userId: user.$id,
      name: user.name || user.email,
      email: user.email,
    });

    if (!person.active) {
      await sessionAccount
        .deleteSession({ sessionId: "current" })
        .catch(() => {});
      return NextResponse.redirect(getLoginUrl(origin, "account_inactive"));
    }

    const response = NextResponse.redirect(new URL("/", origin));

    response.cookies.set(
      authSessionCookieName,
      session.secret,
      getSessionCookieOptions(session.expire),
    );
    response.cookies.delete(oauthStateCookieName);

    return response;
  } catch {
    return NextResponse.redirect(getLoginUrl(origin, "oauth_callback_failed"));
  }
}
