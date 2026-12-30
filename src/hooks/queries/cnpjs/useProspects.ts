import { useQuery } from "@tanstack/react-query";
import { getProspects } from "../../../services/cnpjs.service";

export function useProspects(search: string, page = 1, uf = "") {
  return useQuery({
    queryKey: ["prospects", search, page, uf],
    queryFn: () =>
      getProspects({ search, page, pageSize: 12, sortBy: "opened", uf }),
  });
}
