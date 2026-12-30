import type { DatabaseRuntimeInfo } from "../types/api";
import { request } from "./api";

export function getDatabaseStatus() {
  return request<DatabaseRuntimeInfo>("/system/database");
}
