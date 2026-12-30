/* =========================================================================
   ESPADIM — Componentes visuais reutilizáveis
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;

  const Cards = {};

  /* ---------- Ícones minimalistas ---------- */
  const ICONS = {
    clock: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    chart: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15l3.5-4.5 3 2.5L20 8"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M4 9.5v5M20 9.5v5M6.5 12h11"/>',
    run: '<circle cx="15.5" cy="4.5" r="1.8"/><path d="M12.5 21l1.7-5.3-2.7-2.4.9-4.3-3.4 2-1.3 3"/><path d="M14.2 8.9l3.1 1.6 1.9 2.6"/><path d="M14.9 15.7L18 21"/>',
    flame: '<path d="M12 3c3 4 5 6 5 9.5A5 5 0 0 1 7 13c0-2 1.2-3.5 2.6-4.8.3 1.4 1 2.1 1.9 2.4C11 8 11.6 5.4 12 3z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5A1.5 1.5 0 0 0 4 7.5C4 9.4 5.6 11 7.5 11"/><path d="M16 6h2.5A1.5 1.5 0 0 1 20 7.5c0 1.9-1.6 3.5-3.5 3.5"/><path d="M10 13h4l.6 4H9.4z"/><path d="M8 21h8"/>',
    moon: '<path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    book: '<path d="M4 5.5A2 2 0 0 1 6 3.5h13v14H6a2 2 0 0 0-2 2z"/><path d="M4 19.5a2 2 0 0 1 2-2h13v3H6a2 2 0 0 1-2-1z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.1 14.6a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1v.3a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-2.7-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.2-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.3a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.5 1z"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 6.5l3 3"/>',
    trash: '<path d="M4 7h16M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2"/><path d="M6.5 7l.8 12a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9L17.5 7"/>',
    up: '<path d="M12 19V6M6 12l6-6 6 6"/>',
    down: '<path d="M12 5v13M18 12l-6 6-6-6"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5"/><path d="M5 19.5h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-.6 4"/><path d="M20 5v6h-6"/>',
    chevronLeft: '<path d="M14.5 6l-6 6 6 6"/>',
    chevronRight: '<path d="M9.5 6l6 6-6 6"/>',
    history: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/><path d="M12 8v4.3l2.8 1.7"/>',
    home: '<path d="M4 10.5L12 4l8 6.5"/><path d="M6 10v9.5h12V10"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    medal: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 9.5L6.5 3h11l-2 6.5"/>'
  };

  Cards.icon = function (name, cls) {
    const path = ICONS[name] || '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" class="' + (cls || '') + '" aria-hidden="true">' + path + '</svg>';
  };

  /* ---------- Símbolo da marca (espada vertical estilizada) ---------- */
  Cards.brandMark = function (size) {
    const s = size || 22;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 2.4 L13.4 6.4 V14 H10.6 V6.4 Z" fill="currentColor"/>' +
      '<rect x="8" y="14.3" width="8" height="1.7" rx="0.85" fill="currentColor"/>' +
      '<rect x="11.2" y="16.6" width="1.6" height="3.1" rx="0.8" fill="currentColor"/>' +
      '<circle cx="12" cy="20.4" r="1.5" fill="var(--league-accent, #7B8E4E)"/>' +
      '</svg>';
  };

  /* ---------- Métrica ---------- */
  Cards.metric = function (opts) {
    opts = opts || {};
    const accent = opts.accent ? ' style="color:' + opts.accent + '"' : '';
    return '' +
      '<article class="es-card es-card-pad es-card-hover flex flex-col justify-between min-h-[132px]">' +
        '<div class="flex items-start justify-between gap-3">' +
          '<span class="es-eyebrow">' + U.esc(opts.label) + '</span>' +
          (opts.icon ? '<span class="text-muted" style="width:16px;height:16px;flex-shrink:0" aria-hidden="true">' +
            Cards.icon(opts.icon, 'w-4 h-4') + '</span>' : '') +
        '</div>' +
        '<div class="mt-4">' +
          (opts.empty
            ? '<p class="text-[13.5px] text-muted leading-snug">' + U.esc(opts.empty) + '</p>'
            : '<div class="es-metric"' + accent + '>' + opts.value + '</div>') +
          (opts.sub ? '<p class="text-[12.5px] text-muted mt-1.5">' + opts.sub + '</p>' : '') +
        '</div>' +
        (opts.footer || '') +
      '</article>';
  };

  /* ---------- Estado vazio ---------- */
  Cards.empty = function (opts) {
    opts = opts || {};
    return '' +
      '<div class="es-empty">' +
        '<div class="es-empty-title">' + U.esc(opts.title || 'Seus registros aparecerão aqui.') + '</div>' +
        (opts.text ? '<p class="es-empty-text">' + U.esc(opts.text) + '</p>' : '') +
        (opts.action
          ? '<button class="es-btn es-btn-sm ' + (opts.actionPrimary ? 'es-btn-primary' : '') + '" data-action="' +
            U.esc(opts.action.action) + '"' + (opts.action.data || '') + '>' + U.esc(opts.action.label) + '</button>'
          : '') +
      '</div>';
  };

  /* ---------- Barra de progresso ---------- */
  Cards.progress = function (percent, variant) {
    const p = U.clamp(U.num(percent), 0, 100);
    return '<div class="es-progress ' + (variant || '') + '" role="progressbar" aria-valuenow="' +
      Math.round(p) + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p + '%"></i></div>';
  };

  Cards.progressDark = function (percent, color) {
    const p = U.clamp(U.num(percent), 0, 100);
    return '<div class="es-progress-dark"><i style="width:' + p + '%;background:' + (color || 'var(--league)') + '"></i></div>';
  };

  /* ---------- Controle segmentado ---------- */
  Cards.segmented = function (items, active, action) {
    return '<div class="es-seg" role="tablist">' + items.map(function (it) {
      return '<button class="es-seg-btn' + (it.id === active ? ' is-active' : '') + '" role="tab" ' +
        'aria-selected="' + (it.id === active) + '" data-action="' + action + '" data-value="' + it.id + '">' +
        U.esc(it.label) + '</button>';
    }).join('') + '</div>';
  };

  /* ---------- Avatar com moldura de liga ---------- */
  Cards.avatar = function (size, withLeague) {
    const p = E.State.db.profile;
    const cls = 'es-avatar' + (size === 'lg' ? ' es-avatar-lg' : size === 'xl' ? ' es-avatar-xl' : '') +
      (withLeague !== false && E.State.db.leagues.current ? ' has-league' : '');
    const content = U.esc(U.initials(p.name || 'Espadim'));
    return '<span class="' + cls + '" aria-hidden="true">' + content + '</span>';
  };

  /* ---------- Ícone vetorial por liga (minimalista, só traço) ----------
     Nenhuma arte/imagem de medalha ou logo: apenas um glifo geométrico
     desenhado em SVG e pintado com a cor principal da liga. */
  const SHAPES = {
    medal: '<circle cx="32" cy="37" r="12.5"/><path d="M24.4 27.6 L21.6 10 h20.8 l-2.8 17.6"/>',
    shield: '<path d="M32 14 L46 20 v12 C46 40 39.5 46.5 32 49 C24.5 46.5 18 40 18 32 V20 Z"/>' +
            '<path d="M25 30.5 l7 6 7-6"/>',
    crown: '<path d="M17 44 L13 20 l9.5 8 L32 15 l9.5 13 L51 20 l-4 24 Z"/>' +
           '<path d="M19.5 49.5 h25"/>',
    crystal: '<path d="M32 14 L47 30 L32 50 L17 30 Z"/><path d="M17 30 h30"/>',
    crest: '<path d="M32 14 L45 19 v12 C45 39 39 45.5 32 48 C25 45.5 19 39 19 31 V19 Z"/>' +
           '<path d="M25.5 29.5 l6.5 6 6.5-6"/>',
    phoenix: '<path d="M32 13 c5 6.6 8.6 10.6 8.6 16.6 A8.6 8.6 0 0 1 23.4 29.6 c0-3.8 2.2-6.6 4.8-8.9 .6 2.4 1.9 3.8 3.7 4.4 C31.3 19.6 32.4 16.3 32 13z"/>' +
             '<path d="M21.5 48.5 c3.8-3.4 7-4.7 10.5-4.7 s6.7 1.3 10.5 4.7"/>'
  };

  /** Ícone vetorial da liga, na cor principal. */
  Cards.medal = function (leagueId, size) {
    const lg = E.leagueById(leagueId);
    if (!lg) return '';
    const s = size || 40;
    return '<svg class="es-medal" width="' + s + '" height="' + s + '" viewBox="8 6 48 48" fill="none" ' +
      'stroke="' + lg.main + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" ' +
      'role="img" aria-label="Liga ' + U.esc(lg.name) + '">' + SHAPES[lg.shape] + '</svg>';
  };

  /** Marca de liga em ladrilho suave (ícone + superfície da liga). */
  Cards.leagueTile = function (leagueId, size) {
    const s = size || 44;
    const lg = E.leagueById(leagueId);
    if (!lg) {
      return '<span class="es-league-tile" style="width:' + s + 'px;height:' + s + 'px">' +
        Cards.icon('medal', 'w-5 h-5') + '</span>';
    }
    return '<span class="es-league-tile" style="width:' + s + 'px;height:' + s + 'px;' +
      'background:' + lg.light + ';border-color:' + lg.main + '59;color:' + lg.main + '">' +
      Cards.medal(lg.id, Math.max(20, Math.round(s * 0.6))) + '</span>';
  };

  /** Selo compacto de liga (com anel de energia sutil). */
  Cards.leagueBadge = function (leagueId, opts) {
    opts = opts || {};
    const lg = E.leagueById(leagueId);
    if (!lg) {
      return '<span class="es-chip">Liga não definida</span>';
    }
    return '<span class="es-chip" style="background:' + lg.light + ';color:' + lg.dark +
      ';border-color:' + lg.main + '40;box-shadow:0 0 0 3px ' + lg.main + '1F">' +
      Cards.medal(lg.id, 16) +
      U.esc(opts.prefix || '') + U.esc(lg.name) +
      (opts.rank ? ' · ' + U.esc(opts.rank) : '') + '</span>';
  };

  /** Medidor radial (SVG). */
  Cards.radial = function (percent, opts) {
    opts = opts || {};
    const size = opts.size || 128;
    const stroke = opts.stroke || 9;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const p = U.clamp(U.num(percent), 0, 100);
    const color = opts.color || 'var(--league-accent)';
    const track = opts.track || 'rgba(255,255,255,0.13)';
    const center = opts.center || Math.round(p) + '%';
    const sub = opts.sub || '';
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size +
      '" role="img" aria-label="' + U.esc(opts.aria || 'Progresso ' + Math.round(p) + '%') + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + track + '" stroke-width="' + stroke + '"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke +
        '" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c - (p / 100) * c) +
        '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')" style="transition:stroke-dashoffset .6s cubic-bezier(.22,.61,.36,1)"/>' +
      '<text x="50%" y="48%" text-anchor="middle" dominant-baseline="middle" fill="#FFFFFF" ' +
        'font-size="' + (size * 0.21) + '" font-weight="700" font-family="Inter, sans-serif" letter-spacing="-0.5">' +
        U.esc(center) + '</text>' +
      (sub ? '<text x="50%" y="66%" text-anchor="middle" fill="#A1A1AA" font-size="' + (size * 0.095) +
        '" font-family="Inter, sans-serif">' + U.esc(sub) + '</text>' : '') +
      '</svg>';
  };

  /* ---------- Cabeçalho de seção ---------- */
  Cards.sectionHead = function (title, opts) {
    opts = opts || {};
    return '<div class="flex items-center justify-between gap-3 mb-3 flex-wrap">' +
      '<div>' +
        '<h2 class="es-section-title">' + U.esc(title) + '</h2>' +
        (opts.sub ? '<p class="text-[12.5px] text-muted mt-0.5">' + U.esc(opts.sub) + '</p>' : '') +
      '</div>' +
      (opts.action || '') +
      '</div>';
  };

  /* ---------- Linha de item (lista) ---------- */
  Cards.listItem = function (opts) {
    return '<div class="flex items-center gap-3 py-3 border-b border-line last:border-0">' +
      (opts.leading || '') +
      '<div class="min-w-0 flex-1">' +
        '<p class="text-[14px] font-medium truncate' + (opts.done ? ' line-through opacity-60' : '') + '">' +
          U.esc(opts.title) + '</p>' +
        (opts.sub ? '<p class="text-[12.5px] text-muted truncate">' + opts.sub + '</p>' : '') +
      '</div>' +
      (opts.trailing || '') +
      '</div>';
  };

  /* ---------- Micro-barras (apenas com dados reais) ---------- */
  /* series: [{value}] — retorna '' quando não há nenhum valor > 0. */
  Cards.bars = function (series, opts) {
    opts = opts || {};
    const vals = (series || []).map(function (d) { return U.num(d.value); });
    if (!vals.length || !vals.some(function (v) { return v > 0; })) return '';
    const max = Math.max.apply(null, vals) || 1;
    return '<div class="es-bars" role="img" aria-label="' + U.esc(opts.aria || 'Série de totais por semana') + '">' +
      vals.map(function (v, i) {
        const h = Math.max(10, Math.round((v / max) * 100));
        return '<i class="' + (i === vals.length - 1 ? 'is-last' : '') + '" style="height:' + h + '%"' +
          ' title="' + U.esc(opts.label ? opts.label + ': ' + v : String(v)) + '"></i>';
      }).join('') + '</div>';
  };

  /* ---------- Sparkline (apenas com dados reais) ---------- */  /* series: [{value}] — retorna '' quando não há nenhum valor > 0. */
  Cards.sparkline = function (series, opts) {
    opts = opts || {};
    const vals = (series || []).map(function (d) { return U.num(d.value); });
    if (!vals.length || !vals.some(function (v) { return v > 0; })) return '';
    const w = 240, h = 34, pad = 3;
    const max = Math.max.apply(null, vals) || 1;
    const step = vals.length > 1 ? (w - pad * 2) / (vals.length - 1) : 0;
    const pts = vals.map(function (v, i) {
      const x = pad + step * i;
      const y = pad + (h - pad * 2) * (1 - v / max);
      return U.round(x, 1) + ',' + U.round(y, 1);
    });
    const last = pts[pts.length - 1].split(',');
    return '<svg class="es-spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" ' +
      'role="img" aria-label="' + U.esc(opts.aria || 'Série de progresso') + '">' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + (opts.color || 'var(--league-primary)') +
        '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="3" fill="' + (opts.color || 'var(--league-primary)') + '"/>' +
      '</svg>';
  };

  /* ---------- Figura tecnológica do hero ---------- */
  /* Fallback: SVG técnico embutido. Para substituir por uma arte própria,
     coloque um PNG em assets/images/espadim-hero-figure.png — se existir,
     ele é carregado por cima automaticamente (mountHeroFigure, sem 404). */
  /* Aura limpa: dois arcos técnicos finos na cor da liga */
  function auraSVG() {
    return '<svg class="es-aura" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true" fill="none" stroke="var(--league-primary)">' +
      '<path d="M108 405 A185 185 0 0 1 108 95" stroke-width="1.5" opacity=".55"/>' +
      '<path d="M292 95 A185 185 0 0 1 292 405" stroke-width="1.5" opacity=".55"/>' +
      '<circle cx="200" cy="250" r="150" stroke-dasharray="2 10" opacity=".45"/>' +
      '<ellipse cx="200" cy="478" rx="120" ry="12" opacity=".35"/></svg>';
  }

  /* =========================================================================
     Aura tecnológica por liga — camada de fundo do palco do manequim.
     Sem imagens: tudo é SVG/CSS reativo ao data-league ativo.
     ========================================================================= */
  const AURA = {
    bronze: '#94603D', prata: '#8995A5', ouro: '#C69A36',
    diamante: '#46A8D6', mestre: '#67409A', fenix: '#DC572C'
  };

  /* Asa em três penas com pontas afiadas, varrendo para fora do palco
     (x=200 é o eixo central) e espelhada para o outro lado. */
  const WING_D = 'M200 250 C246 226 306 206 368 186 C342 214 320 236 306 258 ' +
    'C340 250 372 254 392 268 C358 284 326 288 300 280 ' +
    'C330 296 352 314 362 340 C330 344 300 332 278 310 ' +
    'C258 292 234 272 200 262 Z';

  /* Separações internas de pena (mesma malha do espelhamento). */
  const WING_LINES = [
    'M216 250 C258 232 306 216 354 200',
    'M222 262 C258 254 300 252 358 262',
    'M232 276 C262 282 296 292 344 320'
  ];

  /* Língua de chama (origem no topo, boca para baixo). */
  const FLAME_D = 'M0 0 C13 24 19 42 13 61 C9 74 1 84 -7 90 C1 71 3 54 -3 39 C-7 26 -7 12 0 0 Z';

  function wingsSVG(id, stroke, opts) {
    opts = opts || {};
    const scale = opts.scale || 1;
    const line = opts.line || stroke;
    const half =
      '<path d="' + WING_D + '" fill="url(#' + id + ')" stroke="' + stroke +
        '" stroke-width="1.1" stroke-opacity=".65"/>' +
      WING_LINES.map(function (d) {
        return '<path d="' + d + '" fill="none" stroke="' + line +
          '" stroke-width="1.2" stroke-opacity=".55"/>';
      }).join('');
    const body = half +
      '<g transform="translate(400 0) scale(-1 1)">' + half + '</g>';
    const tf = scale === 1 ? '' :
      ' transform="translate(200 250) scale(' + scale + ') translate(-200 -250)"';
    /* Camada interna animada: batida suave das penas (CSS esFlap). */
    return '<g class="es-aura-wings"' + tf + ' opacity="' + (opts.opacity || 0.75) + '">' +
      '<g class="es-aura-flap">' + body + '</g></g>';
  }

  function flameSVG(x, y, rot, sc, delay) {
    return '<g class="es-aura-flicker" style="animation-delay:' + delay + 's" ' +
      'transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + sc + ')">' +
      '<path d="' + FLAME_D + '" fill="url(#fenixFlame)"/></g>';
  }

  function sparkSVG(x, y, s, delay) {
    return '<path class="es-aura-twinkle" style="animation-delay:' + delay + 's" ' +
      'transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#A9E4F5" ' +
      'd="M0 -7 L1.9 -1.9 L7 0 L1.9 1.9 L0 7 L-1.9 1.9 L-7 0 L-1.9 -1.9 Z"/>';
  }

  function auraLayer(leagueId) {
    if (!AURA[leagueId]) return '';
    const main = AURA[leagueId];
    const head =
      '<svg class="es-aura-league" viewBox="-50 0 500 500" preserveAspectRatio="xMidYMid meet" ' +
      'aria-hidden="true" fill="none"><defs>' +
      '<linearGradient id="ouroWing" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#E9C878"/><stop offset=".55" stop-color="#C69A36"/>' +
        '<stop offset="1" stop-color="#956B19"/></linearGradient>' +
      '<linearGradient id="mestreWing" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#9E77D6"/><stop offset=".55" stop-color="#67409A"/>' +
        '<stop offset="1" stop-color="#3C245F"/></linearGradient>' +
      '<linearGradient id="fenixWing" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#F5A52D"/><stop offset=".55" stop-color="#DC572C"/>' +
        '<stop offset="1" stop-color="#982E22"/></linearGradient>' +
      '<linearGradient id="fenixFlame" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#FFD79A"/><stop offset=".45" stop-color="#F5A52D"/>' +
        '<stop offset="1" stop-color="#DC572C" stop-opacity=".15"/></linearGradient>' +
      '<linearGradient id="iceFacet" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#A9E4F5" stop-opacity=".85"/>' +
        '<stop offset="1" stop-color="#46A8D6" stop-opacity=".18"/></linearGradient>' +
      '<pattern id="prataGrid" width="26" height="26" patternUnits="userSpaceOnUse">' +
        '<path d="M26 0 H0 V26" fill="none" stroke="#53657C" stroke-width=".7" stroke-opacity=".4"/></pattern>' +
      '<linearGradient id="esScan" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="' + main + '" stop-opacity="0"/>' +
        '<stop offset=".5" stop-color="' + main + '" stop-opacity=".9"/>' +
        '<stop offset="1" stop-color="' + main + '" stop-opacity="0"/></linearGradient>' +
      '</defs>';

    let body = '';

    if (leagueId === 'bronze') {
      body =
        '<g stroke="' + main + '" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".62">' +
          '<path d="M44 116 V66 h50"/><path d="M356 116 V66 h-50"/>' +
          '<path d="M44 386 v50 h50"/><path d="M356 386 v50 h-50"/>' +
          '<circle cx="200" cy="250" r="176" stroke-dasharray="2 13" opacity=".75"/>' +
          '<path d="M40 250 h34 M326 250 h34" opacity=".8"/>' +
          '<path d="M132 448 h136" stroke-dasharray="7 9" opacity=".55"/>' +
        '</g>' +
        '<g fill="' + main + '" opacity=".5">' +
          '<rect x="94" y="246" width="8" height="8" transform="rotate(45 98 250)"/>' +
          '<rect x="298" y="246" width="8" height="8" transform="rotate(45 302 250)"/>' +
        '</g>';
    } else if (leagueId === 'prata') {
      body =
        '<rect x="34" y="64" width="332" height="376" fill="url(#prataGrid)" opacity=".5"/>' +
        '<g stroke="' + main + '" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".6">' +
          '<circle cx="200" cy="250" r="158" stroke-dasharray="3 11"/>' +
          '<path d="M200 72 v20 M200 408 v20 M54 250 h20 M326 250 h20"/>' +
          '<path d="M64 424 L336 148" stroke-width="16" stroke-opacity=".16"/>' +
          '<path d="M64 448 L336 172" stroke-width="5" stroke-opacity=".2"/>' +
        '</g>';
    } else if (leagueId === 'ouro') {
      body =
        '<ellipse cx="200" cy="252" rx="172" ry="150" fill="url(#ouroWing)" opacity=".14"/>' +
        wingsSVG('ouroWing', '#956B19', { scale: 1.28, opacity: 0.8, line: '#F7E3AE' }) +
        '<g stroke="#9B3545" stroke-width="1.3" fill="none" opacity=".45">' +
          '<circle cx="200" cy="252" r="182" stroke-dasharray="2 14"/></g>';
    } else if (leagueId === 'diamante') {
      body =
        '<g fill="url(#iceFacet)" stroke="#46A8D6" stroke-width="1.1" stroke-opacity=".55">' +
          '<path d="M200 62 L234 148 L200 194 L166 148 Z"/>' +
          '<path d="M92 148 L122 214 L92 256 L62 214 Z" opacity=".6"/>' +
          '<path d="M308 148 L338 214 L308 256 L278 214 Z" opacity=".6"/>' +
          '<path d="M146 372 L170 420 L146 458 L122 420 Z" opacity=".42"/>' +
          '<path d="M254 372 L278 420 L254 458 L230 420 Z" opacity=".42"/>' +
        '</g>' +
        '<g stroke="#237CA9" stroke-width="1" stroke-opacity=".5">' +
          '<path d="M166 148 h68 M200 62 v132"/></g>' +
        '<g>' + sparkSVG(126, 118, 1, 0) + sparkSVG(286, 128, 0.8, 1.1) +
          sparkSVG(96, 320, 0.7, 2.2) + sparkSVG(312, 316, 0.9, 1.6) +
          sparkSVG(200, 40, 0.75, 2.8) + sparkSVG(150, 470, 0.6, 3.4) +
          sparkSVG(258, 466, 0.7, 0.6) + '</g>';
    } else if (leagueId === 'mestre') {
      body =
        '<ellipse cx="200" cy="252" rx="170" ry="148" fill="url(#mestreWing)" opacity=".16"/>' +
        wingsSVG('mestreWing', '#D3B46C', { scale: 1.28, opacity: 0.8, line: '#E7DCF9' }) +
        '<g stroke="#D3B46C" stroke-width="1.3" fill="none" opacity=".5">' +
          '<circle cx="200" cy="252" r="180" stroke-dasharray="1 15"/>' +
          '<path d="M200 66 l7.5 15.5 17 2.4-12.3 12 2.9 16.9L200 104.6l-15.1 8.2 2.9-16.9-12.3-12 17-2.4z" ' +
            'fill="#D3B46C" fill-opacity=".16"/></g>';
    } else if (leagueId === 'fenix') {
      body =
        '<ellipse cx="200" cy="266" rx="186" ry="168" fill="url(#fenixWing)" opacity=".22"/>' +
        /* Chamas volumétricas em camadas, atrás das asas */
        '<g class="es-aura-flames" opacity=".95">' +
          flameSVG(200, 34, 0, 1.45, 0) +
          flameSVG(146, 78, -17, 1.1, 0.5) +
          flameSVG(256, 74, 16, 1.15, 1) +
          flameSVG(104, 158, -27, 0.82, 1.5) +
          flameSVG(300, 154, 25, 0.86, 2) +
          flameSVG(66, 254, -37, 0.62, 2.4) +
          flameSVG(336, 248, 35, 0.64, 0.9) +
        '</g>' +
        wingsSVG('fenixWing', '#982E22', { scale: 1.3, opacity: 0.88, line: '#FFE2AE' }) +
        /* Camada frontal de faíscas/brasa sobre as asas */
        '<g class="es-aura-flames" opacity=".7">' +
          flameSVG(178, 176, -8, 0.5, 1.2) +
          flameSVG(226, 172, 9, 0.54, 1.8) +
          flameSVG(126, 330, -32, 0.42, 2.6) +
          flameSVG(278, 326, 30, 0.44, 0.3) +
        '</g>' +
        '<g stroke="#F5A52D" stroke-width="1.3" fill="none" opacity=".5">' +
          '<circle cx="200" cy="262" r="188" stroke-dasharray="3 12"/></g>';
    }

    /* Camada tecnológica comum (todas as ligas): varredura de scanner,
       órbitas contrarrotativas e partículas em flutuação. */
    const particles = [
      [86, 132, 3, 0], [318, 108, 2.4, 0.9], [64, 320, 2.6, 1.7],
      [340, 336, 3.2, 2.4], [140, 60, 2.2, 3.1], [262, 452, 2.6, 1.2],
      [200, 478, 2.2, 2.8], [46, 214, 2, 4.2], [356, 226, 2, 3.6]
    ].map(function (p) {
      return '<circle class="es-aura-particle" style="animation-delay:' + p[3] + 's" ' +
        'cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" opacity=".55"/>';
    }).join('');

    const tech =
      '<g class="es-aura-tech">' +
        '<g class="es-aura-orbit">' +
          '<circle cx="200" cy="250" r="212" fill="none" stroke="' + main +
            '" stroke-width="1" stroke-dasharray="1 18" opacity=".5"/></g>' +
        '<g class="es-aura-orbit es-aura-orbit-rev">' +
          '<circle cx="200" cy="250" r="164" fill="none" stroke="' + main +
            '" stroke-width=".9" stroke-dasharray="300 60" opacity=".38"/></g>' +
        '<rect class="es-aura-scan" x="-50" y="-4" width="500" height="2.5" fill="url(#esScan)"/>' +
        '<g fill="' + main + '" stroke="none">' + particles + '</g>' +
      '</g>';

    return head + body + tech + '</svg>';
  }

  Cards.heroFigure = function () {
    const lg = E.State && E.State.currentLeague ? E.State.currentLeague() : null;
    return '<div class="es-hero-figure">' +
      (lg ? auraLayer(lg.id) : '') +
      auraSVG() +
      '<img src="assets/images/espadim-manequim.png" alt="Uniforme de cadete com espadim" onerror="this.parentNode.classList.add(\'sem-img\');this.remove()"></div>';
  };

  Cards.heroAura = auraLayer;


  /* Sonda silenciosa: só insere o PNG se ele existir (evita 404 no console). */
  Cards.mountHeroFigure = function (root) {
    const host = (root || document).querySelector('[data-hero-figure]');
    if (!host || host.querySelector('img')) return;
    const url = 'assets/images/espadim-hero-figure.png';
    fetch(url, { method: 'HEAD' })
      .then(function (res) {
        /* 204 = asset inexistente (servidor local); só insere em 200 real. */
        if (!res.ok || res.status !== 200) return;
        const img = document.createElement('img');
        img.src = url;
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');
        img.style.cssText = 'position:absolute;inset:0;opacity:0';
        img.onload = function () { img.style.opacity = '1'; };
        host.appendChild(img);
      })
      .catch(function () { /* sem arte própria — SVG embutido permanece */ });
  };

  E.Cards = Cards;
})(window);
