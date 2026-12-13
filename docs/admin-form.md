# Arquitetura de formulários do Admin

## Objetivo

Os formulários da área administrativa devem separar a apresentação dos campos
da orquestração do fluxo de criação e edição. Isso mantém a mesma experiência
entre os recursos do admin e evita duplicação de campos, validações visuais e
estados de carregamento.

## Estrutura por recurso

Cada recurso com formulário deve seguir esta organização:

```text
src/features//<recurso>/
├── form/
│   ├── <Recurso>Form.tsx
│   ├── Create<Recurso>Dialog.tsx
│   ├── Edit<Recurso>Dialog.tsx
│   └── <Componentes auxiliares do formulário>.tsx
├── types/
│   └── <recurso>-form.types.ts
├── hooks/
├── repositories/
└── list/
```

### Responsabilidade de cada camada

- **`<Recurso>Form.tsx`**: renderiza os campos e recebe `form` e `onChange`
  por propriedades. Não deve conhecer criação, edição, repositórios ou
  notificações.
- **`Create<Recurso>Dialog.tsx`**: mantém o estado inicial, valida os dados
  necessários para criação, transforma o estado do formulário no payload e
  chama a operação recebida por propriedade.
- **`Edit<Recurso>Dialog.tsx`**: converte o item selecionado para o estado do
  formulário, sincroniza a troca do item e chama a operação de atualização.
- **Componentes auxiliares**: encapsulam campos complexos, como upload,
  hashtags e seleção de categorias.
- **`types/<recurso>-form.types.ts`**: define o estado editável do formulário.
  Valores controlados podem permanecer como `string` para facilitar a edição;
  a conversão para números ou payloads da API ocorre no diálogo ou na camada
  de dados.

## Fluxo de dados

```text
Admin<Recurso>
  ├── abre Create<Recurso>Dialog
  │     └── <Recurso>Form (estado vazio)
  └── abre Edit<Recurso>Dialog
        └── <Recurso>Form (estado derivado do item)

<Recurso>Form
  ── onChange(field, value) ──> Dialog
  ── submit do Dialog ──> hook/repository recebido por propriedade
```

O formulário é controlado pelo diálogo. O diálogo é responsável por estados
de carregamento, mensagens de validação, reset após sucesso/cancelamento e
pela conversão dos valores antes de chamar a operação de persistência.

## Padrão aplicado atualmente

Os formulários de categoria e produto seguem essa arquitetura:

- `src/features//category/form/CategoryForm.tsx`
- `src/features//category/form/CreateCategoryDialog.tsx`
- `src/features//category/form/EditCategoryDialog.tsx`
- `src/features//category/types/category-form.types.ts`
- `src/features//product/form/ProductForm.tsx`
- `src/features//product/form/CreateProductDialog.tsx`
- `src/features//product/form/EditProductDialog.tsx`
- `src/features//product/types/product-form.types.ts`

O produto já está alinhado ao padrão de categoria: possui um componente de
formulário compartilhado entre criação e edição, diálogos independentes, tipo
de estado próprio e componentes auxiliares para campos específicos.

## Campos de entrada

Campos de texto editáveis usam o `Input` compartilhado com `clearable`,
`clearLabel` descritivo e `onClear` que atualiza o mesmo estado de `onChange`:

```tsx
<Input
  value={form.name}
  onChange={(event) => onChange("name", event.target.value)}
  clearable
  clearLabel="Limpar nome"
  onClear={() => onChange("name", "")}
/>
```

O botão aparece quando há valor e fica desabilitado quando o input está
`disabled` ou `readOnly`. Não use `clearable={!disabled}`: a prop exige o
literal `true` quando `clearLabel` e `onClear` são informados.

Quando houver também um `FieldCompletionIndicator`, mantenha o botão de
limpar na posição padrão (`right-2`), posicione o indicador em `right-10` e
reserve `pr-16` no input enquanto o indicador estiver visível. O indicador
deve continuar acessível e não pode encobrir o botão ou o texto. Campos com
outros controles, como mostrar senha, também precisam reservar espaço para
cada ícone e sua área de clique.

Em seletores com seta e indicador de conclusão, mantenha a seta no espaço
padrão à direita e o indicador em `right-9`. Reserve espaço no conteúdo do
trigger para o indicador, sem deslocar a seta: no `SelectTrigger`, aplique
`pr-6` ao `span` do valor quando o indicador estiver visível; em seletores de
múltiplas opções, reserve esse espaço no contêiner dos itens. O conteúdo deve
poder encolher ou quebrar linha, permanecer alinhado à esquerda e não encobrir
os ícones.

Não inclua a opção "Não selecionar" em seletores obrigatórios. Em seletores
opcionais, ela pode ser oferecida para remover uma seleção existente.

## Hover em opções de seleção

Em seletores de formulários, mantenha o realce das opções suave e legível:
prefira um fundo claro (`hover:bg-muted/70 hover:text-foreground` em listas
personalizadas e `focus:bg-muted/70 focus:text-foreground` em `SelectItem`).
Use `transition-colors` para suavizar a mudança. Evite realces fortes com
`accent` e texto branco em opções, que podem reduzir o contraste. Aplique o
padrão também a listas de seleção múltipla, como categorias, e às opções de
variantes no formulário de produto.

## Formulário de produto

O formulário do produto organiza os campos em abas de **Dados do produto**,
**Variantes** e **Fotos e vídeos**. Nome, preço e estoque são obrigatórios na
criação e edição; uma ou mais categorias são obrigatórias na criação e
opcionais na edição. Um check verde indica quando um campo obrigatório está
preenchido corretamente. Erros de validação permanecem visíveis em um resumo
com atalhos para a aba que precisa de correção. A aba de variantes carrega as
definições da loja ao abrir a modal e exige os valores marcados como
obrigatórios pela loja. A galeria permite múltiplos arquivos e reordenação; a
primeira mídia é a capa. Cada arquivo mantém tipo e identificador no estado do
formulário, e o backend persiste os itens em uma tabela relacionada ao produto
com uma posição própria. Vídeos aceitam até 100 MB e 60 segundos; imagens
mantêm o limite de 5 MB. Embora a API aceite mídia opcional, o formulário de
criação exige ao menos uma foto do produto.

O preço é sempre exibido no padrão brasileiro, com vírgula decimal; fora da
edição, também usa duas casas decimais. A digitação aceita vírgula ou ponto,
mas o estado do formulário mantém o valor como `string` com ponto decimal.
Na validação, o preço é convertido para `number` antes de ser enviado no
payload de criação ou edição.

## Regras de implementação

1. Use imports absolutos `@/` para módulos compartilhados ou de outra
   feature; use imports relativos apenas dentro do próprio recurso quando isso
   seguir o padrão existente.
2. Mantenha `Create` e `Edit` como diálogos distintos, mesmo quando
   compartilham todos os campos.
3. Não coloque chamadas a hooks de persistência ou repositories dentro de
   `<Recurso>Form.tsx`.
4. Valide campos obrigatórios antes da chamada de criação/edição e mostre
   erros usando o mecanismo de notificação já adotado pelo admin.
5. Desabilite ações enquanto uma operação assíncrona estiver em andamento e
   exiba o estado de carregamento no botão.
6. Ao adicionar upload ou outro efeito externo, trate também o cancelamento e
   a limpeza conforme o contrato do componente auxiliar.
7. Ao adicionar um novo campo, atualize o tipo de estado, o formulário e os
   mapeamentos de criação e edição.
