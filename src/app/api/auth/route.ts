import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { pin } = (await req.json()) as { pin?: string };
    const requiredPin = process.env.APP_ACCESS_PIN || "123456";

    if (!pin || pin !== requiredPin) {
      return NextResponse.json({ error: "PIN akses tidak sesuai." }, { status: 401 });
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set("rsn_auth_session", requiredPin, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 hari
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete("rsn_auth_session");
  return res;
}
