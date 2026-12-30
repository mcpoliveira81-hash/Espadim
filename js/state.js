/* =========================================================================
   ESPADIM — Estado global e seletores de dados
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;

  /* ---------- Definição das seis ligas (ordem fixa) ---------- */
  const LEAGUE_LIST = [
    { id: 'bronze', side: '#75452B',   name: 'Bronze',   step: 1, main: '#94603D', dark: '#75452B', light: '#F4E9DE', accent: '#C49A76', shape: 'medal' },
    { id: 'prata', side: '#4A5A71',    name: 'Prata',    step: 2, main: '#8995A5', dark: '#53657C', light: '#EDF0F4', accent: '#C7CED8', shape: 'shield' },
    { id: 'ouro', side: '#76540F',     name: 'Ouro',     step: 3, main: '#C69A36', dark: '#956B19', light: '#FAF1D9', accent: '#9B3545', shape: 'crown' },
    { id: 'diamante', side: '#175F86', name: 'Diamante', step: 4, main: '#46A8D6', dark: '#237CA9', light: '#E8F5FC', accent: '#A9E4F5', shape: 'crystal' },
    { id: 'mestre', side: '#4A2D75',   name: 'Mestre',   step: 5, main: '#67409A', dark: '#3C245F', light: '#F0EAF8', accent: '#D3B46C', shape: 'crest' },
    { id: 'fenix', side: '#982E22',    name: 'Fênix',    step: 6, main: '#DC572C', dark: '#982E22', light: '#FCEAE2', accent: '#F5A52D', shape: 'phoenix' }
  ];

  function leagueById(id) {
    return LEAGUE_LIST.find(function (l) { return l.id === id; }) || null;
  }

  /* ---------- Estado ---------- */
  const State = {
    db: null,
    _subs: [],
    _saveTimer: null,

    init: function () {
      this.db = E.Storage.read() || E.Storage.empty();
      if (!this.db.workoutPlan) this.db.workoutPlan = E.Storage.defaultPlan();
      this.applyLeagueTheme();
      return this.db;
    },

    subscribe: function (fn) {
      if (typeof fn === 'function') this._subs.push(fn);
      return function () {
        State._subs = State._subs.filter(function (f) { return f !== fn; });
      };
    },

    /* Grava em segundo plano (salvamento automático, não bloqueia a UI). */
    autosave: function () {
      clearTimeout(this._saveTimer);
      this._saveTimer = setTimeout(() => {
        const res = E.Storage.write(this.db);
        if (!res.ok) E.Toast && E.Toast.error(res.error);
      }, 220);
    },

    /* Persiste e notifica. rerender: true re-desenha o módulo atual. */
    commit: function (opts) {
      opts = opts || {};
      const res = E.Storage.write(this.db);
      if (!res.ok && E.Toast) E.Toast.error(res.error);
      this.applyLeagueTheme();
      this._subs.forEach(function (fn) {
        try { fn(State.db); } catch (err) { console.error('[ESPADIM] subscriber error', err); }
      });
      if (opts.rerender !== false && E.Router) E.Router.rerender();
      return res.ok;
    },

    replace: function (db) {
      this.db = db;
      if (!this.db.workoutPlan) this.db.workoutPlan = E.Storage.defaultPlan();
      this.applyLeagueTheme();
      const res = E.Storage.write(this.db);
      this._subs.forEach(function (fn) { try { fn(State.db); } catch (e) { console.error(e); } });
      if (E.Router) E.Router.rerender();
      return res.ok;
    },

    /* Publica os tokens da liga ativa no :root.
       Tokens: --league-primary (cor principal), --league-dark, --league-soft
       (superfície suave), --league-ring (anel/energia). Os aliases legados
       (--league, --league-light, --league-accent) são mantidos para
       compatibilidade com os componentes existentes. */
    applyLeagueTheme: function () {
      const lg = leagueById(this.db.leagues.current);
      const root = document.documentElement;
      const set = function (k, v) { root.style.setProperty(k, v); };
      if (lg) {
        set('--league-primary', lg.main);
        set('--league-dark', lg.dark);
        set('--league-soft', lg.light);
        set('--league-ring', lg.accent);
        set('--league-sidebar-bg', lg.side);
        /* aliases legados */
        set('--league', lg.main);
        set('--league-light', lg.light);
        set('--league-accent', lg.accent);
        root.setAttribute('data-league', lg.id);
      } else {
        set('--league-primary', '#5B7B8C');
        set('--league-dark', '#3E5766');
        set('--league-soft', '#EDF0F4');
        set('--league-ring', '#5B7B8C');
        set('--league-sidebar-bg', '#3E5766');
        set('--league', '#5B7B8C');
        set('--league-light', '#EDF0F4');
        set('--league-accent', '#5B7B8C');
        root.setAttribute('data-league', 'none');
      }
    },

    currentLeague: function () { return leagueById(this.db.leagues.current); }
  };

  /* =========================================================================
     Seletores — consultas reais sobre os dados gravados
     ========================================================================= */
  const Select = {
    weekRange: function (ref) {
      const d = ref instanceof Date ? ref : new Date();
      const ws = State.db.settings.weekStart;
      return {
        start: U.toISO(U.startOfWeek(d, ws)),
        end: U.toISO(U.endOfWeek(d, ws))
      };
    },

    studyInWeek: function (ref) {
      const w = Select.weekRange(ref);
      return State.db.studyLogs
        .filter(function (l) { return U.inRange(l.date, w.start, w.end); })
        .sort(function (a, b) { return a.date.localeCompare(b.date); });
    },

    studyHoursInWeek: function (ref) {
      return U.round(U.sum(Select.studyInWeek(ref), function (l) { return l.hours; }), 1);
    },

    mocksSorted: function () {
      return State.db.mockTests.slice().sort(function (a, b) {
        return b.date.localeCompare(a.date);
      });
    },

    lastMock: function () {
      const list = Select.mocksSorted();
      return list.length ? list[0] : null;
    },

    workoutsInWeek: function (ref) {
      const w = Select.weekRange(ref);
      return State.db.workouts.filter(function (x) {
        return x.status === 'done' && U.inRange(x.date, w.start, w.end);
      });
    },

    runsInWeek: function (ref) {
      const w = Select.weekRange(ref);
      return State.db.runs.filter(function (r) { return U.inRange(r.date, w.start, w.end); });
    },

    /* Ocorrências de um dia (inclui recorrências e exclui as puladas). */
    occurrencesOn: function (iso) {
      const date = U.parseISO(iso);
      if (!date) return [];
      return State.db.events
        .filter(function (ev) {
          if (ev.skipped.indexOf(iso) >= 0) return false;
          if (ev.repeat === 'none') return ev.date === iso;
          if (iso < ev.date) return false;
          const dow = date.getDay();
          if (ev.repeat === 'daily') return true;
          if (ev.repeat === 'weekdays') return dow >= 1 && dow <= 5;
          if (ev.repeat === 'weekly') {
            const base = U.parseISO(ev.date);
            return base && base.getDay() === dow;
          }
          return false;
        })
        .map(function (ev) {
          return Object.assign({}, ev, {
            occurrenceDate: iso,
            isDone: !!ev.done[iso],
            isSingle: ev.repeat === 'none'
          });
        })
        .sort(function (a, b) {
          if (a.order !== b.order) return a.order - b.order;
          return (a.time || '99:99').localeCompare(b.time || '99:99');
        });
    },

    eventsBetween: function (startISO, endISO) {
      const out = [];
      let cursor = U.parseISO(startISO);
      const end = U.parseISO(endISO);
      let guard = 0;
      while (cursor && end && cursor <= end && guard < 400) {
        out.push.apply(out, Select.occurrencesOn(U.toISO(cursor)));
        cursor = U.addDays(cursor, 1);
        guard++;
      }
      return out;
    },

    sleepOn: function (iso) {
      return State.db.sleep.find(function (s) { return s.date === iso; }) || null;
    },

    /* Dias com ao menos um registro nos últimos N dias (consistência real). */
    consistency: function (days) {
      const n = days || 7;
      const today = new Date();
      let hit = 0;
      for (let i = 0; i < n; i++) {
        const iso = U.toISO(U.addDays(today, -i));
        const hasStudy = State.db.studyLogs.some(function (l) { return l.date === iso && l.hours > 0; });
        const hasWorkout = State.db.workouts.some(function (w) { return w.date === iso && w.status === 'done'; });
        const hasRun = State.db.runs.some(function (r) { return r.date === iso; });
        const hasDoneEvent = Select.occurrencesOn(iso).some(function (o) { return o.isDone; });
        const hasSleep = !!Select.sleepOn(iso);
        if (hasStudy || hasWorkout || hasRun || hasDoneEvent || hasSleep) hit++;
      }
      return { hit: hit, total: n, percent: Math.round((hit / n) * 100) };
    },

    /* Ritmo semanal: projeção até o fim da semana com base nos registros. */
    studyProjection: function () {
      const goal = State.db.settings.weeklyStudyGoal;
      const w = Select.weekRange();
      const hours = Select.studyHoursInWeek();
      const start = U.parseISO(w.start);
      const end = U.parseISO(w.end);
      const now = new Date();

      const totalMs = Math.max(1, end - start + 86400000);
      const elapsedMs = U.clamp(now - start, 0, totalMs);
      const fraction = elapsedMs / totalMs;
      const projected = fraction > 0.02 ? hours / fraction : 0;

      let pace = 'none';
      if (goal > 0) {
        if (projected >= goal * 1.05) pace = 'above';
        else if (projected >= goal * 0.9) pace = 'on';
        else pace = 'below';
      }

      return {
        goal: goal,
        hours: hours,
        percent: goal > 0 ? U.clamp(Math.round((hours / goal) * 100), 0, 999) : null,
        projected: U.round(projected, 1),
        fraction: fraction,
        pace: pace,
        range: w
      };
    },

    /* Sessão de treino prevista para a data. */
    plannedSessionOn: function (iso) {
      const date = U.parseISO(iso);
      if (!date) return null;
      const dow = date.getDay();
      const plan = State.db.workoutPlan;
      const keys = ['A', 'B', 'C'];
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (State.db.settings.trainingDays[k] === dow) return plan[k];
      }
      return null;
    },

    isRunDay: function (iso) {
      const date = U.parseISO(iso);
      if (!date || !State.db.settings.runEnabled) return false;
      return State.db.settings.runDay === date.getDay();
    },

    workoutDoneOn: function (iso, kind) {
      return State.db.workouts.find(function (w) {
        return w.date === iso && w.kind === kind && w.status === 'done';
      }) || null;
    },

    /* Nº de semanas (últimas N) em que a meta foi atingida. */
    goalWeeksMet: function (weeks) {
      const n = weeks || 4;
      const goal = State.db.settings.weeklyStudyGoal;
      let met = 0;
      let available = 0;
      for (let i = 0; i < n; i++) {
        const ref = U.addDays(new Date(), -7 * i);
        const w = Select.weekRange(ref);
        const hours = Select.studyHoursInWeek(ref);
        if (w.start > U.today()) continue;
        available++;
        if (goal > 0 && hours >= goal) met++;
      }
      return { met: met, available: available, goal: goal };
    },

    /* Série semanal de horas de estudo (mais antiga primeiro). */
    weeklyStudySeries: function (weeks) {
      const n = weeks || 8;
      const out = [];
      for (let i = n - 1; i >= 0; i--) {
        const ref = U.addDays(new Date(), -7 * i);
        const w = Select.weekRange(ref);
        out.push({
          start: w.start,
          label: U.fmtDayMonth(U.parseISO(w.start)),
          value: Select.studyHoursInWeek(ref)
        });
      }
      return out;
    }
  };

  E.LEAGUE_LIST = LEAGUE_LIST;
  E.leagueById = leagueById;
  E.State = State;
  E.Select = Select;
})(window);
