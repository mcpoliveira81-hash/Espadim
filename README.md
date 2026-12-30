# ESPADIM

**Centro de comando pessoal** — disciplina, preparação e evolução.

> "Sua preparação. Sua evolução. Sua conquista."

O ESPADIM organiza a preparação para a EsPCEx (e os anos seguintes), acompanhando
estudos, treinamento físico, rotina, metas e evolução ao longo do tempo.

---

## Recursos

| Módulo | O que faz |
| --- | --- |
| **Visão geral** | Hero de comando (saudação + figura técnica + liga em destaque), bento de métricas com sparkline, agenda em linha do tempo, treino do dia, sono e Dark Program Dock |
| **Calendário** | Visualizações semanal, mensal, anual e diária sobre a mesma base de eventos; criar, editar, excluir, reordenar, concluir, reagendar e definir recorrência; histórico de 60 dias |
| **Estudos** | Registro diário de horas, resumo semanal com meta, projeção até domingo e ritmo, simulados com gráfico de evolução, atualização manual de liga e ranking |
| **Treinamento** | Divisão A/B/C com os 19 exercícios, equipamentos disponíveis, modo rápido e modo detalhado (séries, repetições, carga, observação), corrida com progressão conservadora, histórico e evolução de cargas |
| **Ligas e conquistas** | Seis ligas na ordem fixa (Bronze → Fênix), medalhas próprias, moldura do avatar, atualização manual com histórico preservado |
| **Relatórios** | Horas de estudo, evolução de simulados, treinos concluídos, frequência de corrida, consistência e histórico de ligas — com filtros por período e por ano |
| **Configurações** | Perfil, avatar, meta semanal, dias de treino, corrida, preferências de visualização, ano de referência e gestão de dados |

### Regras de ouro respeitadas

- Nenhum número fictício é apresentado como resultado real.
- Liga é sempre atualizada pelo usuário — sem promoções automáticas.
- Eventos com data fixa nunca são movidos automaticamente.
- Os registros não se perdem ao atualizar a página.
- Tema padrão é claro.
- Os 19 exercícios e a ordem das ligas estão preservados.

---

## Como executar

É uma aplicação estática (HTML + Tailwind CDN + JavaScript puro). Basta servir a pasta:

```powershell
# PowerShell (Windows) — servidor incluso
cd ESPADIM
powershell -ExecutionPolicy Bypass -File .\serve.ps1
# abre http://127.0.0.1:8090

# Alternativas
python -m http.server 8080   # ou
npx serve .
```

> Também funciona abrindo `index.html` direto no navegador — não há dependência de build.

---

## Identidade visual & liga ativa

O sistema reage à **liga atual** (Bronze → Fênix) via tokens CSS publicados no
`:root` por `state.js` → `applyLeagueTheme()`:

| Token | Uso |
| --- | --- |
| `--league-primary` | cor principal (barras, anel do avatar, marcador da sidebar, medidor do dock) |
| `--league-dark` | texto sobre superfícies suaves |
| `--league-soft` | superfície suave (bloco de liga do hero) |
| `--league-ring` | anel/energia (glows, detalhes) |

Os aliases legados `--league`, `--league-light` e `--league-accent` continuam
existentes para os componentes antigos. O elemento `<html>` também recebe
`data-league="<id>"` para seletores por liga.

**Figura técnica do hero:** `assets/images/espadim-hero-figure.png` (opcional) —
se presente, é carregada por cima do SVG técnico embutido em `cards.js`
(`Cards.heroFigure` / `Cards.mountHeroFigure`). Especificação completa em
`assets/images/LEIA-ME.md`.

### Arquivos desta refatoração visual

- `css/styles.css` — tokens `--league-*`, hero, bento, linha do tempo, dock, sidebar
- `js/state.js` — `applyLeagueTheme()` publica os 4 tokens + `data-league`
- `js/components/cards.js` — `sparkline()`, `heroFigure()`, `mountHeroFigure()`, anel do badge
- `js/modules/dashboard.js` — hero em 3 zonas, bento assimétrico, agenda em timeline, dock
- `serve.ps1` — responde `204` em sondagens HEAD de `assets/` (sem 404 no console)
- `assets/images/LEIA-ME.md` — caminho e especificação do asset do personagem

---

## Estrutura

```text
ESPADIM/
├── index.html
├── css/
│   └── styles.css          # Design system (tokens, componentes, animações)
├── js/
│   ├── app.js              # Inicialização
│   ├── router.js           # Navegação por hash, sem recarregar
│   ├── storage.js          # Camada de persistência (localStorage) + validação
│   ├── state.js            # Estado global, ligas e seletores de dados
│   ├── utils.js            # Datas, formatação, helpers
│   ├── modules/
│   │   ├── dashboard.js
│   │   ├── calendar.js
│   │   ├── studies.js
│   │   ├── training.js
│   │   ├── leagues.js
│   │   ├── reports.js
│   │   └── settings.js
│   └── components/
│       ├── sidebar.js
│       ├── header.js
│       ├── cards.js        # Métricas, medalhas, badges, medidor radial
│       ├── charts.js       # Gráficos SVG sem dependências
│       ├── modal.js        # Modal + confirmação destrutiva
│       └── notifications.js
└── README.md
```

### Camada de persistência

- Chave: `espadim:db:v1`
- Salvamento automático a cada alteração (`localStorage`)
- Validação e saneamento em toda leitura/importação
- Exportação de backup em JSON
- Importação de backup em JSON com confirmação
- Reset com confirmação digitada

A camada está isolada em `js/storage.js`, preparada para migração futura para
um banco de dados sem tocar na interface.

---

## Navegação

`#/dashboard` · `#/calendar` · `#/studies` · `#/training` · `#/leagues` · `#/reports` · `#/settings`

---

## Tecnologias

- HTML5
- Tailwind CSS (CDN)
- JavaScript puro (Vanilla JS)
- SVG próprio para gráficos e medalhas
- Fonte Inter

Sem frameworks, sem etapa de build, pronto para GitHub Pages e Netlify.
# Espadim
