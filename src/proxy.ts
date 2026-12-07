import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { authSessionCookieName, isAuthRequired } from "@/lib/auth-config";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (!isAuthRequired()) {
    if (pathname === "/login") {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  }

  if (pathname === "/login" || pathname === "/oauth") {
    if (pathname === "/login" && request.cookies.has(authSessionCookieName)) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  }

  if (!request.cookies.has(authSessionCookieName)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
