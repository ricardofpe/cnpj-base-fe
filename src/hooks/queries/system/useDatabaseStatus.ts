import { useQuery } from "@tanstack/react-query";
import { getDatabaseStatus } from "../../../services/system.service";

export function useDatabaseStatus() {
  return useQuery({
    queryKey: ["database-status"],
    queryFn: getDatabaseStatus,
  });
}
