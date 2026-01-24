import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import * as jose from "jose";

const JWT_SECRET = process.env.JWT_SECRET;

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    ["/login", "/register", "/favicon.ico"].includes(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/static") ||
    pathname.match(/\.(svg|png|jpg|jpeg|gif|ico|js|css|wasm)$/)
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get("jwt")?.value;
  if (!token) return NextResponse.redirect(new URL("/login", req.url));

  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    await jose.jwtVerify(token, secret, { clockTolerance: 0 });
    return NextResponse.next();
  } catch (err) {
    console.error("Token inválido ou expirado:", err);
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: ["/((?!login|register|api|_next|favicon.ico).*)"],
};
