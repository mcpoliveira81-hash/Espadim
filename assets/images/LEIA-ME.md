# Assets do Hero — Figura Tecnológica ESPADIM

## Substituir a figura do hero

O Hero da **Visão geral** renderiza a figura do personagem tecnológico em duas camadas:

1. **SVG técnico embutido** (fallback padrão, sempre funciona, inclusive em `file://`).
   Gerado por `Cards.heroFigure()` em `js/components/cards.js`.
2. **PNG opcional**: se existir o arquivo abaixo, ele é carregado por cima
   automaticamente (o HTML tenta o `<img>` e o removemos se der erro):

```
assets/images/espadim-hero-figure.png
```

### Especificação do PNG (se for fornecido)

| Campo   | Valor recomendado                        |
|---------|------------------------------------------|
| Caminho | `assets/images/espadim-hero-figure.png`   |
| Tamanho | 840 × 920 px (mesma proporção 420:460)    |
| Fundo   | **Transparente** (PNG alpha)              |
| Estilo  | Personagem tecnológico de postura marcial/cadete com espadim, linhas finas de HUD, acentos na cor da liga ativa |

A imagem é exibida com `object-fit: contain`, integrada ao fundo com fade suave
(`.es-hero-figure::after`). Os callouts (Liga atual, Ritmo semanal, Status do dia)
ficam sobrepostos em `.es-hero-callout` e não dependem do asset.

> Para trocar a arte, basta colocar o PNG neste caminho — nenhum código precisa mudar.
