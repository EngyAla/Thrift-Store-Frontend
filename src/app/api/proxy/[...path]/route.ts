import { NextResponse, type NextRequest } from "next/server";
import { backendFetch, backendErrorCode } from "@/lib/server/backend";
import { ACCESS_COOKIE, REFRESH_COOKIE, accessCookie, refreshCookie, rotateSession } from "@/lib/server/session";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path: string[] }> };

function relay(upstream: Response, body: ArrayBuffer) {
  const headers = new Headers();
  const contentType = upstream.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  if (upstream.status === 204 || body.byteLength === 0) {
    return new NextResponse(null, { status: upstream.status, headers });
  }
  return new NextResponse(body, { status: upstream.status, headers });
}

async function handle(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const target = `/${path.join("/")}${request.nextUrl.search}`;
  const method = request.method.toUpperCase();
  const body =
    method === "GET" || method === "HEAD" ? undefined : await request.arrayBuffer();
  const contentType = request.headers.get("content-type");

  const forward = (token: string | null) =>
    backendFetch(target, {
      method,
      token,
      headers: contentType ? { "content-type": contentType } : undefined,
      body: body && body.byteLength > 0 ? body : undefined,
      signal: request.signal,
    });

  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value ?? null;
  let upstream = await forward(accessToken);
  let rotated = null;

  if (upstream.status === 401) {
    const code = await backendErrorCode(upstream);
    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value ?? null;
    if (code === "UNAUTHENTICATED" && refreshToken) {
      rotated = await rotateSession(refreshToken);
      if (rotated) upstream = await forward(rotated.accessToken);
    }
  }

  const response = relay(upstream, await upstream.arrayBuffer());
  if (rotated) {
    const access = accessCookie(rotated.accessToken, rotated.expiresIn);
    const refresh = refreshCookie(rotated.refreshToken, true);
    response.cookies.set(access.name, access.value, access);
    response.cookies.set(refresh.name, refresh.value, refresh);
  }
  return response;
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
