import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/server/backend";
import { accessCookie, refreshCookie } from "@/lib/server/session";
import type { AuthSessionPayload, RegisterInput } from "@/types/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Partial<RegisterInput>;
  try {
    body = (await request.json()) as Partial<RegisterInput>;
  } catch {
    body = {};
  }

  const upstream = await backendFetch("/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      fullName: body.fullName?.trim(),
      email: body.email?.trim().toLowerCase(),
      password: body.password,
      confirmPassword: body.confirmPassword,
    }),
  });

  const text = await upstream.text();
  if (!upstream.ok) {
    return new NextResponse(text, {
      status: upstream.status,
      headers: { "content-type": "application/json" },
    });
  }

  const parsed = JSON.parse(text) as { data?: Partial<AuthSessionPayload> };
  let data = parsed.data ?? {};

  // The backend registers without issuing tokens; open the session with a login in that case.
  if (!data.accessToken || !data.refreshToken) {
    const login = await backendFetch("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: body.email?.trim().toLowerCase(),
        password: body.password,
        rememberMe: false,
      }),
    });

    if (!login.ok) {
      const loginText = await login.text();
      return new NextResponse(loginText, {
        status: login.status,
        headers: { "content-type": "application/json" },
      });
    }

    const loggedIn = JSON.parse(await login.text()) as { data?: Partial<AuthSessionPayload> };
    data = { ...data, ...loggedIn.data };
  }

  const response = NextResponse.json({ data: { user: data.user } }, { status: 201 });
  const access = accessCookie(data.accessToken ?? "", data.expiresIn);
  const refresh = refreshCookie(data.refreshToken ?? "", false);
  if (data.accessToken && data.refreshToken) {
    response.cookies.set(access.name, access.value, access);
    response.cookies.set(refresh.name, refresh.value, refresh);
  }
  return response;
}
