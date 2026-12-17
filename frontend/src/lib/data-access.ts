import { cache } from "react";
import dashboardFixture from "../../data_dummy/dashboard.json";
import navigationFixture from "../../data_dummy/navigation.json";
import userFixture from "../../data_dummy/user.json";
import authFixture from "../../data_dummy/auth.json";
import requestsFixture from "../../data_dummy/requests.json";
import requestAccessFixture from "../../data_dummy/request-access.json";
import type { DashboardSnapshot } from "@/features/dashboard/types";
import type { RequestCatalog, RequestHeader, RequestPreviewAccess } from "@/features/requests/types";
import type { NavigationGroup, PreviewUser } from "@/types/workspace";

// Single read boundary for workspace and dashboard data. Replace fixture reads
// with REST requests here when backend integration is authorized.
const getPreviewData = cache(async () => {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Preview data is available only in development");
  }
  return {
    dashboard: dashboardFixture as DashboardSnapshot,
    navigation: navigationFixture as NavigationGroup[],
    user: userFixture as PreviewUser,
  };
});

export async function getWorkspaceData() {
  const { navigation, user } = await getPreviewData();
  return { navigation, user };
}

export async function getDashboardData() {
  const { dashboard, user } = await getPreviewData();
  return { dashboard, user };
}

export async function verifyPreviewCredentials(email: string, password: string) {
  if (process.env.NODE_ENV !== "development") return null;
  const { user } = await getPreviewData();
  return email.trim().toLowerCase() === authFixture.email && password === authFixture.password && user.id === authFixture.userId ? user : null;
}

export async function getPreviewUserById(id: string) {
  if (process.env.NODE_ENV !== "development") return null;
  const { user } = await getPreviewData();
  return user.id === id ? user : null;
}

export async function getRequestsData() {
  if (process.env.NODE_ENV !== "development") throw new Error("Request fixtures are available only in development");
  const { user } = await getPreviewData();
  const access = requestAccessFixture as RequestPreviewAccess;
  if (access.user_id !== user.id) throw new Error("Request preview scope does not match the current user");
  const catalog = requestsFixture.catalog as RequestCatalog;
  const requests = (requestsFixture.requests as RequestHeader[]).filter((request) =>
    request.submitted_by === user.id || access.can_view_department && access.department_ids.includes(request.requesting_department_id)
  );
  return { requests, catalog, access, user };
}
