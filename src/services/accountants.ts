import type { AccountantRecord, PaginatedResult } from "../types/api";
import { request } from "./http";

export function getAccountants(search = "") {
  const query = new URLSearchParams({ page: "1", pageSize: "50" });
  if (search) query.set("search", search);
  return request<PaginatedResult<AccountantRecord>>(
    `/accountants?${query.toString()}`,
  );
}
