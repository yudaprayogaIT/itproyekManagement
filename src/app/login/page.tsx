import { Suspense } from "react";
import { redirect } from "next/navigation";
import { readPreviewSession, safeWorkspaceRedirect } from "@/lib/preview-auth";
import { LoginView } from "./login-view";

type LoginQuery = { next?: string; reason?: string };

async function LoginContent({ searchParams }: { searchParams: Promise<LoginQuery> }) {
  const query = await searchParams;
  const session = await readPreviewSession();
  if (session.user) redirect(safeWorkspaceRedirect(query.next));
  return <LoginView destination={safeWorkspaceRedirect(query.next)} expired={session.expired || query.reason === "expired"} previewAvailable={process.env.NODE_ENV === "development"} />;
}

export default function LoginPage({ searchParams }: { searchParams: Promise<LoginQuery> }) {
  return <Suspense fallback={null}><LoginContent searchParams={searchParams} /></Suspense>;
}
