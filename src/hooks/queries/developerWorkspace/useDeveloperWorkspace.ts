import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { emptyProfile, type ContactChannel, type DeveloperProfile, type Tracking } from "../../../lib/prospecting";
import {
  getDeveloperWorkspace,
  logDeveloperContact,
  removeTracking,
  saveDeveloperProfile,
  saveTracking,
  type DeveloperWorkspace,
} from "../../../services/developerWorkspace.service";
import { developerWorkspaceKeys } from "./developerWorkspaceKeys";

export function useWorkspace() {
  return useQuery({ queryKey: developerWorkspaceKeys.all, queryFn: getDeveloperWorkspace });
}

export function useTracking() {
  const query = useWorkspace();
  const client = useQueryClient();

  async function save(cnpj: string, entry: Tracking) {
    const saved = await saveTracking(cnpj, entry);
    client.setQueryData<DeveloperWorkspace>(developerWorkspaceKeys.all, old => old ? {
      ...old, records: { ...old.records, [cnpj]: { ...old.records[cnpj], ...saved } },
    } : old);
    void client.invalidateQueries({ queryKey: developerWorkspaceKeys.all });
    void client.invalidateQueries({ queryKey: ["presence-selection"] });
  }

  async function logContact(cnpj: string, channel: ContactChannel, note: string) {
    const contact = await logDeveloperContact(cnpj, channel, note);
    client.setQueryData<DeveloperWorkspace>(developerWorkspaceKeys.all, old => old ? {
      ...old, contacts: [contact, ...old.contacts],
      records: { ...old.records, [cnpj]: {
        stage: !old.records[cnpj] || old.records[cnpj].stage === "NEW" ? "CONTACTED" : old.records[cnpj].stage,
        notes: old.records[cnpj]?.notes || "", updatedAt: contact.createdAt,
      } },
    } : old);
    void client.invalidateQueries({ queryKey: developerWorkspaceKeys.all });
    void client.invalidateQueries({ queryKey: ["presence-selection"] });
  }

  async function remove(cnpj: string) {
    await removeTracking(cnpj);
    client.setQueryData<DeveloperWorkspace>(developerWorkspaceKeys.all, old => {
      if (!old) return old;
      const records = { ...old.records };
      delete records[cnpj];
      return { ...old, records, contacts: old.contacts.filter(contact => contact.cnpj !== cnpj) };
    });
    void client.invalidateQueries({ queryKey: developerWorkspaceKeys.all });
  }

  return {
    records: query.data?.records ?? {}, contacts: query.data?.contacts ?? [],
    profile: query.data?.profile ?? emptyProfile, save, remove, logContact,
    loading: query.isLoading, error: query.isError,
  };
}

export function useSaveDeveloperProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (profile: DeveloperProfile) => saveDeveloperProfile(profile),
    onSuccess: profile => {
      client.setQueryData<DeveloperWorkspace>(developerWorkspaceKeys.all, old => old ? { ...old, profile } : old);
    },
  });
}
