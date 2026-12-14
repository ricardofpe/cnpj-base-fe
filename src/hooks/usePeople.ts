import { useQuery } from "@tanstack/react-query";
import { searchPeople } from "../services/people";

export function usePeople(search: string) {
  return useQuery({
    queryKey: ["people", search],
    queryFn: () => searchPeople(search),
  });
}
