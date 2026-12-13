# Painel de gerenciamento de lojas

Este projeto é a interface administrativa para configurar e gerenciar lojas de
e-commerce. O painel reúne recursos para administrar lojas, produtos,
categorias, variantes, destaques, clientes e pedidos. O escopo do produto também
inclui o gerenciamento de informações das lojas e o envio de mídias, como fotos
e vídeos.

## Executar localmente

Instale as dependências e inicie a aplicação:

```bash
pnpm install
pnpm dev
```

## Configuração da API

Em desenvolvimento, a API usa `http://localhost:3000/api` por padrão. Para usar
outra URL, defina `VITE_API_URL` no ambiente:

```bash
VITE_API_URL=https://api.example.com/api pnpm build
```

Não inclua arquivos `.env` com valores reais no repositório. Use um arquivo
`.env.example` como referência para a configuração local.

## Rotas do painel

- `/login`: autenticação administrativa.
- `/`: página inicial do painel.
- `/pedidos`, `/produtos`, `/categorias`, `/variantes`, `/destaques`,
  `/clientes` e `/lojas`: áreas de gerenciamento.

As páginas administrativas exigem autenticação. A área pública da antiga loja
não é montada como rota de entrada da aplicação.

## Organização do código

As funcionalidades administrativas ficam em `src/features/`, agrupadas
por domínio. Rotas e inicialização da aplicação ficam, respectivamente, em
`src/routes` e `src/App.tsx`; componentes compartilhados ficam em `src/shared`,
e integrações externas reutilizadas por diferentes funcionalidades ficam em
`src/infra` (por exemplo, cliente HTTP e upload de mídias).

Listagens paginadas podem usar `usePagination` em `src/hooks/usePagination.ts`.
O hook recebe uma função estável `fetchPage(page, limit, signal)` que retorna
`{ items, total }` e deve repassar o limite e o sinal de cancelamento à API.
Para combinar páginas corretamente, a API deve respeitar o limite solicitado e
manter uma ordenação consistente entre as requisições.
Ele oferece página, total de páginas, carregamento, erro e atualização. Os
tamanhos padrão da interface e da API ficam em
`src/shared/pagination.constants.ts` e podem ser sobrescritos por listagem.
Para os controles de navegação, use `PaginationControls` em
`src/shared/components/PaginationControls.tsx`, informando a página, o total e
os rótulos da listagem.
