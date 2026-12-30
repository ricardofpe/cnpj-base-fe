import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getProspects } from "../../../services/cnpjs.service";

export function useAccountingCompanies({
  search,
  uf,
  page,
  pageSize,
}: {
  search: string;
  uf: string;
  page: number;
  pageSize: number;
}) {
  return useQuery({
    queryKey: ["accounting-companies", search, uf, page, pageSize],
    staleTime: 60_000,
    retry: 1,
    placeholderData: keepPreviousData,
    queryFn: () =>
      getProspects({
        search,
        cnae: "6920601",
        situacao: "02",
        uf,
        page,
        pageSize,
        sortBy: "opened",
      }),
  });
}
