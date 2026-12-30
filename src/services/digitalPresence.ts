import { request } from "./http";

export const presenceLabels = {
  SITE: "Site provável",
  SOCIAL: "Redes sociais prováveis",
  MAPS: "Google Maps provável",
  NOT_FOUND: "Sem site encontrado",
  UNVERIFIED: "Não verificado",
} as const;
export type PresenceStatus = keyof typeof presenceLabels;
export type PresenceChannel = "SITE" | "INSTAGRAM" | "FACEBOOK" | "TIKTOK" | "LINKEDIN" | "MAPS" | "SOCIAL";
export type PresenceChannels = Partial<Record<PresenceChannel, string>>;
export const channelLabels: Record<PresenceChannel, string> = { SITE: "Site provável", INSTAGRAM: "Instagram provável", FACEBOOK: "Facebook provável", TIKTOK: "TikTok provável", LINKEDIN: "LinkedIn provável", MAPS: "Google Maps provável", SOCIAL: "Rede social provável" };
export type Presence = { cnpj: string; status: PresenceStatus; url: string | null; checkedAt: string; source: string; channels?: PresenceChannels };
export type PresenceResponse = { configured: boolean; provider: string; hasKey: boolean; batchJobs?: boolean; pendingCnpjs?: string[]; records: Record<string, Presence> };

export async function getPresence(cnpjs: string[]): Promise<PresenceResponse> {
  const chunks = [];
  for (let i = 0; i < cnpjs.length; i += 100) chunks.push(cnpjs.slice(i, i + 100));
  if (!chunks.length) return request<PresenceResponse>("/digital-presence");
  const responses = await Promise.all(chunks.map(chunk => request<PresenceResponse>(`/digital-presence?cnpjs=${chunk.join(",")}`)));
  return { ...responses[0], pendingCnpjs: responses.flatMap(response => response.pendingCnpjs || []),
    records: Object.assign({}, ...responses.map(response => response.records)) };
}

export function verifyPresence(cnpjs: string[]) {
  return request<{ results: Presence[]; errors: Array<{ cnpj: string; message: string }> }>("/digital-presence/verify", {
    method: "POST", body: JSON.stringify({ cnpjs }),
  });
}

export function verifyPresenceDirect(cnpjs: string[]) {
  return request<{ results: Presence[]; errors: Array<{ cnpj: string; message: string }> }>("/digital-presence/verify-direct", {
    method: "POST", body: JSON.stringify({ cnpjs }),
  });
}

export function saveManualPresence(cnpj: string, status: PresenceStatus, url: string) {
  return request<Presence | null>(`/digital-presence/${cnpj}`, { method: "PUT", body: JSON.stringify({ status, url }) });
}

export function savePresenceChannels(cnpj: string, channels: PresenceChannels) {
  return request<Presence | null>(`/digital-presence/${cnpj}`, { method: "PUT", body: JSON.stringify({ channels }) });
}

export type PresenceJob = { id: string; status: "draft" | "queued" | "running" | "waiting" | "paused" | "cancelled" | "completed"; scanning: boolean; selectionOnly: boolean; message: string | null; total: number; done: number; partial: number; failed: number; skipped: number };
const jobsPath = "/digital-presence/jobs";
export type PresenceSelection = { cnpjs: string[]; companies: Array<{ cnpj: string; name: string | null }>; unverified: number };
export function getPresenceSelection() {
  return request<PresenceSelection>("/digital-presence/selection");
}
export function setPresenceSelection(cnpj: string, selected: boolean) {
  return request<PresenceSelection>(`/digital-presence/selection/${cnpj}`, { method: "PUT", body: JSON.stringify({ selected }) });
}
export function setPresenceSelectionMany(cnpjs: string[], selected: boolean) {
  return request<PresenceSelection>("/digital-presence/selection", { method: "PUT", body: JSON.stringify({ cnpjs, selected }) });
}
export function createPresenceJob(recheck = false) {
  return request<PresenceJob>(jobsPath, { method: "POST", body: JSON.stringify({ recheck }) });
}
export function presenceJobAction(id: string, action: "start" | "cancel") {
  return request<PresenceJob>(`${jobsPath}/${id}/${action}`, { method: "POST" });
}
export function getPresenceJob(id: string) { return request<PresenceJob>(`${jobsPath}/${id}`); }
