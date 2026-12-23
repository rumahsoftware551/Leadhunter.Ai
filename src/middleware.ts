import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Izinkan halaman publik: login, API auth, halaman demo prototype klien, dan aset Next.js
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/demo") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const requiredPin = process.env.APP_ACCESS_PIN;
  // Jika APP_ACCESS_PIN belum diset, izinkan akses sementara (untuk kemudahan testing lokal)
  if (!requiredPin) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("rsn_auth_session")?.value;

  if (sessionCookie !== requiredPin) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
