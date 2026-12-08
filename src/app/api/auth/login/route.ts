import { Account, AppwriteException } from "node-appwrite";
import { NextRequest, NextResponse } from "next/server";

import {
  authSessionCookieName,
  getLoginUrl,
  getSafeRedirectPath,
  getSessionCookieOptions,
} from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";
import {
  createAppwriteServerClient,
  createAppwriteSessionClient,
} from "@/lib/appwrite/server";
import { ensurePersonForUser } from "@/server/people-repository";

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

  try {
    const session = await new Account(
      createAppwriteServerClient(),
    ).createEmailPasswordSession({ email, password });
    if (!session.secret) {
      throw new Error("APPWRITE_SESSION_SECRET_MISSING");
    }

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
      return NextResponse.redirect(
        getLoginUrl(origin, "account_inactive"),
        303,
      );
    }

    const response = NextResponse.redirect(new URL(nextPath, origin), 303);
    response.cookies.set(
      authSessionCookieName,
      session.secret,
      getSessionCookieOptions(session.expire),
    );

    return response;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Falha no login por e-mail:", error);
    }

    if (
      error instanceof AppwriteException &&
      (error.type === "general_unauthorized_scope" ||
        error.type === "missing_scope")
    ) {
      return NextResponse.redirect(getLoginUrl(origin, "auth_config"), 303);
    }

    if (
      error instanceof AppwriteException &&
      error.type === "user_password_auth_disabled"
    ) {
      return NextResponse.redirect(
        getLoginUrl(origin, "password_disabled"),
        303,
      );
    }

    if (error instanceof AppwriteException && error.type === "user_blocked") {
      return NextResponse.redirect(
        getLoginUrl(origin, "account_inactive"),
        303,
      );
    }

    if (
      error instanceof AppwriteException &&
      (error.code === 401 || error.type === "user_invalid_credentials")
    ) {
      return NextResponse.redirect(
        getLoginUrl(origin, "invalid_credentials"),
        303,
      );
    }

    return NextResponse.redirect(getLoginUrl(origin, "login_failed"), 303);
  }
}
