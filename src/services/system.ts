import type { DatabaseRuntimeInfo } from "../types/api";
import { request } from "./http";

export function getDatabaseStatus() {
  return request<DatabaseRuntimeInfo>("/system/database");
}
