import { useQuery } from "@tanstack/react-query";
import { getProspects } from "../services/cnpjs";

export function useProspects(search: string, page = 1) {
  return useQuery({
    queryKey: ["prospects", search, page],
    queryFn: () =>
      getProspects({ search, page, pageSize: 12, sortBy: "priority" }),
  });
}
