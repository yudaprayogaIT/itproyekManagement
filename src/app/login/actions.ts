"use server";

import { verifyPreviewCredentials } from "@/lib/data-access";
import { clearPreviewSession, isPreviewMode, setPreviewSession } from "@/lib/preview-auth";

export async function loginPreview(email: string, password: string) {
  if (!isPreviewMode()) return { ok: false, message: "Pratinjau login tidak tersedia pada production." };
  const user = await verifyPreviewCredentials(email, password);
  if (!user) return { ok: false, message: "Email atau kata sandi tidak sesuai." };
  await setPreviewSession(user.id);
  return { ok: true, message: "" };
}

export async function logoutPreview() {
  await clearPreviewSession();
}
