import { useQuery } from "@tanstack/react-query";
import { getCnpjDetail } from "../../../services/cnpjs.service";

export function useCnpjDetail(cnpj?: string) {
  return useQuery({
    queryKey: ["cnpj-detail", cnpj],
    queryFn: () => getCnpjDetail(cnpj!),
    enabled: Boolean(cnpj),
  });
}
