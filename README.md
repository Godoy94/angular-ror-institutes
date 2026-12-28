# ROR Instituições 🏛️

Diretório global de universidades e centros de pesquisa construído com **Angular 22** e dados reais da API pública do [Research Organization Registry (ROR)](https://ror.org/). Busque organizações de pesquisa, filtre por país e tipo, veja a ficha institucional com links, coordenadas e relações, e salve instituições favoritas.

![Captura de tela do ROR Instituições](docs/screenshot.png)

## Funcionalidades

- 🔎 Busca por nome, sigla ou termo no registro ROR, com paginação de 20 instituições
- 🌍 Filtro por país e por tipo de organização (ensino, saúde, financiador, instalação de pesquisa...), usando as facetas retornadas pela API
- 🏷️ Sugestões rápidas de busca e refinamento local da página por nome, sigla, cidade ou país
- 🏳️ Cartões com bandeira, sigla, cidade, país, tipos e ano de fundação
- 📄 Ficha institucional: ROR ID, localização, continente, coordenadas (com link para o OpenStreetMap), status, domínios, nomes alternativos e relações com outras organizações
- 🔗 Links institucionais (site oficial, Wikipédia e registro ROR)
- ★ Instituições favoritas salvas no `localStorage`, com página própria, filtros por texto e país, remoção e limpeza com confirmação
- ⏳ Estados de carregamento, erro com "Tentar novamente" e estados vazios
- 📱 Layout responsivo e acessível

## API utilizada

- `GET https://api.ror.org/organizations?query=...` — busca de organizações
- `GET https://api.ror.org/organizations?query=...&filter=country.country_code:BR,types:education&page=2` — filtros e paginação

Nenhuma chave de API é necessária.

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rotas com lazy loading)
- **TypeScript** em modo estrito, **SCSS** e **Reactive Forms**
- **HttpClient** (`provideHttpClient()`)
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                  # Tipos de organizações, facetas e respostas do ROR
├── pages/
│   ├── directory-page/      # Busca, filtros, cartões, paginação e ficha institucional
│   └── favorites-page/      # Instituições favoritas
├── services/                # RorService (API) e FavoritesService (localStorage)
├── testing/                 # Fixtures usadas nos testes
└── utils/                   # Mapeamento, rótulos em pt-BR, coordenadas, filtros e formatação
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
