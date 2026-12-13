import { describe, expect, it } from "vitest";

/**
 * Opt-in smoke checks against the deployed API.
 * Run with `npm run test:live` (add LIVE_EMAIL / LIVE_PASSWORD for the auth flow).
 */
const LIVE = process.env.LIVE_API === "1";
const BASE = `${(process.env.LIVE_API_URL ?? "https://51.21.15.38").replace(/\/$/, "")}/api/v1`;

async function call(path: string, init?: RequestInit) {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers },
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

describe.skipIf(!LIVE)("live API", () => {
  it("answers the health probe", async () => {
    const { status, body } = await call("/health");

    expect([200, 503]).toContain(status);
    if (status === 200) expect(body.data).toBeTruthy();
  });

  it("serves the public catalog vocabularies", async () => {
    const { status, body } = await call("/catalog/options");

    expect(status).toBe(200);
    expect(Array.isArray(body.data.category)).toBe(true);
    expect(body.data.category.length).toBeGreaterThan(0);
    expect(Array.isArray(body.data.priceCategory)).toBe(true);
    expect(Array.isArray(body.data.circularUsage)).toBe(true);
  });

  it("rejects the catalog without a token", async () => {
    const { status, body } = await call("/products");

    expect(status).toBe(401);
    expect(body.error.code).toBe("UNAUTHENTICATED");
  });

  it("logs in, reads the profile and the own listings", async () => {
    const email = process.env.LIVE_EMAIL;
    const password = process.env.LIVE_PASSWORD;
    if (!email || !password) {
      console.warn("LIVE_EMAIL / LIVE_PASSWORD are not set — skipping the authenticated flow.");
      return;
    }

    const login = await call("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, rememberMe: false }),
    });
    expect(login.status).toBe(200);
    const tokens = login.body.data as { accessToken: string; refreshToken: string };
    expect(tokens.accessToken).toBeTruthy();

    const auth = { Authorization: `Bearer ${tokens.accessToken}` };

    const me = await call("/users/me", { headers: auth });
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe(email.toLowerCase());

    const mine = await call("/users/me/products?page=1&pageSize=6", { headers: auth });
    expect(mine.status).toBe(200);
    expect(Array.isArray(mine.body.data)).toBe(true);
    expect(mine.body.meta.page).toBe(1);

    const summary = await call("/dashboard/summary", { headers: auth });
    expect(summary.status).toBe(200);
    expect(summary.body.data.totals).toBeTruthy();

    const logout = await call("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken: tokens.refreshToken }),
    });
    expect([204, 400]).toContain(logout.status);
  });
});