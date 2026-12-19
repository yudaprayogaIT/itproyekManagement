import { EmptyState } from "@/components/ui/state";
import { ProjectRegistryView } from "@/features/projects/project-registry-view";
import { getCreateProjectData, getProjectsData } from "@/lib/data-access";

export default async function ProjectsPage() {
  if (process.env.NODE_ENV !== "development") {
    return <EmptyState title="Daftar Proyek belum tersedia" detail="Integrasi REST dan otorisasi backend belum tersedia pada build production." />;
  }
  const data = await getProjectsData();
  if (!data) {
    return <EmptyState title="Akses proyek tidak tersedia" detail="Akun pratinjau ini tidak memiliki cakupan registry proyek." />;
  }
  return <ProjectRegistryView {...data} canOpenCreate={Boolean(await getCreateProjectData())} />;
}
