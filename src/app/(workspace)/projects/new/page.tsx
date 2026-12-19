import { redirect } from "next/navigation";
import { EmptyState } from "@/components/ui/state";
import { CreateProjectView } from "@/features/projects/create-project-view";
import { getCreateProjectData, getWorkspaceData } from "@/lib/data-access";
import { readPreviewSession } from "@/lib/preview-auth";

export default async function CreateProjectPage() {
  if (process.env.NODE_ENV !== "development") return <EmptyState title="Buat Proyek belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  const session = await readPreviewSession();
  if (!session.user) redirect("/login?next=%2Fprojects%2Fnew");
  const context = await getCreateProjectData();
  if (!context) return <EmptyState title="Formulir proyek tidak tersedia" detail="Akun pratinjau ini belum memiliki cakupan proyek dan aplikasi yang diperlukan." />;
  const { user } = await getWorkspaceData();
  return <CreateProjectView context={context} itOwnerName={user.name} />;
}
