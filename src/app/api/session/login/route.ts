import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/server/backend";
import { accessCookie, refreshCookie } from "@/lib/server/session";
import type { AuthSessionPayload } from "@/types/auth";

export const dynamic = "force-dynamic";

type LoginBody = { email?: string; password?: string; rememberMe?: boolean };

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { error: { code: "VALIDATION_FAILED", message: "Enter your email and password." } },
      { status: 400 },
    );
  }

  if (!body.email?.trim() || !body.password) {
    return NextResponse.json(
      { error: { code: "VALIDATION_FAILED", message: "Enter your email and password." } },
      { status: 400 },
    );
  }

  const rememberMe = Boolean(body.rememberMe);
  const upstream = await backendFetch("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: body.email.trim().toLowerCase(), password: body.password, rememberMe }),
  });

  const text = await upstream.text();
  if (!upstream.ok) {
    return new NextResponse(text, {
      status: upstream.status,
      headers: { "content-type": "application/json" },
    });
  }

  const { data } = JSON.parse(text) as { data: AuthSessionPayload };
  const response = NextResponse.json({ data: { user: data.user } });
  const access = accessCookie(data.accessToken, data.expiresIn);
  const refresh = refreshCookie(data.refreshToken, rememberMe);
  response.cookies.set(access.name, access.value, access);
  response.cookies.set(refresh.name, refresh.value, refresh);
  return response;
}
