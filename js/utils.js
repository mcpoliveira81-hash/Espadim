/* =========================================================================
   ESPADIM — Utilitários
   ========================================================================= */
(function (global) {
  'use strict';

  const U = {};

  /* ---------- Identificadores ---------- */
  U.uid = function (prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    const time = Date.now().toString(36).slice(-4);
    return (prefix ? prefix + '-' : '') + time + rand;
  };

  /* ---------- Segurança de exibição ---------- */
  U.esc = function (value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- Datas ---------- */
  U.pad = function (n) { return String(n).padStart(2, '0'); };

  U.toISO = function (date) {
    const d = date instanceof Date ? date : U.parseISO(date);
    if (!d || isNaN(d)) return '';
    return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate());
  };

  U.parseISO = function (iso) {
    if (!iso) return null;
    const parts = String(iso).split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  };

  U.today = function () { return U.toISO(new Date()); };

  U.addDays = function (date, n) {
    const d = date instanceof Date ? new Date(date) : U.parseISO(date);
    d.setDate(d.getDate() + n);
    return d;
  };

  U.addMonths = function (date, n) {
    const d = new Date(date);
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    return d;
  };

  U.sameDay = function (a, b) {
    const da = a instanceof Date ? a : U.parseISO(a);
    const db = b instanceof Date ? b : U.parseISO(b);
    if (!da || !db) return false;
    return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
  };

  U.startOfWeek = function (date, weekStart) {
    const d = date instanceof Date ? new Date(date) : U.parseISO(date);
    const ws = typeof weekStart === 'number' ? weekStart : 1;
    const diff = (d.getDay() - ws + 7) % 7;
    d.setDate(d.getDate() - diff);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  U.endOfWeek = function (date, weekStart) {
    const s = U.startOfWeek(date, weekStart);
    return U.addDays(s, 6);
  };

  U.weekDays = function (date, weekStart) {
    const s = U.startOfWeek(date, weekStart);
    return Array.from({ length: 7 }, function (_, i) { return U.addDays(s, i); });
  };

  U.inRange = function (iso, startISO, endISO) {
    return iso >= startISO && iso <= endISO;
  };

  U.daysBetween = function (a, b) {
    const da = U.parseISO(a), db = U.parseISO(b);
    if (!da || !db) return 0;
    return Math.round((db - da) / 86400000);
  };

  U.DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  U.DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  U.MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  U.MESES_CURTOS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  U.fmtLong = function (date) {
    const d = date instanceof Date ? date : U.parseISO(date);
    if (!d) return '';
    return U.DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + U.MESES[d.getMonth()].toLowerCase() + ' de ' + d.getFullYear();
  };

  U.fmtMedium = function (date) {
    const d = date instanceof Date ? date : U.parseISO(date);
    if (!d) return '';
    return U.pad(d.getDate()) + '/' + U.pad(d.getMonth() + 1) + '/' + d.getFullYear();
  };

  U.fmtDayMonth = function (date) {
    const d = date instanceof Date ? date : U.parseISO(date);
    if (!d) return '';
    return d.getDate() + ' ' + U.MESES_CURTOS[d.getMonth()];
  };

  U.fmtTime = function (date) {
    const d = date instanceof Date ? date : new Date();
    return U.pad(d.getHours()) + ':' + U.pad(d.getMinutes());
  };

  /* ---------- Saudação e frases ---------- */
  U.greeting = function () {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  U.PHRASES = [
    'Sua evolução começa com o que você faz hoje.',
    'Constância vence intensidade.',
    'Disciplina é escolher o que importa, todos os dias.',
    'Onde a preparação encontra a oportunidade.',
    'Pequenos registros, grandes resultados.',
    'Faça hoje o que o futuro agradecerá.',
    'A disciplina constrói o que a motivação começa.',
    'Evoluir é repetir o essencial.',
    'Preparação não é acaso, é rotina.',
    'Siga o processo, confie no histórico.',
    'O esforço invisível sustenta a conquista visível.',
    'Regularidade é a forma mais silenciosa de excelência.'
  ];

  U.phraseOfTheDay = function () {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const day = Math.floor((now - start) / 86400000);
    return U.PHRASES[day % U.PHRASES.length];
  };

  /* ---------- Números ---------- */
  U.clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };

  U.num = function (value, fallback) {
    const n = Number(value);
    return isFinite(n) ? n : (fallback === undefined ? 0 : fallback);
  };

  U.round = function (v, places) {
    const p = Math.pow(10, places === undefined ? 1 : places);
    return Math.round(U.num(v) * p) / p;
  };

  U.sum = function (arr, getter) {
    return arr.reduce(function (acc, item) {
      return acc + U.num(getter ? getter(item) : item, 0);
    }, 0);
  };

  U.hrs = function (v) {
    const n = U.round(U.num(v), 1);
    return (Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',')) + ' h';
  };

  U.pct = function (part, total) {
    if (!total) return 0;
    return U.clamp(Math.round((part / total) * 100), 0, 999);
  };

  U.pace = function (minutes, km) {
    if (!km || !minutes) return null;
    const p = minutes / km;
    const m = Math.floor(p);
    const s = Math.round((p - m) * 60);
    return m + "'" + U.pad(s === 60 ? 0 : s) + '"';
  };

  U.minutesLabel = function (min) {
    const m = U.num(min);
    const h = Math.floor(m / 60);
    const r = Math.round(m % 60);
    return h > 0 ? h + 'h' + (r ? U.pad(r) : '') : r + ' min';
  };

  /* ---------- Texto ---------- */
  U.titleCase = function (str) {
    return String(str || '').replace(/\w\S*/g, function (t) {
      return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
    });
  };

  U.initials = function (name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'E';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  /* ---------- DOM ---------- */
  U.$ = function (sel, root) { return (root || document).querySelector(sel); };
  U.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  U.debounce = function (fn, wait) {
    let t;
    return function () {
      const args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait || 180);
    };
  };

  U.download = function (filename, content, mime) {
    /* Página publicada: usa a capacidade de downloads; local: link comum. */
    if (window.claude && window.claude.use) {
      window.claude.use('downloads').then(function (d) {
        if (d) d.save({ filename: filename, data: content }).catch(function () {});
      });
      return;
    }
    const blob = new Blob([content], { type: mime || 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  };

  /* ---------- Categorias de atividade ---------- */
  U.CATEGORIES = [
    { id: 'estudos', label: 'Estudos' },
    { id: 'musculacao', label: 'Musculação' },
    { id: 'corrida', label: 'Corrida' },
    { id: 'simulado', label: 'Simulado' },
    { id: 'revisao', label: 'Revisão' },
    { id: 'compromisso', label: 'Compromisso' }
  ];

  U.categoryLabel = function (id) {
    const found = U.CATEGORIES.find(function (c) { return c.id === id; });
    return found ? found.label : U.titleCase(id || 'Atividade');
  };

  U.REPEATS = [
    { id: 'none', label: 'Não repete' },
    { id: 'daily', label: 'Todos os dias' },
    { id: 'weekdays', label: 'Dias úteis' },
    { id: 'weekly', label: 'Semanalmente' }
  ];

  U.repeatLabel = function (id) {
    const found = U.REPEATS.find(function (r) { return r.id === id; });
    return found ? found.label : 'Não repete';
  };

  global.ESPADIM = global.ESPADIM || {};
  global.ESPADIM.U = U;
})(window);
