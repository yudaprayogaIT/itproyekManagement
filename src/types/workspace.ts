export interface PreviewUser {
  id: string;
  name: string;
  initials: string;
  displayRole: string;
  team: string;
  previewOnly: boolean;
}

export interface NavigationGroup {
  label: string;
  items: { label: string; href: string; icon: string; available: boolean }[];
}
