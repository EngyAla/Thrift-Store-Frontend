import { afterEach, describe, expect, it, vi } from "vitest";
import { authService } from "@/services/auth.service";
import { dataResponse, emptyResponse, installFetch, sentRequest } from "../helpers";

afterEach(() => vi.unstubAllGlobals());

describe("authService", () => {
  it("logs in through the session route handler", async () => {
    const fetchMock = installFetch([dataResponse({ user: { id: "u1", email: "nour@example.com" } })]);

    const result = await authService.login({ email: "nour@example.com", password: "secret123", rememberMe: true });

    expect(result.user.id).toBe("u1");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/session/login");
    expect(request.method).toBe("POST");
    expect(JSON.parse(String(request.body))).toEqual({
      email: "nour@example.com",
      password: "secret123",
      rememberMe: true,
    });
  });

  it("registers through the session route handler", async () => {
    const fetchMock = installFetch([dataResponse({ user: { id: "u2" } }, 201)]);

    await authService.register({
      fullName: "Nour Ahmed",
      email: "nour@example.com",
      password: "secret123",
      confirmPassword: "secret123",
    });

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/session/register");
    expect(JSON.parse(String(request.body)).fullName).toBe("Nour Ahmed");
  });

  it("logs out with an empty POST", async () => {
    const fetchMock = installFetch([emptyResponse(204)]);

    await expect(authService.logout()).resolves.toBeUndefined();

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/session/logout");
    expect(request.method).toBe("POST");
    expect(request.body).toBeUndefined();
  });

  it("reads the current user from the session route handler", async () => {
    const fetchMock = installFetch([dataResponse({ user: null })]);

    await expect(authService.currentUser()).resolves.toEqual({ user: null });

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/session");
    expect(request.method).toBe("GET");
  });

  it("requests a password reset email", async () => {
    const fetchMock = installFetch([dataResponse({ message: "If that address exists, a link is on its way." }, 202)]);

    const result = await authService.forgotPassword({ email: "nour@example.com" });

    expect(result.message).toContain("link");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/auth/forgot-password");
    expect(request.method).toBe("POST");
    expect(JSON.parse(String(request.body))).toEqual({ email: "nour@example.com" });
  });

  it("completes the password reset", async () => {
    const fetchMock = installFetch([emptyResponse(204)]);

    await expect(
      authService.resetPassword({ token: "abc123", password: "secret123", confirmPassword: "secret123" }),
    ).resolves.toBeUndefined();

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/auth/reset-password");
    expect(JSON.parse(String(request.body))).toEqual({
      token: "abc123",
      password: "secret123",
      confirmPassword: "secret123",
    });
  });
});