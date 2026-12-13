import "server-only";
import { cookies } from "next/headers";
import type { SessionTokens } from "@/types/auth";
import { backendFetch } from "./backend";

export const ACCESS_COOKIE = "rv_access";
export const REFRESH_COOKIE = "rv_refresh";

const SEVEN_DAYS = 60 * 60 * 24 * 7;
const THIRTY_DAYS = 60 * 60 * 24 * 30;

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export function accessCookie(token: string, expiresIn?: number) {
  return {
    name: ACCESS_COOKIE,
    value: token,
    ...cookieOptions(Math.max(60, expiresIn ?? 900)),
  };
}

export function refreshCookie(token: string, rememberMe = false) {
  return {
    name: REFRESH_COOKIE,
    value: token,
    ...cookieOptions(rememberMe ? THIRTY_DAYS : SEVEN_DAYS),
  };
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value ?? null;
}

export async function getRefreshToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value ?? null;
}

/** Exchanges a refresh token for a rotated pair. Returns null when rejected. */
export async function rotateSession(refreshToken: string): Promise<SessionTokens | null> {
  const response = await backendFetch("/auth/refresh", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) return null;

  const payload = (await response.json()) as { data?: SessionTokens };
  return payload.data?.accessToken && payload.data.refreshToken ? payload.data : null;
}
