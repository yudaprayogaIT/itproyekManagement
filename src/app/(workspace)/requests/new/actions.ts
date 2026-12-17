"use server";

import { revalidatePath } from "next/cache";
import { readPreviewSession, isPreviewMode } from "@/lib/preview-auth";
import { getCreateRequestData, savePreviewRequestData } from "@/lib/data-access";
import { getMissingFields, requestFormSchema, type MissingField } from "@/features/requests/create-validation";
import type { AdministrativeState } from "@/features/requests/types";

export type SaveRequestResult =
  | { ok: true; id: string; code: string; state: AdministrativeState }
  | { ok: false; message: string; missing?: MissingField[] };

export async function saveRequestPreview(payload: unknown, draftId: string | null, submit: boolean): Promise<SaveRequestResult> {
  if (!isPreviewMode()) return { ok: false, message: "Penyimpanan preview hanya tersedia di mode development." };
  const session = await readPreviewSession();
  if (!session.user) return { ok: false, message: "Sesi preview berakhir. Masuk kembali untuk melanjutkan." };
  const parsed = requestFormSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, message: "Data formulir tidak valid. Periksa isian lalu coba lagi." };
  try {
    const { catalog, access, routingPolicy } = await getCreateRequestData();
    if (!access.can_create_draft) return { ok: false, message: "Akun preview ini tidak memiliki akses membuat permintaan." };
    if (submit) {
      const missing = getMissingFields(parsed.data, catalog, access, routingPolicy);
      if (missing.length > 0) return { ok: false, message: "Permintaan belum lengkap. Periksa daftar isian wajib pada bagian Tinjau & kirim.", missing };
    }
    const saved = await savePreviewRequestData(parsed.data, draftId, submit);
    revalidatePath("/requests");
    return { ok: true, ...saved };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Permintaan belum dapat disimpan. Coba lagi." };
  }
}
