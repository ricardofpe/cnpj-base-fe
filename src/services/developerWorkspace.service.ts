import type { Contact, ContactChannel, DeveloperProfile, Tracking } from "../lib/prospecting";
import { request } from "./api";

export type TrackingMap = Record<string, Tracking>;
export type DeveloperWorkspace = {
  profile: DeveloperProfile;
  records: TrackingMap;
  contacts: Contact[];
};

export function getDeveloperWorkspace() {
  return request<DeveloperWorkspace>("/developer-workspace");
}

export function saveTracking(cnpj: string, entry: Tracking) {
  return request<Tracking>(`/developer-workspace/tracking/${cnpj}`, {
    method: "PUT",
    body: JSON.stringify(entry),
  });
}

export function logDeveloperContact(cnpj: string, channel: ContactChannel, note: string) {
  return request<Contact>(`/developer-workspace/contacts/${cnpj}`, {
    method: "POST",
    body: JSON.stringify({ channel, note }),
  });
}

export function removeTracking(cnpj: string) {
  return request<{ deleted: boolean }>(`/developer-workspace/tracking/${cnpj}`, { method: "DELETE" });
}

export function saveDeveloperProfile(profile: DeveloperProfile) {
  return request<DeveloperProfile>("/developer-workspace/profile", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
}
