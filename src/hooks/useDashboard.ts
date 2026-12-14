import { useQuery } from "@tanstack/react-query";
import { getProspects, getProspectStats } from "../services/cnpjs";

export function useDashboard() {
  const stats = useQuery({
    queryKey: ["prospect-stats"],
    queryFn: getProspectStats,
  });
  const prospects = useQuery({
    queryKey: ["prospects", "dashboard"],
    queryFn: () => getProspects({ page: 1, pageSize: 6, sortBy: "priority" }),
  });
  return { stats, prospects };
}
