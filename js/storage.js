/* =========================================================================
   ESPADIM — Camada de persistência (localStorage)
   Separada da interface: preparada para migração futura para banco de dados.
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const KEY = 'espadim:db:v1';

  const LEAGUES = ['bronze', 'prata', 'ouro', 'diamante', 'mestre', 'fenix'];

  function emptyDB() {
    const year = new Date().getFullYear();
    return {
      version: 1,
      createdAt: new Date().toISOString(),
      profile: {
        name: '',
        avatar: null,          // emoji opcional; null = iniciais
        rank: null,            // posição no ranking (manual)
        rankUpdatedAt: null,
        rankNote: ''
      },
      settings: {
        referenceYear: year,
        weeklyStudyGoal: null, // horas/semana (null = não configurada)
        trainingDays: { A: 1, B: 3, C: 6 }, // 0 = domingo
        runDay: 6,
        runEnabled: true,
        weekStart: 1,
        defaultCalendarView: 'week'
      },
      leagues: {
        current: null,         // id da liga — definido manualmente pelo usuário
        history: []            // { id, league, rank, date, note }
      },
      events: [],              // { id, title, date, time, category, repeat, fixed, order, done:{iso:true}, skipped:[iso] }
      studyLogs: [],           // { id, date, hours, note }
      mockTests: [],           // { id, name, date, score, percent, note }
      workouts: [],            // { id, date, kind:'A'|'B'|'C', name, status, detail:[...], note }
      runs: [],                // { id, date, duration, distance, pace, note }
      sleep: [],               // { id, date, bed, wake }
      workoutPlan: null        // { A:{focus, exercises:[]}, B:{...}, C:{...} }
    };
  }

  /* Plano padrão de treino — os 19 exercícios definidos. */
  function defaultPlan() {
    return {
      A: {
        id: 'A',
        label: 'Treino A',
        day: 1,
        focus: 'Peitoral, ombros e tríceps',
        exercises: [
          'Supino com halteres no chão',
          'Crucifixo no chão',
          'Flexão',
          'Desenvolvimento',
          'Elevação lateral',
          'Elevação frontal',
          'Extensão francesa',
          'Tríceps testa'
        ]
      },
      B: {
        id: 'B',
        label: 'Treino B',
        day: 3,
        focus: 'Pernas e abdômen',
        exercises: [
          'Agachamento com barra',
          'Agachamento goblet',
          'Afundo búlgaro',
          'Stiff',
          'Abdominal tradicional'
        ]
      },
      C: {
        id: 'C',
        label: 'Treino C',
        day: 6,
        focus: 'Costas e bíceps',
        exercises: [
          'Remada curvada',
          'Remada bilateral',
          'Rosca direta',
          'Rosca martelo',
          'Bíceps sentado',
          'Rosca concentrada'
        ]
      }
    };
  }

  function isArr(v) { return Array.isArray(v); }

  /* Validação e saneamento — garante integridade na leitura/importação. */
  function validate(raw) {
    const base = emptyDB();
    if (!raw || typeof raw !== 'object') return base;

    const db = base;

    if (raw.version) db.version = Number(raw.version) || 1;
    if (typeof raw.createdAt === 'string') db.createdAt = raw.createdAt;

    const p = raw.profile || {};
    db.profile = {
      name: typeof p.name === 'string' ? p.name.slice(0, 80) : '',
      avatar: typeof p.avatar === 'string' ? p.avatar.slice(0, 8) : null,
      rank: p.rank === null || p.rank === undefined || p.rank === '' ? null : Math.max(1, Math.round(Number(p.rank) || 0)) || null,
      rankUpdatedAt: typeof p.rankUpdatedAt === 'string' ? p.rankUpdatedAt : null,
      rankNote: typeof p.rankNote === 'string' ? p.rankNote.slice(0, 300) : ''
    };

    const s = raw.settings || {};
    const days = s.trainingDays || {};
    db.settings = {
      referenceYear: Number(s.referenceYear) || new Date().getFullYear(),
      weeklyStudyGoal: s.weeklyStudyGoal === null || s.weeklyStudyGoal === undefined || s.weeklyStudyGoal === ''
        ? null : Math.max(0, Number(s.weeklyStudyGoal)),
      trainingDays: {
        A: clampDay(days.A, 1),
        B: clampDay(days.B, 3),
        C: clampDay(days.C, 6)
      },
      runDay: clampDay(s.runDay, 6),
      runEnabled: s.runEnabled !== false,
      weekStart: Number(s.weekStart) === 0 ? 0 : 1,
      defaultCalendarView: ['week', 'month', 'year', 'day'].indexOf(s.defaultCalendarView) >= 0 ? s.defaultCalendarView : 'week'
    };

    const l = raw.leagues || {};
    db.leagues = {
      current: LEAGUES.indexOf(l.current) >= 0 ? l.current : null,
      history: isArr(l.history) ? l.history.filter(Boolean).map(function (h) {
        return {
          id: String(h.id || E.U.uid('lg')),
          league: LEAGUES.indexOf(h.league) >= 0 ? h.league : null,
          rank: h.rank === null || h.rank === undefined || h.rank === '' ? null : Number(h.rank) || null,
          date: typeof h.date === 'string' ? h.date : null,
          note: typeof h.note === 'string' ? h.note.slice(0, 300) : ''
        };
      }) : []
    };

    db.events = isArr(raw.events) ? raw.events.filter(function (e) {
      return e && typeof e.title === 'string' && typeof e.date === 'string';
    }).map(function (e) {
      return {
        id: String(e.id || E.U.uid('ev')),
        title: e.title.slice(0, 120),
        date: e.date,
        time: typeof e.time === 'string' ? e.time : '',
        category: typeof e.category === 'string' ? e.category : 'compromisso',
        repeat: ['none', 'daily', 'weekdays', 'weekly'].indexOf(e.repeat) >= 0 ? e.repeat : 'none',
        fixed: !!e.fixed,
        order: Number(e.order) || 0,
        done: (e.done && typeof e.done === 'object') ? e.done : {},
        skipped: isArr(e.skipped) ? e.skipped : []
      };
    }) : [];

    db.studyLogs = isArr(raw.studyLogs) ? raw.studyLogs.filter(function (x) {
      return x && typeof x.date === 'string';
    }).map(function (x) {
      return {
        id: String(x.id || E.U.uid('st')),
        date: x.date,
        hours: Math.max(0, Number(x.hours) || 0),
        note: typeof x.note === 'string' ? x.note.slice(0, 300) : ''
      };
    }) : [];

    db.mockTests = isArr(raw.mockTests) ? raw.mockTests.filter(function (x) {
      return x && typeof x.date === 'string';
    }).map(function (x) {
      return {
        id: String(x.id || E.U.uid('mt')),
        name: typeof x.name === 'string' && x.name ? x.name.slice(0, 120) : 'Simulado',
        date: x.date,
        score: x.score === null || x.score === undefined || x.score === '' ? null : Number(x.score),
        percent: x.percent === null || x.percent === undefined || x.percent === '' ? null : Number(x.percent),
        note: typeof x.note === 'string' ? x.note.slice(0, 300) : ''
      };
    }) : [];

    db.workouts = isArr(raw.workouts) ? raw.workouts.filter(function (x) {
      return x && typeof x.date === 'string';
    }).map(function (x) {
      return {
        id: String(x.id || E.U.uid('wo')),
        date: x.date,
        kind: String(x.kind || 'A'),
        name: typeof x.name === 'string' ? x.name : 'Treino',
        status: x.status === 'skipped' ? 'skipped' : 'done',
        note: typeof x.note === 'string' ? x.note.slice(0, 300) : '',
        detail: isArr(x.detail) ? x.detail.map(function (d) {
          return {
            name: String(d.name || ''),
            sets: d.sets === undefined ? '' : String(d.sets),
            reps: d.reps === undefined ? '' : String(d.reps),
            load: d.load === undefined ? '' : String(d.load),
            note: typeof d.note === 'string' ? d.note.slice(0, 200) : ''
          };
        }) : []
      };
    }) : [];

    db.runs = isArr(raw.runs) ? raw.runs.filter(function (x) {
      return x && typeof x.date === 'string';
    }).map(function (x) {
      return {
        id: String(x.id || E.U.uid('rn')),
        date: x.date,
        duration: Math.max(0, Number(x.duration) || 0),
        distance: Math.max(0, Number(x.distance) || 0),
        pace: x.pace ? String(x.pace) : '',
        note: typeof x.note === 'string' ? x.note.slice(0, 300) : ''
      };
    }) : [];

    db.sleep = isArr(raw.sleep) ? raw.sleep.filter(function (x) {
      return x && typeof x.date === 'string';
    }).map(function (x) {
      return {
        id: String(x.id || E.U.uid('sl')),
        date: x.date,
        bed: typeof x.bed === 'string' ? x.bed : '',
        wake: typeof x.wake === 'string' ? x.wake : ''
      };
    }) : [];

    db.workoutPlan = sanitizePlan(raw.workoutPlan);
    return db;
  }

  function clampDay(v, fallback) {
    const n = Number(v);
    if (!isFinite(n) || n < 0 || n > 6) return fallback;
    return Math.round(n);
  }

  function sanitizePlan(plan) {
    const base = defaultPlan();
    if (!plan || typeof plan !== 'object') return base;
    ['A', 'B', 'C'].forEach(function (k) {
      const src = plan[k];
      if (!src || typeof src !== 'object') return;
      if (Array.isArray(src.exercises)) {
        const clean = src.exercises
          .map(function (e) { return typeof e === 'string' ? e.trim() : ''; })
          .filter(Boolean)
          .slice(0, 60);
        if (clean.length) base[k].exercises = clean;
      }
      if (typeof src.focus === 'string' && src.focus.trim()) base[k].focus = src.focus.slice(0, 120);
      if (src.day !== undefined) base[k].day = clampDay(src.day, base[k].day);
    });
    return base;
  }

  const Storage = {
    KEY: KEY,
    LEAGUES: LEAGUES,
    empty: emptyDB,
    defaultPlan: defaultPlan,
    validate: validate,

    /* Leitura segura: retorna null quando não há dados válidos. */
    read: function () {
      try {
        const raw = global.localStorage.getItem(KEY);
        if (!raw) return null;
        return validate(JSON.parse(raw));
      } catch (err) {
        console.warn('[ESPADIM] Falha ao ler dados armazenados:', err);
        return null;
      }
    },

    write: function (db) {
      try {
        global.localStorage.setItem(KEY, JSON.stringify(db));
        return { ok: true };
      } catch (err) {
        console.error('[ESPADIM] Falha ao gravar dados:', err);
        return { ok: false, error: err && err.name === 'QuotaExceededError'
          ? 'Espaço de armazenamento insuficiente.'
          : 'Não foi possível salvar os dados neste navegador.' };
      }
    },

    exportJSON: function (db) {
      return JSON.stringify({ app: 'ESPADIM', exportedAt: new Date().toISOString(), data: db }, null, 2);
    },

    /* Importa backup validado. Lança erro com mensagem amigável. */
    importJSON: function (text) {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        throw new Error('Arquivo inválido: não foi possível interpretar o JSON.');
      }
      const data = parsed && parsed.data ? parsed.data : parsed;
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('Arquivo inválido: estrutura de dados não reconhecida.');
      }
      const db = validate(data);
      const count = (db.events.length + db.studyLogs.length + db.mockTests.length +
        db.workouts.length + db.runs.length + db.sleep.length);
      if (count === 0 && !db.profile.name && !db.leagues.current) {
        throw new Error('O arquivo parece estar vazio. Nenhum registro foi encontrado.');
      }
      return db;
    },

    clear: function () {
      try { global.localStorage.removeItem(KEY); return true; }
      catch (err) { console.error(err); return false; }
    },

    /* Uso aproximado do armazenamento (bytes). */
    usage: function () {
      try {
        const raw = global.localStorage.getItem(KEY) || '';
        const bytes = new Blob([raw]).size;
        return { bytes: bytes, label: (bytes / 1024).toFixed(1) + ' KB' };
      } catch (err) {
        return { bytes: 0, label: '—' };
      }
    }
  };

  E.Storage = Storage;
})(window);
