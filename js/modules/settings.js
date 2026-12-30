/* =========================================================================
   ESPADIM — Módulo: Configurações
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const C = E.Cards;
  const S = E.State;

  const Settings = {
    meta: { title: 'Configurações', subtitle: 'Perfil, preferências e dados' },

    render: function (view) {
      const db = S.db;
      const usage = E.Storage.usage();

      view.innerHTML =
        '<div class="grid grid-cols-1 xl:grid-cols-2 gap-5">' +
          profileCardHTML(db) +
          studiesCardHTML(db) +
          trainingCardHTML(db) +
          viewCardHTML(db) +
        '</div>' +
        '<div class="mt-5">' + dataCardHTML(usage) + '</div>';

      bind(view);
    }
  };

  /* =========================================================================
     Perfil
     ========================================================================= */
  function profileCardHTML(db) {
    const p = db.profile;
    const lg = S.currentLeague();

    return '<section class="es-card es-accent es-card-pad">' +
      C.sectionHead('Perfil', { sub: 'Como você aparece no ESPADIM' }) +

      '<div class="flex items-center gap-4 mb-4 min-w-0">' +
        C.leagueTile(lg ? lg.id : null, 44) +
        '<div class="min-w-0">' +
          '<p class="text-[14.5px] font-semibold">' + U.esc(p.name || 'Sem nome definido') + '</p>' +
          '<p class="text-[12.5px] text-muted">' + (lg ? 'Liga ' + U.esc(lg.name) : 'Liga não definida') + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="es-field">' +
        '<label class="es-label" for="setName">Nome de exibição</label>' +
        '<input class="es-input" id="setName" maxlength="80" placeholder="Seu nome" value="' + U.esc(p.name) + '">' +
      '</div>' +

      '<div class="es-field-row two">' +
        '<div class="es-field">' +
          '<label class="es-label" for="setYear">Ano de referência</label>' +
          '<input class="es-input" type="number" id="setYear" min="2000" max="2100" value="' +
            db.settings.referenceYear + '">' +
        '</div>' +
        '<div class="es-field">' +
          '<label class="es-label">Liga atual</label>' +
          '<button class="es-btn w-full justify-between" id="openLeague" style="height:40px">' +
            '<span>' + U.esc(lg ? lg.name : 'Não definida') + '</span>' + C.icon('arrowRight') + '</button>' +
        '</div>' +
      '</div>' +

      '<button class="es-btn es-btn-primary" id="saveProfile">Salvar perfil</button>' +
    '</section>';
  }

  /* =========================================================================
     Estudos
     ========================================================================= */
  function studiesCardHTML(db) {
    const goal = db.settings.weeklyStudyGoal;
    const proj = E.Select.studyProjection();

    return '<section class="es-card es-accent es-card-pad">' +
      C.sectionHead('Estudos', { sub: 'Meta semanal de horas' }) +

      '<div class="es-field">' +
        '<label class="es-label" for="setGoal">Meta semanal (horas)</label>' +
        '<input class="es-input" type="number" id="setGoal" min="0" max="168" step="0.5" ' +
          'placeholder="Ex.: 10" value="' + (goal !== null ? U.esc(goal) : '') + '">' +
      '</div>' +

      '<div class="es-card p-4" style="background:var(--surface2);border:0;box-shadow:none">' +
        '<div class="flex items-center justify-between gap-3">' +
          '<div>' +
            '<p class="es-eyebrow">Situação atual</p>' +
            '<p class="text-[14px] font-medium mt-1">' +
              U.hrs(proj.hours) + (goal > 0 ? ' de ' + U.hrs(goal) : '') + '</p>' +
          '</div>' +
          '<span class="es-chip ' + (proj.pace === 'above' ? 'es-chip-olive' : proj.pace === 'on' ? 'es-chip-steel' : 'es-chip-warn') + '">' +
            (goal > 0
              ? (proj.pace === 'above' ? 'Acima do ritmo' : proj.pace === 'on' ? 'No ritmo' : 'Abaixo do ritmo')
              : 'Sem meta') +
          '</span>' +
        '</div>' +
      '</div>' +

      '<p class="text-[12.5px] text-muted mt-3">' +
        'O ESPADIM acompanha o resultado geral da semana, sem duplicar a plataforma de estudos externa.</p>' +

      '<button class="es-btn es-btn-primary mt-4" id="saveStudy">Salvar meta</button>' +
    '</section>';
  }

  /* =========================================================================
     Treinamento e corrida
     ========================================================================= */
  function trainingCardHTML(db) {
    const t = db.settings.trainingDays;

    return '<section class="es-card es-accent es-card-pad">' +
      C.sectionHead('Treinamento', { sub: 'Dias de musculação e corrida' }) +

      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
        ['A', 'B', 'C'].map(function (k) {
          return '<div class="es-field" style="margin:0">' +
            '<label class="es-label" for="day' + k + '">Treino ' + k + '</label>' +
            '<select class="es-select" id="day' + k + '">' +
              U.DIAS.map(function (d, i) {
                return '<option value="' + i + '"' + (t[k] === i ? ' selected' : '') + '>' + U.esc(d) + '</option>';
              }).join('') +
            '</select>' +
          '</div>';
        }).join('') +
      '</div>' +

      '<hr class="es-divider">' +

      '<label class="es-check mb-3">' +
        '<input type="checkbox" id="runEnabled"' + (db.settings.runEnabled ? ' checked' : '') + '>' +
        '<span>Semanada de corrida ativa</span>' +
      '</label>' +

      '<div class="es-field">' +
        '<label class="es-label" for="runDay">Dia da corrida</label>' +
        '<select class="es-select" id="runDay"' + (db.settings.runEnabled ? '' : ' disabled') + '>' +
          U.DIAS.map(function (d, i) {
            return '<option value="' + i + '"' + (db.settings.runDay === i ? ' selected' : '') + '>' +
              U.esc(d) + '</option>';
          }).join('') +
        '</select>' +
      '</div>' +

      '<p class="text-[12.5px] text-muted mb-4">' +
        'Treino A · peitoral, ombros e tríceps — Treino B · pernas e abdômen — Treino C · costas e bíceps. ' +
        'A composição dos exercícios é editada no módulo de Treinamento.</p>' +

      '<button class="es-btn es-btn-primary" id="saveTraining">Salvar treinamento</button>' +
    '</section>';
  }

  /* =========================================================================
     Visualização
     ========================================================================= */
  function viewCardHTML(db) {
    const v = db.settings;
    const views = [
      { id: 'week', label: 'Semana' },
      { id: 'month', label: 'Mês' },
      { id: 'year', label: 'Ano' },
      { id: 'day', label: 'Dia' }
    ];

    return '<section class="es-card es-accent es-card-pad">' +
      C.sectionHead('Preferências de visualização') +

      '<div class="es-field">' +
        '<span class="es-label">Visualização padrão do calendário</span>' +
        C.segmented(views, v.defaultCalendarView, 'set-view') +
      '</div>' +

      '<div class="es-field">' +
        '<label class="es-label" for="setWeekStart">Início da semana</label>' +
        '<select class="es-select" id="setWeekStart">' +
          '<option value="1"' + (v.weekStart === 1 ? ' selected' : '') + '>Segunda-feira</option>' +
          '<option value="0"' + (v.weekStart === 0 ? ' selected' : '') + '>Domingo</option>' +
        '</select>' +
      '</div>' +

      '<p class="text-[12.5px] text-muted mb-4">' +
        'O tema padrão é claro e permanece assim. O aplicativo não altera a identidade visual com a liga.</p>' +

      '<button class="es-btn es-btn-primary" id="saveView">Salvar preferências</button>' +
    '</section>';
  }

  /* =========================================================================
     Dados e armazenamento
     ========================================================================= */
  function dataCardHTML(usage) {
    const db = S.db;
    const counts = [
      ['Atividades', db.events.length],
      ['Registros de estudo', db.studyLogs.length],
      ['Simulados', db.mockTests.length],
      ['Treinos', db.workouts.length],
      ['Corridas', db.runs.length],
      ['Registros de sono', db.sleep.length],
      ['Histórico de ligas', db.leagues.history.length]
    ];

    return '<section class="es-card es-accent es-card-pad">' +
      C.sectionHead('Dados e armazenamento', {
        sub: 'Salvo localmente neste navegador · uso atual: ' + usage.label
      }) +

      '<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">' +
        counts.map(function (c) {
          return '<div class="es-card p-3.5" style="box-shadow:none">' +
            '<p class="es-eyebrow">' + U.esc(c[0]) + '</p>' +
            '<p class="es-metric-sm mt-1.5">' + c[1] + '</p>' +
          '</div>';
        }).join('') +
      '</div>' +

      '<div class="flex flex-wrap gap-2">' +
        '<button class="es-btn es-btn-primary" id="exportData">' + C.icon('download') + 'Exportar backup (JSON)</button>' +
        '<button class="es-btn" id="importData">' + C.icon('upload') + 'Importar backup</button>' +
        '<input type="file" id="importFile" accept="application/json,.json" hidden>' +
        '<button class="es-btn es-btn-danger" id="resetData">' + C.icon('trash') + 'Apagar todos os dados</button>' +
      '</div>' +

      '<p class="text-[12.5px] text-muted mt-4 leading-relaxed">' +
        'O backup contém perfil, ligas, calendário, estudos, simulados, treinos, corridas, sono e configurações. ' +
        'Importar substitui os dados atuais após confirmação.</p>' +
    '</section>';
  }

  /* =========================================================================
     Interações
     ========================================================================= */
  function bind(view) {
    const leagueBtn = view.querySelector('#openLeague');
    if (leagueBtn) leagueBtn.addEventListener('click', function () { E.Leagues.openUpdateModal(); });

    const segView = view.querySelector('[data-action="set-view"]');
    if (segView) {
      view.addEventListener('click', function (ev) {
        const btn = ev.target.closest('[data-action="set-view"]');
        if (!btn) return;
        S.db.settings.defaultCalendarView = btn.getAttribute('data-value');
        S.commit();
      });
    }

    save(view, '#saveProfile', function () {
      const name = view.querySelector('#setName').value.trim();
      const year = Number(view.querySelector('#setYear').value);
      if (!isFinite(year) || year < 2000 || year > 2100) {
        E.Toast.error('Ano de referência inválido.'); return false;
      }
      S.db.profile.name = name;
      S.db.settings.referenceYear = year;
      return 'Perfil atualizado.';
    });

    save(view, '#saveStudy', function () {
      const raw = view.querySelector('#setGoal').value.replace(',', '.').trim();
      if (raw === '') {
        S.db.settings.weeklyStudyGoal = null;
      } else {
        const v = Number(raw);
        if (!isFinite(v) || v < 0 || v > 168) { E.Toast.error('Informe um valor entre 0 e 168 horas.'); return false; }
        S.db.settings.weeklyStudyGoal = v;
      }
      return 'Meta semanal atualizada.';
    });

    save(view, '#saveTraining', function () {
      S.db.settings.trainingDays.A = Number(view.querySelector('#dayA').value);
      S.db.settings.trainingDays.B = Number(view.querySelector('#dayB').value);
      S.db.settings.trainingDays.C = Number(view.querySelector('#dayC').value);
      S.db.settings.runEnabled = view.querySelector('#runEnabled').checked;
      S.db.settings.runDay = Number(view.querySelector('#runDay').value);
      S.db.workoutPlan.A.day = S.db.settings.trainingDays.A;
      S.db.workoutPlan.B.day = S.db.settings.trainingDays.B;
      S.db.workoutPlan.C.day = S.db.settings.trainingDays.C;
      return 'Treinamento atualizado.';
    });

    save(view, '#saveView', function () {
      S.db.settings.weekStart = Number(view.querySelector('#setWeekStart').value);
      return 'Preferências atualizadas.';
    });

    /* Dados */
    const exportBtn = view.querySelector('#exportData');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        try {
          const json = E.Storage.exportJSON(S.db);
          U.download('espadim-backup-' + U.today() + '.json', json);
          E.Toast.success('Backup exportado.');
        } catch (err) {
          console.error(err);
          E.Toast.error('Não foi possível exportar o backup.');
        }
      });
    }

    const importBtn = view.querySelector('#importData');
    const importFile = view.querySelector('#importFile');
    if (importBtn && importFile) {
      importBtn.addEventListener('click', function () { importFile.click(); });

      importFile.addEventListener('change', function () {
        const file = importFile.files && importFile.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function () {
          let db;
          try {
            db = E.Storage.importJSON(String(reader.result));
          } catch (err) {
            E.Modal.close();
            E.Toast.error(err.message || 'Falha ao importar o arquivo.');
            importFile.value = '';
            return;
          }

          E.Modal.confirm({
            title: 'Importar backup',
            message: 'Os dados atuais serão substituídos pelos do arquivo "' + file.name + '". ' +
              'Esta ação não pode ser desfeita. Recomendamos exportar um backup antes.',
            confirmLabel: 'Importar e substituir'
          }).then(function (ok) {
            importFile.value = '';
            if (!ok) return;
            const saved = S.replace(db);
            E.Toast.success(saved ? 'Backup importado com sucesso.' : 'Backup importado, mas o salvamento falhou.');
          });
        };
        reader.onerror = function () {
          E.Toast.error('Não foi possível ler o arquivo.');
          importFile.value = '';
        };
        reader.readAsText(file);
      });
    }

    const resetBtn = view.querySelector('#resetData');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        E.Modal.open({
          title: 'Apagar todos os dados',
          subtitle: 'Esta ação é irreversível',
          body:
            '<p class="text-[13.5px] text-muted mb-4">' +
              'Todo o conteúdo armazenado no ESPADIM será removido deste navegador. ' +
              'Para continuar, digite <b>APAGAR</b> abaixo.</p>' +
            '<div class="es-field">' +
              '<label class="es-label" for="resetConfirm">Confirmação</label>' +
              '<input class="es-input" id="resetConfirm" placeholder="APAGAR" autocomplete="off">' +
            '</div>',
          footer:
            '<button class="es-btn" data-modal-close>Cancelar</button>' +
            '<button class="es-btn es-btn-danger" id="resetGo">Apagar definitivamente</button>',
          onMount: function (wrap) {
            wrap.querySelector('#resetGo').addEventListener('click', function () {
              const val = wrap.querySelector('#resetConfirm').value.trim().toUpperCase();
              if (val !== 'APAGAR') { E.Toast.error('Digite APAGAR para confirmar.'); return; }
              E.Storage.clear();
              S.init();
              S.commit();
              E.Modal.close();
              E.Toast.info('Todos os dados foram apagados.');
            });
          }
        });
      });
    }
  }

  function save(view, selector, fn) {
    const btn = view.querySelector(selector);
    if (!btn) return;
    btn.addEventListener('click', function () {
      const msg = fn();
      if (msg === false) return;
      S.commit();
      E.Toast.success(msg || 'Salvo.');
    });
  }

  E.Settings = Settings;
})(window);
