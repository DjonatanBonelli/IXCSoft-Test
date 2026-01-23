import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import * as jose from "jose"; 

const JWT_SECRET = process.env.JWT_SECRET;

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    ["/login", "/register", "/favicon.ico"].includes(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(svg|png|jpg|jpeg|gif|ico|js|css|wasm)$/)
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get("jwt")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    
    await jose.jwtVerify(token, secret, {
      clockTolerance: 0, 
    });

    return NextResponse.next();
  } catch (err) {
    if (err instanceof jose.errors.JWTExpired || (err as any).code === 'ERR_JWT_EXPIRED') {
      console.error("Token expirado:", err);
    } else {
      console.error("Token inválido:", err);
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: ["/((?!login|register|api|_next|favicon.ico).*)"],
};