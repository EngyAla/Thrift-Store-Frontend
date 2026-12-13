import { apiClient } from "./api-client";
import type { UpdateProfileInput, User } from "@/types/auth";

export const profileService = {
  get: () => apiClient.get<User>("/users/me"),

  update: (input: UpdateProfileInput) => apiClient.patch<User>("/users/me", input),

  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.upload<User>("/users/me/avatar", formData);
  },

  removeAvatar: () => apiClient.delete<{ message: string } | undefined>("/users/me/avatar"),
};
