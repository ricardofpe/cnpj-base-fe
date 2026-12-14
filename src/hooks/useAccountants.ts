import { useQuery } from "@tanstack/react-query";
import { getAccountants } from "../services/accountants";

export function useAccountants(search: string) {
  return useQuery({
    queryKey: ["accountants", search],
    queryFn: () => getAccountants(search),
  });
}
