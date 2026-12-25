import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Izinkan halaman & endpoint publik: landing, pricing, login, register, auth, webhook Midtrans, demo klien
  if (
    pathname.startsWith("/welcome") ||
    pathname.startsWith("/pricing") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/billing/webhook") ||
    pathname.startsWith("/demo") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Verifikasi awal keberadaan token sesi; verifikasi HMAC penuh dilakukan di setiap API route
  const sessionCookie = request.cookies.get("lh_session")?.value;

  if (!sessionCookie || !sessionCookie.includes(".")) {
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
