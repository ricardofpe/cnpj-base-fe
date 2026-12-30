import { ChartNoAxesCombined, Code2, Radar, Settings } from "lucide-react";

export const workspaceNavigation = [
  { path: "/prospects", label: "Prospecção", command: "prospects", icon: Radar },
  { path: "/pipeline", label: "Funil", command: "pipeline", icon: ChartNoAxesCombined },
  { path: "/offer", label: "Minha oferta", command: "offer", icon: Code2 },
] as const;

export const settingsNavigation = {
  path: "/settings", label: "Configurações", command: "settings", icon: Settings,
} as const;
