import type { Metadata } from "next";
import { ProfileForm } from "@/features/account/components/profile-form";

export const metadata: Metadata = { title: "Edit profile" };

export default function AccountEditPage() {
  return <ProfileForm />;
}