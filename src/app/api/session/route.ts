import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { backendFetch } from "@/lib/server/backend";
import { ACCESS_COOKIE, REFRESH_COOKIE, accessCookie, refreshCookie, rotateSession } from "@/lib/server/session";
import type { User } from "@/types/auth";

export const dynamic = "force-dynamic";

/** Hydrates the client session without ever exposing the raw tokens. */
export async function GET() {
  const store = await cookies();
  const access = store.get(ACCESS_COOKIE)?.value ?? null;
  const refresh = store.get(REFRESH_COOKIE)?.value ?? null;

  if (!access && !refresh) {
    return NextResponse.json({ data: { user: null } });
  }

  let upstream = access ? await backendFetch("/users/me", { token: access }) : null;
  let rotated = null;

  if ((!upstream || upstream.status === 401) && refresh) {
    rotated = await rotateSession(refresh);
    if (rotated) {
      upstream = await backendFetch("/users/me", { token: rotated.accessToken });
    }
  }

  if (!upstream || !upstream.ok) {
    const response = NextResponse.json({ data: { user: null } });
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  const payload = (await upstream.json()) as { data: User };
  const response = NextResponse.json({ data: { user: payload.data } });

  if (rotated) {
    const accessToken = accessCookie(rotated.accessToken, rotated.expiresIn);
    const refreshToken = refreshCookie(rotated.refreshToken, true);
    response.cookies.set(accessToken.name, accessToken.value, accessToken);
    response.cookies.set(refreshToken.name, refreshToken.value, refreshToken);
  }

  return response;
}
