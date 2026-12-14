# Base CNPJ Front-end

Aplicação web mobile-first para prospecção de empresas, consulta de contadores e exploração de vínculos societários. Feita com React, TypeScript, Vite e Tailwind CSS.

## Requisitos

- Node.js 22.12 ou superior
- API do projeto [cnpj-base-service](https://github.com/ricardofpe/cnpj-base-service) em execução na porta `3001`

## Instalação e desenvolvimento

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Abra `http://localhost:5173`. O Vite encaminha as chamadas `/api` para `http://localhost:3001`; configure `VITE_API_URL` se a API estiver em outro endereço.

## Organização

```text
src/
  components/   layout, dashboard, prospecção e componentes visuais reutilizáveis
  hooks/        hooks de breakpoint e carregamento de dados
  pages/        telas por rota
  services/     comunicação tipada com a API
  types/        contratos de dados
  utils/        formatação e helpers
```
