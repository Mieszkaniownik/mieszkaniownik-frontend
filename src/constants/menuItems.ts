export interface MenuItem {
  label: string;
  path: string;
}

export const menuItems: MenuItem[] = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Alerty", path: "/alerts" },
  { label: "Dopasowania", path: "/matches" },
  { label: "Mapa", path: "/heatmap" },
];
