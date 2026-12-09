# 9. Roadmap e perguntas abertas

> Estado atualizado em 2026-12-09, conferido contra o código em `master`
> (último commit: "Adicionar obitos maternos por local e por periodo do
> obito (35 indicadores)", 2026-11-16).

## 9.0 Resumo do estado atual

- **No ar**: site React publicado no GitHub Pages
  (<https://raffinj.github.io/painel-saude/>) a cada push em `master`
  (`.github/workflows/deploy-pages.yml`).
- **Abas prontas**: Início (ranking), Indicadores, Mapas municipais,
  Comparar, Custos hospitalares e Metodologia.
- **Indicadores**: 35 séries publicadas em
  `web/public/data/indicadores/_index.json` (34 indicadores + o
  `indicador_composto`). Da planilha de planejamento
  (`Lista_Final_Indicadores(Planilha1).csv`, 43 linhas), 33 itens já estão
  no site, 1 foi retirado (tétano neonatal) e **9 faltam** — ver 9.2.
- **Pendências abertas principais**: 2 municípios sem `cod_mapa`, critério
  de soma x média para leitos CNES e regra de validação antes de publicar
  um indicador — ver 9.3.

## 9.1 Portabilidade: Streamlit (arquivado) → React (oficial)

Decisão tomada em [ADR-004](07-decisoes-tecnicas.md#adr-004--frontend-oficial-passa-a-ser-o-react-streamlit-fica-arquivado-como-protótipo):
o React (`web/`) é o site oficial; o Streamlit
(`_legacy_streamlit/`) fica só como referência. Checklist do que ainda
falta portar (ver comparação detalhada em
[02-arquitetura.md §2.5](02-arquitetura.md#25-protótipo-arquivado-_legacy_streamlit)):

- [x] Aba **Indicadores** (`/indicadores`) — escolher qualquer um dos 26
      indicadores e ver Brasil/Região/UF/Município, série histórica, mapa
      por UF, heatmap UF×Ano e tabela com download em CSV. Feito em
      2026-07-14 (ver `scripts/export_indicadores_frontend.py` e
      `src/routes/indicadores.tsx`).
- [x] **Mapa por município** — nova aba "Mapas municipais"
      (`/mapas-municipais`), com mapa coroplético do Brasil por município
      (zoom/pan, hover) e ranking de piores/melhores desempenhos ao lado.
      Feito em 2026-07-23 (ver `src/routes/mapas-municipais.tsx`,
      `src/components/mapas/` e a malha em
      [02-arquitetura.md §2.6](02-arquitetura.md#26-frontend-react-web)).
      O mapa por UF da aba Indicadores continua como está — Brasil/Região/UF
      seguem só lá.
- [x] **Visualização por categoria** para os indicadores que têm quebra
      por categoria (`proporcao_parto_vaginal_profissional` — por
      profissional que assistiu o parto; `coef_obito_neonatal_causa` —
      por causa do óbito). Feito em 2026-07-14: `export_indicadores_frontend.py`
      exporta série por categoria (não mais combinada — combinar dava um
      resultado sem sentido, ex. ~100% sempre para o indicador de
      profissional); a aba Indicadores mostra gráfico de barras
      empilhadas + tabela pivotada com todas as categorias, e um seletor
      de categoria para o mapa/heatmap (que só mostram um valor por UF).
- [x] Página **Comparar** (`/comparar`) — compara qualquer indicador
      entre até 4 municípios lado a lado, com busca livre por nome,
      seleção múltipla e opção de incluir o Brasil (pré-selecionado
      quando o comparador está vazio); dá para adicionar município direto
      do Ranking. Feito em 2026-07-29 e refinado em 2026-09-21 (ver
      `src/routes/comparar.tsx`).
- [x] Aba **Custos hospitalares** (`/custos`) — não estava no plano
      original: custos de internações (AIH, SIH/SUS 2011–2022) corrigidos
      pelo IPCA, com achados e explorador por filtros. Feito em
      2026-10-02 (ver `scripts/custos_sihsus.R`,
      `scripts/export_custos_frontend.R` e `src/routes/custos.tsx`).
- [ ] Ligar a **vitrine do Ranking** da home aos dados reais: busca,
      detalhe do município e downloads já usam o dataset real
      (`public/data/ranking-composto-2023.json`, via
      `src/lib/ranking-real.ts`), mas a roleta top/bottom 15 de
      `src/routes/index.tsx` ainda usa o mock de `src/lib/ranking-data.ts`.
- [ ] Página **Buscar Município** dedicada — parcialmente coberta: o
      Comparar e o Ranking da home já têm busca livre por nome, e a aba
      Indicadores chega ao município via drill-down UF→Município. Falta
      decidir se ainda vale uma página só do município (todos os
      indicadores de um lugar), como no Streamlit arquivado.
- [ ] Portar a visão de "Início" (evolução nacional/por região de um
      indicador ao longo do tempo — parcialmente coberta pela aba
      Indicadores com Brasil selecionado, mas sem o comparativo por
      região lado a lado que a home do Streamlit tinha)
- [ ] Alinhar o nome do projeto no frontend ("CuidadoPreNeo" — ainda no
      cabeçalho `src/components/SiteHeader.tsx`, no título das páginas e
      na aba Metodologia) com o resto da documentação ("QualiPréNeo") —
      ver [02-arquitetura.md §2.6](02-arquitetura.md#26-frontend-react-web)
- [ ] Atualizar o texto da aba Metodologia (`src/routes/metodologia.tsx`),
      que ainda diz "São 26 indicadores" — hoje são 34 + o composto.
- [ ] Decidir se/quando `_legacy_streamlit/` pode ser removido de vez
      (só depois que os itens acima estiverem cobertos)

## 9.2 Próximos passos (do README original)

- [ ] Trazer os **9 indicadores da planilha que ainda faltam** (repetir o
      fluxo de
      [03-catalogo-e-metodologia-indicadores.md §3.4](03-catalogo-e-metodologia-indicadores.md#34-como-adicionar-um-indicador-novo)
      para cada um, com ficha metodológica preenchida). Hoje há 35 séries
      no site; o número antigo de "40 restantes" estava desatualizado.
      Faltam, pela `Lista_Final_Indicadores(Planilha1).csv`:
  - Grupo 1 (Pré-natal): proporção de seguimento pré-natal de alto
    risco; proporção de gestantes que fizeram exame para toxoplasmose;
    sorologia para hepatite B; sorologia para sífilis; teste anti-HIV;
    tipagem sanguínea Rh; média da IG de realização do primeiro VDRL.
  - Grupo 2 (Parto): proporção de partos vaginais com episiotomia.
  - Grupo 3 (Neonatal): taxa de unidades com adequação no número de
    recursos humanos e materiais.
  - Retirado de propósito: incidência de tétano neonatal (não entra no
    site, decisão de 2026-10-02).
  - Já no site em 2026-10/11: cobertura do SISAB, triagem neonatal,
    consultas no puerpério, vacinação (BCG e hepatite B), alojamento
    conjunto, cesáreas por grupo de Robson, óbitos maternos por local e
    por período do óbito.
- [x] Mapa por município (ver checklist 9.1 acima)
- [ ] Tooltips explicando a metodologia de cálculo de cada indicador —
      parcialmente feito: as abas Indicadores e Mapas municipais já
      mostram descrição, unidade e direção (2026-10-02); falta a fórmula
      de cálculo e a fonte em cada indicador.
- [ ] Filtro por "região de saúde" (precisa de tabela de-para
      código do município → região de saúde)
- [ ] Geração automática de relatório em PDF/Word por município
- [ ] Comparação por perfil semelhante (porte populacional, IDH etc.) —
      precisa de base auxiliar com essas variáveis por município
- [ ] Página "Sobre" com metodologia do QualiPréNeo e créditos
      institucionais — a metodologia já está na aba Metodologia
      (`/metodologia`); faltam os créditos institucionais.

## 9.3 Decisões pendentes identificadas nesta documentação

Cada uma aponta para a seção correspondente — resolvam em conjunto e
apaguem da lista quando decidido (movendo a decisão final para o lugar
certo: seção específica ou [07-decisoes-tecnicas.md](07-decisoes-tecnicas.md)
se for uma decisão técnica).

- [ ] Os 2 municípios sem `cod_mapa` — identificar quais são e corrigir,
      para não deixar buracos no mapa municipal —
      [03-catalogo-e-metodologia-indicadores.md §3.5](03-catalogo-e-metodologia-indicadores.md#35-regras-gerais-de-qualidade-de-dado)
      e [04-pipeline-de-dados.md](04-pipeline-de-dados.md)
- [ ] Critério de soma x média para indicadores com consolidação
      mensal→anual (leitos CNES: neonatais, obstétricos e UTI adulto, que
      já estão no site) —
      [07-decisoes-tecnicas.md](07-decisoes-tecnicas.md#a-definir--decisões-ainda-não-registradas)
- [ ] Regra de validação institucional antes de publicar um indicador
      (quem valida e o que é exigido) — urgente porque o site já está
      público e recebe indicadores novos direto de `master` —
      [06-deploy-e-operacao.md §6.2](06-deploy-e-operacao.md#62-política-de-dados-públicos-x-dados-não-validados)
- [ ] Qual pipeline de dados é o "oficial" hoje e quando aposentar o
      legado — [02-arquitetura.md §2.4](02-arquitetura.md#24-dois-pipelines-convivendo-atenção)
- [ ] Convenção de branches/commits e revisão de código —
      [05-guia-de-contribuicao.md §5.2](05-guia-de-contribuicao.md#52-controle-de-versão)
      (hoje o trabalho vai direto em `master`)
- [x] Onde hospedar o repositório: GitHub, `raffinJ/painel-saude`.
- [x] Onde publicar o frontend: GitHub Pages, com deploy automático a cada
      push em `master` (2026-07-15, quando a integração com o Lovable foi
      removida). As seções
      [05-guia-de-contribuicao.md §5.2](05-guia-de-contribuicao.md#52-controle-de-versão)
      e [06-deploy-e-operacao.md §6.1](06-deploy-e-operacao.md#61-publicação-frontend-react)
      ainda descrevem isso como pendente e precisam ser atualizadas.

## 9.4 Ideias não priorizadas

`[A DEFINIR]` — espaço livre para ideias da equipe que ainda não viraram
tarefa formal.
