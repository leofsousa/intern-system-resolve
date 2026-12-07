import { Account, AppwriteException } from "node-appwrite";
import { NextRequest, NextResponse } from "next/server";

import {
  authSessionCookieName,
  getLoginUrl,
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
    return NextResponse.redirect(new URL("/", request.nextUrl.origin));
  }

  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const origin = request.nextUrl.origin;

  if (!email || !password) {
    return NextResponse.redirect(getLoginUrl(origin, "missing_credentials"));
  }

  try {
    const session = await new Account(
      createAppwriteServerClient(),
    ).createEmailPasswordSession({ email, password });
    if (!session.secret) {
      throw new Error("APPWRITE_SESSION_SECRET_MISSING");
    }

    const user = await new Account(
      createAppwriteSessionClient(session.secret),
    ).get();

    await ensurePersonForUser({
      userId: user.$id,
      name: user.name || user.email,
      email: user.email,
    });

    const response = NextResponse.redirect(new URL("/", origin));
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
      return NextResponse.redirect(getLoginUrl(origin, "auth_config"));
    }

    if (
      error instanceof AppwriteException &&
      error.type === "user_password_auth_disabled"
    ) {
      return NextResponse.redirect(getLoginUrl(origin, "password_disabled"));
    }

    return NextResponse.redirect(getLoginUrl(origin, "invalid_credentials"));
  }
}
