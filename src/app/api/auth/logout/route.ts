import { Account } from "node-appwrite";
import { NextRequest, NextResponse } from "next/server";

import {
  authSessionCookieName,
  getLoginUrl,
} from "@/lib/auth";
import { createAppwriteSessionClient } from "@/lib/appwrite/server";

export async function POST(request: NextRequest) {
  const session = request.cookies.get(authSessionCookieName)?.value;
  const response = NextResponse.redirect(getLoginUrl(request.nextUrl.origin));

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
