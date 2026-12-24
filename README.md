# Órbita News — Portal Espacial 🪐

Portal de notícias sobre exploração espacial construído com **Angular 22**, consumindo a **Spaceflight News API v4** — uma API pública e gratuita que **não exige chave de API**. O projeto reúne notícias, blogs e relatórios de dezenas de veículos (NASA, ESA, SpaceNews, Spaceflight Now, entre outros) em uma interface em português, responsiva e com tema espacial.

![Screenshot do Órbita News](docs/screenshot.png)

## ✨ Funcionalidades

- **Notícias (`/noticias`)**
  - Artigo em destaque (hero) com a notícia mais recente da página.
  - Feed paginado de artigos.
  - Busca com *debounce* (400 ms).
  - Filtro por veículo, preenchido dinamicamente a partir de `/v4/info/`.
  - Alternância de ordenação: mais recentes / mais antigas.
  - Filtro "Com lançamento associado" (`has_launch=true`).
- **Detalhe (`/noticias/:id`)** — artigo completo com imagem, resumo, autores, veículo, tags de lançamentos e eventos associados, link para a fonte original e botão de salvar.
- **Blogs (`/blogs`) e Relatórios (`/relatorios`)** — feeds ao vivo com busca e paginação.
- **Salvos (`/salvos`)** — lista de leitura persistida no `localStorage` por meio de Signals, com notas pessoais e opção de remover.
- Estados de **carregamento (skeletons)**, **erro com botão "Tentar novamente"** e **vazio** em todas as telas.
- Placeholder para imagens bloqueadas por *hotlink* de alguns veículos.
- Layout responsivo, navegação por teclado e atributos ARIA.

## 🌐 API consumida

Todos os dados vêm diretamente da [Spaceflight News API v4](https://api.spaceflightnewsapi.net/v4/docs/) via `HttpClient`, sem proxy e sem chaves:

| Endpoint | Uso no app |
| --- | --- |
| `GET https://api.spaceflightnewsapi.net/v4/articles/` | Feed de notícias (`limit`, `offset`, `search`, `news_site`, `ordering`, `has_launch`) |
| `GET https://api.spaceflightnewsapi.net/v4/articles/{id}/` | Página de detalhe da notícia |
| `GET https://api.spaceflightnewsapi.net/v4/blogs/` | Feed de blogs (`limit`, `offset`, `search`) |
| `GET https://api.spaceflightnewsapi.net/v4/reports/` | Feed de relatórios (`limit`, `offset`, `search`) |
| `GET https://api.spaceflightnewsapi.net/v4/info/` | Lista de veículos (`news_sites`) para o filtro |

## 🛠️ Stack

- Angular 22.3 (componentes standalone, Signals, novo control flow `@if`/`@for`, `inject()`)
- TypeScript 6 (modo `strict`)
- Angular Router com rotas lazy (`loadComponent`) e `withComponentInputBinding`
- HttpClient (com `fetch`) + RxJS (`switchMap` para cancelar requisições obsoletas)
- Reactive Forms
- SCSS
- ESLint (`angular-eslint`)
- Vitest + `provideHttpClientTesting()` / `HttpTestingController`
- GitHub Actions (Node 22)

## 📁 Estrutura de pastas

```
src/
├── app/
│   ├── core/
│   │   ├── models/          # Tipos da API e dos itens salvos
│   │   ├── services/        # SpaceflightNewsService (HTTP) e BookmarksStore (Signals + localStorage)
│   │   └── utils/           # Paginação, limpeza de resumos, formatação de datas
│   ├── features/
│   │   ├── noticias/        # Lista de notícias com destaque e filtros
│   │   ├── detalhe/         # Detalhe da notícia
│   │   ├── feed/            # Blogs e relatórios (componente reutilizado via dados da rota)
│   │   └── salvos/          # Lista de leitura
│   ├── shared/
│   │   ├── components/      # Card, paginação, skeletons, mensagens de estado
│   │   ├── directives/      # Fallback de imagens
│   │   └── pipes/           # Pipes de data pt-BR e resumo
│   ├── testing/             # Fixtures para os testes
│   ├── app.routes.ts        # Rotas lazy
│   └── app.config.ts
├── index.html
└── styles.scss
```

## 🚀 Como executar

Pré-requisito: Node.js 22.22 ou superior.

```bash
npm install
npm start        # servidor de desenvolvimento em http://localhost:4200
npm run lint     # ESLint
npm test         # testes unitários com Vitest (execução única)
npm run build    # build de produção em dist/
```

## 🧪 Testes

Os testes usam `provideHttpClientTesting()` e `HttpTestingController`, portanto **nunca acessam a rede** — são rápidos e determinísticos. Eles cobrem:

- Serviço da API (endpoints, parâmetros de consulta e propagação de erros);
- Store de salvos com Signals e `localStorage`;
- Filtros (busca com debounce, veículo, ordenação, lançamento associado) e paginação;
- Estados de carregamento, erro, nova tentativa e vazio;
- Detalhe (404, erro/retry, salvar) e página de salvos (notas e remoção).

## 📄 Licença

Projeto de portfólio. Os conteúdos exibidos pertencem aos seus respectivos veículos e são fornecidos pela Spaceflight News API.
