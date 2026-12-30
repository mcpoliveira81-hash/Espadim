/* =========================================================================
   ESPADIM — Gráficos em SVG (sem dependências externas)
   Todos os gráficos exigem dados reais; sem dados, exibem orientação.
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const Charts = {};

  const PALETTE = {
    steel: '#5B7B8C',
    clay: '#C68B6B',
    olive: '#7B8E4E',
    night: '#18181B',
    muted: '#A1A1AA'
  };
  Charts.PALETTE = PALETTE;

  function hasData(series) {
    return Array.isArray(series) && series.some(function (d) { return U.num(d.value) > 0; });
  }

  /* ---------- Estado vazio dos gráficos ---------- */
  Charts.empty = function (text) {
    return '<div class="es-empty" style="padding:34px 18px">' +
      '<div class="es-empty-title">Sem dados para exibir</div>' +
      '<p class="es-empty-text">' + U.esc(text || 'Registre suas atividades para que o gráfico apareça aqui.') + '</p>' +
      '</div>';
  };

  /* ---------- Gráfico de barras ---------- */
  Charts.bar = function (series, opts) {
    opts = opts || {};
    if (!hasData(series)) return Charts.empty(opts.emptyText);

    const w = 640, h = opts.height || 200;
    const padL = 34, padR = 8, padT = 16, padB = 26;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const max = Math.max.apply(null, series.map(function (d) { return U.num(d.value); }));
    const top = max <= 0 ? 1 : niceMax(max);
    const color = opts.color || PALETTE.steel;

    const bw = innerW / series.length;
    const barW = Math.min(opts.barWidth || 26, bw * 0.62);

    let bars = '', labels = '', grid = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const y = padT + innerH - (innerH * i) / ticks;
      const val = (top * i) / ticks;
      grid += '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y +
        '" stroke="#EDEEF0" stroke-width="1"/>' +
        '<text x="' + (padL - 7) + '" y="' + (y + 3.5) + '" text-anchor="end" font-size="9.5" ' +
        'fill="#A1A1AA" font-family="Inter, sans-serif">' + U.esc(fmtTick(val, opts.suffix)) + '</text>';
    }

    series.forEach(function (d, i) {
      const v = U.num(d.value);
      const bh = top > 0 ? (v / top) * innerH : 0;
      const x = padL + bw * i + (bw - barW) / 2;
      const y = padT + innerH - bh;
      bars += '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + Math.max(bh, v > 0 ? 2 : 0) +
        '" rx="4" fill="' + (d.color || color) + '" opacity="' + (v > 0 ? 1 : 0.25) + '">' +
        '<title>' + U.esc(d.label + ': ' + (opts.suffix ? v + opts.suffix : v)) + '</title></rect>';
      if (v > 0 && opts.showValues) {
        bars += '<text x="' + (x + barW / 2) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10" ' +
          'font-weight="600" fill="#71717A" font-family="Inter, sans-serif">' + U.esc(fmtTick(v, opts.suffix)) + '</text>';
      }
      labels += '<text x="' + (padL + bw * i + bw / 2) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="9.5" ' +
        'fill="#A1A1AA" font-family="Inter, sans-serif">' + U.esc(d.label) + '</text>';
    });

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="xMidYMid meet" ' +
      'role="img" aria-label="' + U.esc(opts.aria || 'Gráfico de barras') + '">' +
      grid + bars + labels + '</svg>';
  };

  /* ---------- Gráfico de linha ---------- */
  Charts.line = function (series, opts) {
    opts = opts || {};
    if (!hasData(series)) return Charts.empty(opts.emptyText);

    const w = 640, h = opts.height || 200;
    const padL = 34, padR = 12, padT = 16, padB = 26;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const values = series.map(function (d) { return U.num(d.value); });
    const max = Math.max.apply(null, values);
    const top = max <= 0 ? 1 : niceMax(max);
    const color = opts.color || PALETTE.steel;

    const stepX = series.length > 1 ? innerW / (series.length - 1) : 0;
    const px = function (i) { return series.length > 1 ? padL + stepX * i : padL + innerW / 2; };
    const py = function (v) { return padT + innerH - (U.num(v) / top) * innerH; };

    let grid = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const y = padT + innerH - (innerH * i) / ticks;
      grid += '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="#EDEEF0"/>' +
        '<text x="' + (padL - 7) + '" y="' + (y + 3.5) + '" text-anchor="end" font-size="9.5" ' +
        'fill="#A1A1AA" font-family="Inter, sans-serif">' + U.esc(fmtTick((top * i) / ticks, opts.suffix)) + '</text>';
    }

    const pts = series.map(function (d, i) { return px(i) + ',' + py(d.value); });
    const path = pts.join(' ');
    const area = 'M' + px(0) + ',' + (padT + innerH) + ' L' + pts.join(' L') +
      ' L' + px(series.length - 1) + ',' + (padT + innerH) + ' Z';

    let dots = '', labels = '';
    series.forEach(function (d, i) {
      const cx = px(i), cy = py(d.value);
      dots += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#FFFFFF" stroke="' + (d.color || color) + '" stroke-width="2.2">' +
        '<title>' + U.esc(d.label + ': ' + (opts.suffix ? U.num(d.value) + opts.suffix : U.num(d.value))) + '</title></circle>';
      const showLabel = series.length <= 10 || i % Math.ceil(series.length / 10) === 0;
      if (showLabel) {
        labels += '<text x="' + cx + '" y="' + (h - 8) + '" text-anchor="middle" font-size="9.5" fill="#A1A1AA" ' +
          'font-family="Inter, sans-serif">' + U.esc(d.label) + '</text>';
      }
    });

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="xMidYMid meet" ' +
      'role="img" aria-label="' + U.esc(opts.aria || 'Gráfico de linha') + '">' +
      grid +
      '<path d="' + area + '" fill="' + color + '" opacity="0.09"/>' +
      '<polyline points="' + path + '" fill="none" stroke="' + color + '" stroke-width="2.4" ' +
        'stroke-linecap="round" stroke-linejoin="round"/>' +
      dots + labels + '</svg>';
  };

  /* ---------- Comparativo em pares (estudo x meta) ---------- */
  Charts.dualBar = function (series, opts) {
    opts = opts || {};
    if (!hasData(series)) return Charts.empty(opts.emptyText);
    return Charts.bar(series.map(function (d) {
      return { label: d.label, value: d.value, color: d.color || PALETTE.steel };
    }), opts);
  };

  /* ---------- Distribuição horizontal (frequência) ---------- */
  Charts.hBars = function (items, opts) {
    opts = opts || {};
    if (!items.length) return Charts.empty(opts.emptyText);
    const max = Math.max.apply(null, items.map(function (i) { return U.num(i.value); })) || 1;
    return '<div class="flex flex-col gap-3">' + items.map(function (it) {
      const p = Math.round((U.num(it.value) / max) * 100);
      return '<div>' +
        '<div class="flex items-center justify-between mb-1.5">' +
          '<span class="text-[13px] font-medium">' + U.esc(it.label) + '</span>' +
          '<span class="text-[12.5px] text-muted tabular-nums">' + U.esc(it.display !== undefined ? it.display : it.value) + '</span>' +
        '</div>' +
        '<div class="es-progress"><i style="width:' + p + '%;background:' + (it.color || opts.color || PALETTE.steel) + '"></i></div>' +
        '</div>';
    }).join('') + '</div>';
  };

  /* ---------- Helpers ---------- */
  function niceMax(v) {
    if (v <= 5) return Math.ceil(v);
    const mag = Math.pow(10, Math.floor(Math.log10(v)));
    const norm = v / mag;
    let step;
    if (norm <= 1) step = 1;
    else if (norm <= 2) step = 2;
    else if (norm <= 2.5) step = 2.5;
    else if (norm <= 5) step = 5;
    else step = 10;
    return step * mag;
  }

  function fmtTick(v, suffix) {
    const n = U.round(v, v < 10 ? 1 : 0);
    const s = Number.isInteger(n) ? String(n) : String(n).replace('.', ',');
    return s + (suffix || '');
  }

  E.Charts = Charts;
})(window);
