export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProspectStats {
  totalCnpjs: number;
  activeCnpjs: number;
  withPhone: number;
  withAccountant: number;
  readyToCall: number;
  callbacksPending: number;
  interestedCount: number;
  convertedCount: number;
  totalAccountants: number;
  under1Year: number;
  nearing1Year: number;
  brandNew90d: number;
  anniversaryWindow45d: number;
  nonMeiActive: number;
  cohorts: Array<{ id: string; label: string; count: number; hint: string }>;
  topStates: Array<{ uf: string; count: number; renewalCount: number }>;
  nextRecommended: CnpjListItem | null;
}

export interface AccountantSummary {
  id: number;
  nome: string;
  escritorio: string;
  crc: string;
  telefone: string;
  email: string;
  confianca: number;
  origem: string;
}

export interface CnpjListItem {
  cnpj: string;
  cnpjBasico: string;
  razaoSocial: string;
  nomeFantasia: string;
  situacaoCadastral: string;
  situacaoLabel: string;
  dataInicioAtividade: string;
  ageMonths: number | null;
  lifecycleStage: string;
  salesTriggerLabel: string;
  cnaePrincipal: string;
  cnaeDescricao: string;
  uf: string;
  municipio: string;
  bairro: string;
  capitalSocial: number;
  porteLabel: string;
  telefonePrincipal: string;
  email: string;
  hasPhone: boolean;
  hasEmail: boolean;
  callStatus: string;
  callPriorityScore: number;
  accountant: AccountantSummary | null;
}

export interface CnpjDetail extends CnpjListItem {
  matrizFilialLabel: string;
  naturezaJuridicaDescricao: string;
  cnaePrincipalFormatado: string;
  endereco: {
    tipoLogradouro: string;
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cep: string;
    municipio: string;
    uf: string;
  };
  socios: Array<{
    id: number;
    nomeSocio: string;
    qualificacaoDescricao: string;
    faixaEtaria: string;
    dataEntradaSociedade: string;
  }>;
  callLogs: Array<{
    id: number;
    outcome: string;
    contactedPerson: string;
    notes: string;
    createdAt: string;
  }>;
}

export interface AccountantRecord {
  id: number;
  nome: string;
  escritorio: string;
  crc: string;
  telefone: string;
  whatsapp: string;
  email: string;
  uf: string;
  municipio: string;
  origem: string;
  confianca: number;
  linkedCnpjCount: number;
}

export interface SocioSearchItem {
  nomeSocio: string;
  cnpjCpfSocio: string;
  identificadorLabel: string;
  faixaEtariaLabel: string;
  qualificacoes: string[];
  companyCount: number;
  sampleCompanyName: string;
  sampleCnpj: string;
  sampleUf: string;
}

export interface DatabaseRuntimeInfo {
  driver: string;
  targetSummary: string;
  healthy: boolean;
  backupStorageDriver: string;
  backupTargetSummary: string;
  retentionCount: number;
  lastIngestion: {
    referenceMonth: string;
    mode: string;
    estabelecimentosCount: number;
    empresasCount: number;
    createdAt: string;
  } | null;
}
