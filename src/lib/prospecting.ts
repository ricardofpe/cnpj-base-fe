import type { CnpjListItem } from "../types/api";

export const stages = [["NEW", "Nova"], ["CONTACT_UNAVAILABLE", "Contato indisponível"], ["CONTACTED", "Contatada"], ["REPLIED", "Respondeu"], ["PROPOSAL", "Proposta"], ["WON", "Cliente"], ["LOST", "Encerrada"]] as const;
export type Stage = typeof stages[number][0];
export function isAccompanied(stage: Stage) { return stage !== "NEW"; }
export type Tracking = { stage: Stage; notes: string; updatedAt: string; companyName?: string | null; uf?: string | null; cnaePrincipal?: string | null; dataInicioAtividade?: string | null };
export const contactChannels = [["PHONE", "Telefone"], ["EMAIL", "E-mail"], ["WHATSAPP", "WhatsApp"], ["OTHER", "Outro"]] as const;
export type ContactChannel = typeof contactChannels[number][0];
export type Contact = { id: string; cnpj: string; channel: ContactChannel; note: string; createdAt: string };
export type DeveloperProfile = { name: string; services: string; portfolio: string };
export const emptyProfile: DeveloperProfile = { name: "", services: "", portfolio: "" };

export function readLocal<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}
export function writeLocal(key: string, value: unknown) { localStorage.setItem(key, JSON.stringify(value)); }
export const trackingKey = "cnpj-base:tracking:v1";
export const profileKey = "cnpj-base:developer:v1";
export function serviceIdea(cnae = "") {
  const sector = (cnae || "").slice(0, 2);
  if (["55", "56"].includes(sector)) return "Cardápio digital, reservas ou site";
  if (["45", "46", "47"].includes(sector)) return "Catálogo online ou loja virtual";
  if (sector === "68") return "Vitrine de imóveis e captação de leads";
  if (["85", "86", "87", "88"].includes(sector)) return "Página de serviços e agendamento";
  if (["41", "42", "43"].includes(sector)) return "Portfólio de projetos e orçamentos";
  if (["49", "50", "51", "52", "53"].includes(sector)) return "Página de serviços e acompanhamento";
  return "Site institucional ou automação comercial";
}
export function priority(company: Pick<CnpjListItem, "cnaePrincipal" | "nomeFantasia"> &
  Partial<Pick<CnpjListItem, "situacaoCadastral" | "hasEmail" | "hasPhone">>) {
  const reasons: string[] = [];
  let score = 0;
  if (company.situacaoCadastral === "02") { score += 30; reasons.push("Cadastro ativo"); }
  if (company.hasEmail) { score += 25; reasons.push("E-mail disponível"); }
  if (company.hasPhone) { score += 20; reasons.push("Telefone disponível"); }
  if (company.cnaePrincipal) { score += 15; reasons.push("Atividade identificada"); }
  if (company.nomeFantasia) { score += 10; reasons.push("Nome fantasia informado"); }
  return { score, reasons };
}
export function introduction(company: Pick<CnpjListItem, "nomeFantasia" | "razaoSocial" | "cnaePrincipal">, profile: DeveloperProfile) {
  const intro = profile.name ? `Sou ${profile.name} e trabalho com desenvolvimento de soluções digitais.` : "Trabalho com desenvolvimento de soluções digitais.";
  const services = profile.services ? ` Meus serviços incluem ${profile.services}.` : ` Posso ajudar com ${serviceIdea(company.cnaePrincipal).toLowerCase()}.`;
  return `Olá, tudo bem? ${intro} Gostaria de conhecer melhor a operação da ${company.nomeFantasia || company.razaoSocial}.${services}${profile.portfolio ? ` Meu portfólio: ${profile.portfolio}.` : ""} Podemos conversar sobre melhorias que estejam nos planos da empresa?`;
}

