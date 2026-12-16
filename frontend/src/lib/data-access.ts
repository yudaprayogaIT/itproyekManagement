import { cache } from "react";
import dashboardFixture from "../../data_dummy/dashboard.json";
import navigationFixture from "../../data_dummy/navigation.json";
import userFixture from "../../data_dummy/user.json";
import authFixture from "../../data_dummy/auth.json";
import type { DashboardSnapshot } from "@/features/dashboard/types";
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
