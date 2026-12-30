import { CheckCircle2, ContactRound, FileText, UsersRound } from "lucide-react";
import { useState } from "react";
import { useTracking } from "../../hooks/queries/developerWorkspace/useDeveloperWorkspace";
import { isAccompanied, type Stage } from "../../lib/prospecting";

export type PipelineFilter = Stage | "ALL" | "CONTACTED_ANY";

function dayKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function usePipelinePage() {
  const tracking = useTracking();
  const [selected, setSelected] = useState<string>();
  const [filter, setFilter] = useState<PipelineFilter>("ALL");

  const entries = Object.entries(tracking.records).filter(([, record]) => isAccompanied(record.stage));
  const trackedCnpjs = new Set(entries.map(([cnpj]) => cnpj));
  const contacts = tracking.contacts.filter(contact => trackedCnpjs.has(contact.cnpj));
  const contacted = new Set(contacts.map(contact => contact.cnpj));
  const won = entries.filter(([, record]) => record.stage === "WON").length;
  const proposals = entries.filter(([, record]) => record.stage === "PROPOSAL").length;

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return {
      key: dayKey(date),
      label: date.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
      count: contacts.filter(contact => dayKey(new Date(contact.createdAt)) === dayKey(date)).length,
    };
  });
  const maxDay = Math.max(1, ...days.map(day => day.count));

  const visible = entries
    .filter(([cnpj, record]) => filter === "ALL" || (filter === "CONTACTED_ANY" ? contacted.has(cnpj) : record.stage === filter))
    .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt));

  const metrics = [
    { label: "Acompanhadas", value: entries.length, icon: UsersRound, filter: "ALL" as const },
    { label: "Em proposta", value: proposals, icon: FileText, filter: "PROPOSAL" as const },
    { label: "Com contato", value: contacted.size, icon: ContactRound, filter: "CONTACTED_ANY" as const },
    { label: "Fechadas", value: won, icon: CheckCircle2, filter: "WON" as const },
  ];

    return { tracking, selected, setSelected, filter, setFilter, entries, contacts, days, maxDay, visible, metrics };
}
