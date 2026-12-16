import dashboardFixture from "../../../data_dummy/dashboard.json";
import userFixture from "../../../data_dummy/user.json";
import navigationFixture from "../../../data_dummy/navigation.json";
import type { DashboardSnapshot, NavigationGroup, PreviewUser } from "./types";
import { cache } from "react";

// One read boundary. Replace this module with a request-scoped REST client in a later stage.
// The fixture is never returned by a production build.
export const getDashboardPreview = cache(async (): Promise<{
  dashboard: DashboardSnapshot;
  user: PreviewUser;
  navigation: NavigationGroup[];
}> => {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Dashboard fixture is available only in development");
  }
  return {
    dashboard: dashboardFixture as DashboardSnapshot,
    user: userFixture as PreviewUser,
    navigation: navigationFixture as NavigationGroup[],
  };
});
