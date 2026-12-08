import { Account } from "node-appwrite";
import { NextRequest, NextResponse } from "next/server";

import {
  authSessionCookieName,
  getLoginUrl,
} from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";
import { createAppwriteSessionClient } from "@/lib/appwrite/server";

export async function POST(request: NextRequest) {
  const session = request.cookies.get(authSessionCookieName)?.value;
  const response = NextResponse.redirect(
    isAuthRequired()
      ? getLoginUrl(request.nextUrl.origin)
      : new URL("/", request.nextUrl.origin),
    303,
  );

  response.cookies.delete(authSessionCookieName);

  if (!session) {
    return response;
  }

  try {
    await new Account(createAppwriteSessionClient(session)).deleteSession({
      sessionId: "current",
    });
  } catch {
    // A local cookie is still cleared when the remote session has expired.
  }

  return response;
}
