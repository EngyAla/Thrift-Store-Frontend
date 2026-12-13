import { afterEach, describe, expect, it, vi } from "vitest";
import { profileService } from "@/services/profile.service";
import { dataResponse, emptyResponse, installFetch, sentRequest } from "../helpers";

afterEach(() => vi.unstubAllGlobals());

const user = {
  id: "u1",
  fullName: "Nour Ahmed",
  email: "nour@example.com",
  city: "Cairo",
  country: null,
  profileImageUrl: null,
  createdAt: "2026-12-07T10:00:00.000Z",
};

describe("profileService", () => {
  it("reads the current profile", async () => {
    const fetchMock = installFetch([dataResponse(user)]);

    const profile = await profileService.get();

    expect(profile.fullName).toBe("Nour Ahmed");
    expect(sentRequest(fetchMock).url).toBe("/api/proxy/users/me");
  });

  it("patches the editable fields", async () => {
    const fetchMock = installFetch([dataResponse({ ...user, city: null })]);

    const updated = await profileService.update({ fullName: "Nour A.", city: null });

    expect(updated.city).toBeNull();
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/users/me");
    expect(request.method).toBe("PATCH");
    expect(JSON.parse(String(request.body))).toEqual({ fullName: "Nour A.", city: null });
  });

  it("uploads a new avatar as multipart", async () => {
    const fetchMock = installFetch([
      dataResponse({ ...user, profileImageUrl: "https://res.cloudinary.com/demo/avatar.jpg" }, 201),
    ]);
    const file = new File(["binary"], "avatar.png", { type: "image/png" });

    const updated = await profileService.uploadAvatar(file);

    expect(updated.profileImageUrl).toContain("avatar.jpg");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/users/me/avatar");
    expect(request.method).toBe("POST");
    expect(request.headers["Content-Type"]).toBeUndefined();
    const formData = request.body as FormData;
    expect((formData.get("file") as File).name).toBe("avatar.png");
  });

  it("removes the avatar", async () => {
    const fetchMock = installFetch([emptyResponse(204)]);

    await expect(profileService.removeAvatar()).resolves.toBeUndefined();

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/users/me/avatar");
    expect(request.method).toBe("DELETE");
  });
});