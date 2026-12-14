import type { PaginatedResult, SocioSearchItem } from "../types/api";
import { request } from "./http";

export function searchPeople(search = "") {
  const query = new URLSearchParams({ page: "1", pageSize: "30" });
  if (search) query.set("search", search);
  return request<PaginatedResult<SocioSearchItem>>(
    `/socios?${query.toString()}`,
  );
}
