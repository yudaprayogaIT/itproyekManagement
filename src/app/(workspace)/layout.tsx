import { AppShell } from "@/components/layout/app-shell";
import { getWorkspaceData } from "@/lib/data-access";
import { readPreviewSession } from "@/lib/preview-auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { safeWorkspaceRedirect } from "@/lib/preview-auth";
import { Suspense } from "react";

async function ProtectedWorkspace({ children }: { children: React.ReactNode }) {
  const session = await readPreviewSession();
  if (!session.user) {
    const requestedPath = (await headers()).get("x-itpm-request-path") ?? "/dashboard";
    redirect(`/login?next=${encodeURIComponent(safeWorkspaceRedirect(requestedPath))}${session.expired ? "&reason=expired" : ""}`);
  }
  const { navigation } = await getWorkspaceData();
  return <AppShell user={session.user} navigation={navigation}>{children}</AppShell>;
}

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={null}><ProtectedWorkspace>{children}</ProtectedWorkspace></Suspense>;
}
