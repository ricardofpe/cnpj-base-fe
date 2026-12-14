import type {
  CnpjDetail,
  CnpjListItem,
  PaginatedResult,
  ProspectStats,
} from "../types/api";
import { request } from "./http";

export interface ProspectParams {
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  uf?: string;
}

export function getProspects(params: ProspectParams = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") query.set(key, String(value));
  });
  return request<PaginatedResult<CnpjListItem>>(`/cnpjs?${query.toString()}`);
}

export function getProspectStats() {
  return request<ProspectStats>("/cnpjs/stats");
}

export function getCnpjDetail(cnpj: string) {
  return request<CnpjDetail>(`/cnpjs/${encodeURIComponent(cnpj)}`);
}
