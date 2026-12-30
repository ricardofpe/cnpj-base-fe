import type {
  CnpjDetail,
  CnpjListItem,
  PaginatedResult,
  ProspectStats,
} from "../types/api";
import { request } from "./api";
import type { PresenceStatus } from "./digitalPresence.service";

export interface ProspectParams {
  presence?: PresenceStatus;
  mei?: "S" | "N";
  quickBrowse?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  cnae?: string;
  situacao?: string;
  uf?: string;
  openedAfter?: string;
  openedBefore?: string;
}

export function getProspects(params: ProspectParams = {}, signal?: AbortSignal) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") query.set(key, String(value));
  });
  return request<PaginatedResult<CnpjListItem>>(`/cnpjs?${query.toString()}`, { signal });
}

export function getProspectStats(uf: string) {
  const query = new URLSearchParams({ uf });
  return request<ProspectStats>("/cnpjs/stats?" + query.toString());
}

export function getCnpjDetail(cnpj: string) {
  return request<CnpjDetail>(`/cnpjs/${encodeURIComponent(cnpj)}`);
}
