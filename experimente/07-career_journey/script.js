/* ==========================================================================
   Career Journey – Ruhiger, motivierender Bewerbungstracker
   Persistenz über localStorage, Fokus auf Einsatz, Chancen & Fortschritt
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     1. KONSTANTEN, STATUS-DEFINITIONEN & DATUMS-HELFER
     ======================================================================== */

  const STORAGE_KEYS = {
    applications: 'careerJourney.applications',
    activities: 'careerJourney.activities',
    weeklyTarget: 'careerJourney.weeklyTarget',
    firstUsedDate: 'careerJourney.firstUsedDate'
  };

  const STATUS_OPTIONS = [
    'Gespeichert',
    'Beworben',
    'Einladung',
    '1. Runde',
    '2. Runde',
    'Zugesagt',
    'Abgelehnt',
    'Zurückgezogen'
  ];

  const CLOSED_STATUSES = new Set(['Abgelehnt', 'Zurückgezogen']);
  const INTERVIEW_STATUSES = new Set(['Einladung', '1. Runde', '2. Runde']);
  const HIGHLIGHT_STATUSES = new Set(['Einladung', '1. Runde', '2. Runde', 'Zugesagt']);

  const DAY_MS = 86400000;

  const fmtTopbarDate = new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const fmtFullDate = new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  const fmtShortDate = new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'short'
  });
  const fmtShortDateYear = new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const fmtMonth = new Intl.DateTimeFormat('de-DE', { month: 'short' });
  const fmtWeekdayShort = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });

  const byId = (id) => document.getElementById(id);
  const pad = (value) => String(value).padStart(2, '0');

  /** Lokales Datum ohne Uhrzeit. */
  function startOfLocalDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  /** Wandelt Date in YYYY-MM-DD (lokal) um. */
  function toDateKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  /** Wandelt YYYY-MM-DD sicher in ein lokales Date-Objekt um. */
  function parseDateKey(key) {
    if (!key || typeof key !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key.trim());
    if (!match) return null;
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  const todayDate = startOfLocalDay(new Date());
  const todayKey = toDateKey(todayDate);
  const daysSinceMonday = (todayDate.getDay() + 6) % 7;
  const weekStartDate = addDays(todayDate, -daysSinceMonday);
  const weekEndDate = addDays(weekStartDate, 6);
  const weekStartKey = toDateKey(weekStartDate);
  const weekEndKey = toDateKey(weekEndDate);

  /* ========================================================================
     2. PERSISTENZ & ANWENDUNGSZUSTAND
     ======================================================================== */

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function isStorageAvailable() {
    try {
      const probe = '__careerJourneyProbe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  const storageAvailable = isStorageAvailable();

  function updateStorageStatus(customMessage = null) {
    const el = byId('storage-status-text');
    if (!el) return;
    if (!storageAvailable) {
      el.textContent = 'Hinweis: Browserspeicher blockiert – bitte Daten per JSON-Backup sichern.';
      return;
    }
    if (customMessage) {
      el.textContent = customMessage;
      return;
    }
    const count = state.applications.length;
    const countLabel = count === 1 ? '1 Bewerbung' : `${count} Bewerbungen`;
    el.textContent = `Lokal im Browser gespeichert · ${countLabel} (bleibt nach Neustart erhalten)`;
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      const nowTime = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(new Date());
      updateStorageStatus(`Lokal gespeichert · Zuletzt aktualisiert um ${nowTime} Uhr`);
    } catch {
      updateStorageStatus('Hinweis: Speichern fehlgeschlagen – bitte Backup exportieren.');
    }
  }

  function createId() {
    if (window.crypto && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function loadWeeklyTarget() {
    const raw = Number(localStorage.getItem(STORAGE_KEYS.weeklyTarget));
    return Number.isInteger(raw) && raw >= 1 && raw <= 50 ? raw : 5;
  }

  function loadFirstUsedDate() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.firstUsedDate);
      if (stored && parseDateKey(stored)) return stored;
      localStorage.setItem(STORAGE_KEYS.firstUsedDate, todayKey);
      return todayKey;
    } catch {
      return todayKey;
    }
  }

  const state = {
    applications: loadJson(STORAGE_KEYS.applications, []),
    manualActivities: loadJson(STORAGE_KEYS.activities, []),
    weeklyTarget: loadWeeklyTarget(),
    firstUsedDate: loadFirstUsedDate(),
    activityDisplay: 'heatmap', // 'heatmap' | 'curve'
    heatmapModeOverride: null, // null = automatisch nach Nutzungsdauer ('14d' | '4w' | '13w' | '27w')
    activeView: 'active', // 'active' | 'interviews' | 'closed' | 'all'
    searchTerm: '',
    statusFilter: 'all',
    lastAddedId: null
  };

  function persistApplications() {
    saveJson(STORAGE_KEYS.applications, state.applications);
  }

  function persistActivities() {
    saveJson(STORAGE_KEYS.activities, state.manualActivities);
  }

  function persistWeeklyTarget() {
    try {
      localStorage.setItem(STORAGE_KEYS.weeklyTarget, String(state.weeklyTarget));
      const nowTime = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(new Date());
      updateStorageStatus(`Lokal gespeichert · Zuletzt aktualisiert um ${nowTime} Uhr`);
    } catch {
      updateStorageStatus('Hinweis: Speichern fehlgeschlagen – bitte Backup exportieren.');
    }
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function safeExternalUrl(rawUrl) {
    if (!rawUrl) return null;
    try {
      const parsed = new URL(rawUrl.trim());
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
      return null;
    } catch {
      return null;
    }
  }

  /* ========================================================================
     3. BERECHNUNGEN FÜR KENNZAHLEN & AKTIVITÄTEN
     ======================================================================== */

  function isSentApplication(app) {
    return app.status !== 'Gespeichert';
  }

  function isActiveOpportunity(app) {
    return !CLOSED_STATUSES.has(app.status);
  }

  function isUpcomingInterview(app) {
    if (CLOSED_STATUSES.has(app.status)) return false;
    if (INTERVIEW_STATUSES.has(app.status)) return true;
    return Boolean(app.interviewDate && app.interviewDate >= todayKey);
  }

  function getWeeklySentCount() {
    return state.applications.filter(
      (app) => isSentApplication(app) && app.appliedDate >= weekStartKey && app.appliedDate <= weekEndKey
    ).length;
  }

  /**
   * Baut die Map (YYYY-MM-DD -> Liste von Beschreibungen) für die Heatmap
   * ausschließlich aus echten Bewerbungen, Gesprächen und manuell erfassten Aktivitäten.
   */
  function buildActivityMap() {
    const map = new Map();
    const record = (dateKey, label) => {
      if (!dateKey) return;
      const list = map.get(dateKey) ?? [];
      list.push(label);
      map.set(dateKey, list);
    };

    for (const app of state.applications) {
      if (app.status === 'Gespeichert') {
        record(app.appliedDate, `Stelle gemerkt: ${app.company}`);
      } else {
        record(app.appliedDate, `Beworben bei ${app.company} (${app.role})`);
      }
      if (app.interviewDate && app.interviewDate <= todayKey) {
        record(app.interviewDate, `Gespräch mit ${app.company}`);
      }
    }

    for (const act of state.manualActivities) {
      record(act.date, act.text);
    }

    return map;
  }

  /* ========================================================================
     4. RENDERING: KOPFZEILE, KENNZAHLEN, WOCHENZIEL, HEATMAP, LISTE
     ======================================================================== */

  function renderHeaderDates() {
    const timeEl = byId('today-date');
    timeEl.setAttribute('datetime', todayKey);
    timeEl.querySelector('span').textContent = fmtTopbarDate.format(todayDate).toUpperCase();

    byId('week-range').textContent = `${fmtShortDate.format(weekStartDate)} – ${fmtShortDate.format(weekEndDate)}`;
  }

  function renderMetrics() {
    const sentApps = state.applications.filter(isSentApplication);
    const weeklyCount = getWeeklySentCount();
    const activeApps = state.applications.filter(isActiveOpportunity);
    const interviewApps = state.applications.filter(isUpcomingInterview);

    // Ältestes Bewerbungsdatum für motivierenden Kontext
    let earliestNote = 'Bereit für den ersten Schritt';
    if (sentApps.length > 0) {
      const sortedDates = sentApps
        .map((a) => a.appliedDate)
        .filter(Boolean)
        .sort();
      const firstDate = parseDateKey(sortedDates[0]);
      if (firstDate) {
        earliestNote = `Seit ${fmtShortDateYear.format(firstDate)}`;
      }
    }

    // Nächster konkreter Gesprächstermin (falls eingetragen)
    const futureInterviewDates = interviewApps
      .map((a) => a.interviewDate)
      .filter((d) => d && d >= todayKey)
      .sort();

    let interviewNote = 'Aktuell keine Termine';
    if (futureInterviewDates.length > 0) {
      const nextDate = parseDateKey(futureInterviewDates[0]);
      interviewNote = nextDate ? `Nächstes am ${fmtShortDate.format(nextDate)}` : 'Termine geplant';
    } else if (interviewApps.length > 0) {
      interviewNote = 'In aktiver Gesprächsphase';
    }

    const savedOnlyCount = activeApps.filter((a) => a.status === 'Gespeichert').length;
    const activeNote =
      savedOnlyCount > 0
        ? `Davon ${savedOnlyCount} gemerkt`
        : activeApps.length > 0
          ? 'Laufende Prozesse'
          : 'Noch keine offenen Stellen';

    const metrics = [
      ['Gesamt gesendet', sentApps.length, earliestNote],
      ['Diese Woche', weeklyCount, 'Seit Montag'],
      ['Aktive Chancen', activeApps.length, activeNote],
      ['Anstehende Gespräche', interviewApps.length, interviewNote]
    ];

    byId('metrics').innerHTML = metrics
      .map(
        ([label, value, note]) =>
          `<div class="metric">
            <div class="metric-label">${escapeHtml(label)}</div>
            <div class="metric-value">${pad(value)}</div>
            <div class="metric-note">${escapeHtml(note)}</div>
          </div>`
      )
      .join('');
  }

  function renderGoal() {
    const weeklyCount = getWeeklySentCount();
    const target = state.weeklyTarget;
    const filled = Math.min(weeklyCount, target);

    let noteText = 'Starte entspannt in die Woche – jeder Schritt zählt.';
    if (weeklyCount >= target) {
      noteText = 'Wochenziel erreicht – starker Einsatz!';
    } else if (weeklyCount > 0) {
      noteText = `${weeklyCount} von ${target} für dein Wochenziel geschafft.`;
    }

    const segments = Math.min(target, 20);
    const filledSegments = target <= 20 ? filled : Math.round((filled / target) * segments);

    byId('goal-display').innerHTML = `
      <div class="goal-content">
        <div class="goal-value">
          <strong>${pad(weeklyCount)}</strong> / ${pad(target)}
          <small>BEWERBUNGEN</small>
        </div>
        <div
          class="goal-track"
          role="progressbar"
          aria-label="Wochenziel"
          aria-valuenow="${filled}"
          aria-valuemin="0"
          aria-valuemax="${target}"
        >
          ${'<i class="filled"></i>'.repeat(filledSegments)}${'<i></i>'.repeat(Math.max(0, segments - filledSegments))}
        </div>
        <p class="goal-note">${escapeHtml(noteText)}</p>
      </div>
    `;
  }

  /* ========================================================================
     5. TOOLTIP & DYNAMISCHE AKTIVITÄTS-ANSICHT (14T / 4W / 13W / 27W)
     ======================================================================== */

  const HEATMAP_STAGES = {
    '14d': {
      title: 'Heatmap',
      subtitle: 'Tagesübersicht der letzten 14 Tage',
      curveSubtitle: 'Kumulierte Momentum-Punkte · Letzte 14 Tage',
      footerPeriod: 'in den letzten 14 Tagen'
    },
    '4w': {
      title: 'Heatmap',
      subtitle: '4-Wochen-Ansicht · Kontinuität im ersten Monat',
      curveSubtitle: 'Kumulierte Momentum-Punkte · Letzte 4 Wochen',
      weeks: 4,
      footerPeriod: 'in den letzten 4 Wochen'
    },
    '13w': {
      title: 'Heatmap',
      subtitle: '13-Wochen-Ansicht · Dein Quartals-Überblick',
      curveSubtitle: 'Kumulierte Momentum-Punkte · Letzte 13 Wochen',
      weeks: 13,
      footerPeriod: 'in den letzten 13 Wochen'
    },
    '27w': {
      title: 'Heatmap',
      subtitle: '27-Wochen-Ansicht · Dein Halbjahres-Überblick',
      curveSubtitle: 'Kumulierte Momentum-Punkte · Letzte 27 Wochen',
      weeks: 27,
      footerPeriod: 'in den letzten 27 Wochen'
    }
  };

  /**
   * Ermittelt die Nutzungsdauer in Tagen anhand des frühesten Datums
   * (erster Besuch oder älteste erfasste Bewerbung / Aktivität).
   */
  function getUsageDays() {
    const candidateKeys = [state.firstUsedDate];
    for (const app of state.applications) {
      if (app.appliedDate && app.appliedDate <= todayKey) {
        candidateKeys.push(app.appliedDate);
      }
    }
    for (const act of state.manualActivities) {
      if (act.date && act.date <= todayKey) {
        candidateKeys.push(act.date);
      }
    }

    let earliest = todayDate;
    for (const key of candidateKeys) {
      const parsed = parseDateKey(key);
      if (parsed && parsed < earliest) {
        earliest = parsed;
      }
    }

    const diffDays = Math.round((todayDate - earliest) / DAY_MS) + 1;
    return Math.max(1, diffDays);
  }

  /** Automatische Darstellungsstufe abhängig von der Nutzungsdauer. */
  function getAutoHeatmapMode() {
    const days = getUsageDays();
    if (days <= 14) return '14d'; // Erste 14 Tage: Tagesübersicht
    if (days <= 28) return '4w';  // 2 bis 4 Wochen: 4-Wochen-Heatmap
    if (days <= 90) return '13w'; // 1 bis 3 Monate: 13-Wochen-Heatmap
    return '27w';                 // Ab 3 Monaten: 27-Wochen-Heatmap
  }

  function getActiveHeatmapMode() {
    return state.heatmapModeOverride || getAutoHeatmapMode();
  }

  const tooltip = document.createElement('div');
  tooltip.className = 'tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  document.body.append(tooltip);

  function showTooltip(content, x, y) {
    tooltip.textContent = content;
    tooltip.hidden = false;
    const { width, height } = tooltip.getBoundingClientRect();
    tooltip.style.left = `${Math.max(8, Math.min(x + 10, window.innerWidth - width - 8))}px`;
    tooltip.style.top = `${Math.max(8, y - height - 10)}px`;
  }

  function hideTooltip() {
    tooltip.hidden = true;
  }

  window.addEventListener('scroll', hideTooltip, { passive: true, capture: true });

  function buildDayTooltip(cellDate, entries) {
    const countWord = entries.length === 1 ? 'Aktivität' : 'Aktivitäten';
    const heading = `${fmtFullDate.format(cellDate)} · ${entries.length} ${countWord}`;
    return {
      content: entries.length > 0 ? [heading, ...entries.map((e) => `• ${e}`)].join('\n') : heading,
      ariaLabel: [heading, ...entries].join('. ')
    };
  }

  function attachHeatmapTooltip(el, content, cellKey) {
    const inspect = () => {
      const bounds = el.getBoundingClientRect();
      showTooltip(content, bounds.left + bounds.width / 2, bounds.top);
    };
    el.addEventListener('focus', inspect);
    el.addEventListener('blur', hideTooltip);
    el.addEventListener('pointerenter', inspect);
    el.addEventListener('pointerleave', hideTooltip);
    el.addEventListener('click', () => {
      hideTooltip();
      openDayActivitiesDialog(cellKey);
    });
  }

  /** Stufe 1 (erste 14 Tage): Kacheln als übersichtliche 14-Tage-Tagesübersicht. */
  function renderDailyOverview(container, activityMap) {
    container.className = 'heatmap-layout heatmap-layout--daily';
    container.style.removeProperty('--heat-weeks');

    let total = 0;
    const buttons = [];

    for (let offset = 13; offset >= 0; offset--) {
      const cellDate = addDays(todayDate, -offset);
      const cellKey = toDateKey(cellDate);
      const entries = activityMap.get(cellKey) ?? [];
      total += entries.length;

      const isToday = cellKey === todayKey;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `day-tile${isToday ? ' day-tile--today' : ''}`;
      tile.dataset.level = String(Math.min(entries.length, 4));
      tile.tabIndex = isToday ? 0 : -1;

      const { content, ariaLabel } = buildDayTooltip(cellDate, entries);
      tile.setAttribute('aria-label', ariaLabel);

      const weekday = fmtWeekdayShort.format(cellDate).replace('.', '');
      const dateStr = fmtShortDate.format(cellDate);
      tile.innerHTML = `
        <span class="day-tile__top">
          <span>${isToday ? 'Heute' : escapeHtml(weekday)}</span>
          ${isToday ? '<i class="day-tile__today-dot" aria-hidden="true"></i>' : ''}
        </span>
        <strong class="day-tile__count">${entries.length}</strong>
        <span class="day-tile__date">${escapeHtml(dateStr)}</span>
      `;

      attachHeatmapTooltip(tile, content, cellKey);
      container.append(tile);
      buttons.push(tile);
    }

    if (buttons.length > 0) {
      let tabStop = buttons[buttons.length - 1];
      container.onfocusin = (event) => {
        if (!event.target.matches('.day-tile')) return;
        tabStop.tabIndex = -1;
        tabStop = event.target;
        tabStop.tabIndex = 0;
      };
      container.onkeydown = (event) => {
        const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -7, ArrowDown: 7 }[event.key];
        if (delta === undefined) return;
        event.preventDefault();
        const index = buttons.indexOf(event.target) + delta;
        buttons[Math.max(0, Math.min(index, buttons.length - 1))].focus();
      };
    }

    return total;
  }

  /** Stufen 2–4 (4, 13 oder 27 Wochen): Klassische Wochen-Heatmap. */
  function renderWeeklyHeatmap(container, activityMap, mode, weeksCount) {
    container.className = `heatmap-layout heatmap-layout--grid heatmap-layout--${mode}`;
    container.style.setProperty('--heat-weeks', String(weeksCount));

    const startMonday = addDays(weekStartDate, -(weeksCount - 1) * 7);

    const months = document.createElement('div');
    months.className = 'heat-months';

    const weekdays = document.createElement('div');
    weekdays.className = 'heat-days';
    weekdays.innerHTML = '<span>Mo</span><span></span><span>Mi</span><span></span><span>Fr</span><span></span><span></span>';
    weekdays.setAttribute('aria-hidden', 'true');

    const cells = document.createElement('div');
    cells.className = 'heat-cells';

    let previousMonth = '';
    let total = 0;
    const buttons = [];

    for (let week = 0; week < weeksCount; week++) {
      const monday = addDays(startMonday, week * 7);

      if (weeksCount <= 4) {
        // Bei 4 Wochen jede Woche direkt mit Startdatum beschriften
        const span = document.createElement('span');
        span.textContent = fmtShortDate.format(monday);
        span.style.gridColumn = String(week + 1);
        span.style.gridRow = '1';
        months.append(span);
      } else {
        const midWeek = addDays(monday, 3);
        const labelDate = midWeek > todayDate ? todayDate : midWeek;
        const monthLabel = fmtMonth.format(labelDate).replace('.', '');

        if (monthLabel !== previousMonth) {
          previousMonth = monthLabel;
          const nextMidWeek = addDays(monday, 10);
          const nextMonthLabel = fmtMonth.format(nextMidWeek > todayDate ? todayDate : nextMidWeek).replace('.', '');
          const isCrampedFirstWeek = week === 0 && nextMonthLabel !== monthLabel;
          if (!isCrampedFirstWeek) {
            const span = document.createElement('span');
            span.textContent = monthLabel;
            span.style.gridColumn = `${week + 1} / span ${Math.min(2, weeksCount - week)}`;
            span.style.gridRow = '1';
            months.append(span);
          }
        }
      }

      for (let day = 0; day < 7; day++) {
        const cellDate = addDays(monday, day);
        const cellKey = toDateKey(cellDate);
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `heat-cell${cellKey === todayKey ? ' heat-cell--today' : ''}`;
        cell.disabled = cellDate > todayDate;
        cell.tabIndex = -1;
        cells.append(cell);

        if (cell.disabled) continue;

        const entries = activityMap.get(cellKey) ?? [];
        total += entries.length;
        cell.dataset.level = String(Math.min(entries.length, 4));

        const { content, ariaLabel } = buildDayTooltip(cellDate, entries);
        cell.setAttribute('aria-label', ariaLabel);
        attachHeatmapTooltip(cell, content, cellKey);
        buttons.push(cell);
      }
    }

    if (buttons.length > 0) {
      let tabStop = buttons[buttons.length - 1];
      tabStop.tabIndex = 0;
      container.onfocusin = (event) => {
        if (!event.target.matches('.heat-cell')) return;
        tabStop.tabIndex = -1;
        tabStop = event.target;
        tabStop.tabIndex = 0;
      };
      container.onkeydown = (event) => {
        const delta = { ArrowRight: 7, ArrowLeft: -7, ArrowUp: -1, ArrowDown: 1 }[event.key];
        if (delta === undefined) return;
        event.preventDefault();
        const index = buttons.indexOf(event.target) + delta;
        buttons[Math.max(0, Math.min(index, buttons.length - 1))].focus();
      };
    }

    container.append(months, weekdays, cells);
    return total;
  }

  const MOMENTUM_WEIGHTS = {
    saved: 5,
    application: 25,
    interview: 20,
    offer: 50,
    activity: 10
  };

  /**
   * Berechnet alle positiven Momentum-Ereignisse pro Tag (YYYY-MM-DD).
   * Absagen ziehen niemals Punkte ab – die Equity-Curve kennt nur Fortschritt.
   */
  function buildMomentumEventsByDay() {
    const map = new Map();
    const addEvent = (dateKey, points, label) => {
      if (!dateKey || dateKey > todayKey) return;
      const list = map.get(dateKey) ?? [];
      list.push({ points, label });
      map.set(dateKey, list);
    };

    const loggedInterviewForApp = new Set();
    const loggedOfferForApp = new Set();

    for (const act of state.manualActivities) {
      if (!act.date || act.date > todayKey) continue;
      if (act.applicationId) {
        const isOfferUpdate = typeof act.text === 'string' && act.text.endsWith(': Zugesagt');
        const pts = isOfferUpdate ? MOMENTUM_WEIGHTS.offer : MOMENTUM_WEIGHTS.interview;
        addEvent(act.date, pts, `${act.text} (+${pts} Pkt.)`);
        if (isOfferUpdate) {
          loggedOfferForApp.add(act.applicationId);
        } else {
          loggedInterviewForApp.add(act.applicationId);
        }
      } else {
        addEvent(act.date, MOMENTUM_WEIGHTS.activity, `${act.text} (+${MOMENTUM_WEIGHTS.activity} Pkt.)`);
      }
    }

    for (const app of state.applications) {
      if (app.appliedDate && app.appliedDate <= todayKey) {
        if (app.status === 'Gespeichert') {
          addEvent(app.appliedDate, MOMENTUM_WEIGHTS.saved, `Stelle gemerkt: ${app.company} (+${MOMENTUM_WEIGHTS.saved} Pkt.)`);
        } else {
          addEvent(
            app.appliedDate,
            MOMENTUM_WEIGHTS.application,
            `Beworben bei ${app.company} (+${MOMENTUM_WEIGHTS.application} Pkt.)`
          );
        }
      }

      if (app.interviewDate && app.interviewDate <= todayKey) {
        addEvent(
          app.interviewDate,
          MOMENTUM_WEIGHTS.interview,
          `Gespräch mit ${app.company} (+${MOMENTUM_WEIGHTS.interview} Pkt.)`
        );
        loggedInterviewForApp.add(app.id);
      }

      if (app.status === 'Zugesagt' && !loggedOfferForApp.has(app.id) && app.appliedDate && app.appliedDate <= todayKey) {
        addEvent(app.appliedDate, MOMENTUM_WEIGHTS.offer, `Zusage: ${app.company} (+${MOMENTUM_WEIGHTS.offer} Pkt.)`);
      } else if (
        INTERVIEW_STATUSES.has(app.status) &&
        !loggedInterviewForApp.has(app.id) &&
        app.appliedDate &&
        app.appliedDate <= todayKey
      ) {
        addEvent(
          app.appliedDate,
          MOMENTUM_WEIGHTS.interview,
          `Gespräch erreicht: ${app.company} (+${MOMENTUM_WEIGHTS.interview} Pkt.)`
        );
      }
    }

    return map;
  }

  function getWindowStartDate(mode) {
    if (mode === '14d') return addDays(todayDate, -13);
    const weeks = HEATMAP_STAGES[mode]?.weeks || 27;
    return addDays(weekStartDate, -(weeks - 1) * 7);
  }

  function pickNiceStep(rawStep) {
    const candidates = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
    for (const step of candidates) {
      if (step >= rawStep) return step;
    }
    return Math.ceil(rawStep / 500) * 500;
  }

  const equityChartEl = byId('equity-chart');
  let equityChartModel = null;
  let activeChartIndex = null;

  function renderEquityChart(mode, stageConfig) {
    const eventMap = buildMomentumEventsByDay();
    const startDate = getWindowStartDate(mode);
    const startKey = toDateKey(startDate);

    // Kumulierter Basisstand vor dem gewählten Zeitfenster
    let baseline = 0;
    for (const [dateKey, events] of eventMap.entries()) {
      if (dateKey < startKey) {
        for (const ev of events) baseline += ev.points;
      }
    }

    const points = [];
    let runningTotal = baseline;
    let periodGain = 0;

    for (let cursor = startDate; cursor <= todayDate; cursor = addDays(cursor, 1)) {
      const key = toDateKey(cursor);
      const events = eventMap.get(key) ?? [];
      const dayGain = events.reduce((sum, ev) => sum + ev.points, 0);
      runningTotal += dayGain;
      periodGain += dayGain;
      points.push({
        date: cursor,
        dateKey: key,
        total: runningTotal,
        gain: dayGain,
        events
      });
    }

    const totalScore = points.at(-1)?.total ?? 0;
    byId('activity-total').textContent = `Gesamt: ${totalScore.toLocaleString('de-DE')} Pkt. (+${periodGain.toLocaleString('de-DE')} Pkt. ${stageConfig.footerPeriod})`;

    const width = equityChartEl.clientWidth || 760;
    const height = equityChartEl.clientHeight || 176;
    const left = 42;
    const right = width - 16;
    const top = 14;
    const bottom = height - 24;

    const minTotal = points[0]?.total ?? 0;
    const maxTotal = Math.max(totalScore, minTotal);
    const rawSpread = Math.max(25, maxTotal - minTotal);
    const step = pickNiceStep(rawSpread / 3.2);
    const yMin = minTotal === 0 || maxTotal <= 120 ? 0 : Math.max(0, Math.floor(minTotal / step) * step);
    const yMax = Math.max(yMin + step * 2, Math.ceil((maxTotal + step * 0.25) / step) * step);

    const spanCount = Math.max(1, points.length - 1);
    const xPos = (index) => left + (index / spanCount) * (right - left);
    const yPos = (value) => bottom - ((value - yMin) / Math.max(1, yMax - yMin)) * (bottom - top);

    // Gitterlinien & Achsen-Beschriftungen
    const gridMarkup = [];
    for (let v = yMin; v <= yMax; v += step) {
      const py = yPos(v).toFixed(1);
      gridMarkup.push(
        `<path class="equity-grid" d="M ${left} ${py} H ${right}"/><text x="${left - 8}" y="${(Number(py) + 3.5).toFixed(1)}" text-anchor="end">${v}</text>`
      );
    }

    const xTickCount = width < 460 ? 3 : 5;
    for (let t = 0; t <= xTickCount; t++) {
      const idx = Math.round((t / xTickCount) * spanCount);
      const px = xPos(idx).toFixed(1);
      const anchor = t === 0 ? 'start' : t === xTickCount ? 'end' : 'middle';
      gridMarkup.push(
        `<path class="equity-grid" d="M ${px} ${top} V ${bottom}"/><text x="${px}" y="${height - 6}" text-anchor="${anchor}">${fmtShortDate.format(points[idx].date)}</text>`
      );
    }

    // Diagonale Aufwärtslinie & Flächenverlauf darunter
    const linePath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xPos(idx).toFixed(1)} ${yPos(p.total).toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${right.toFixed(1)} ${bottom.toFixed(1)} L ${left.toFixed(1)} ${bottom.toFixed(1)} Z`;

    // Dezente Punkte auf Tagen mit Zuwachs (bei 14T & 4W)
    const activeDots =
      points.length <= 35
        ? points
            .map((p, idx) =>
              p.gain > 0 && idx < points.length - 1
                ? `<circle class="equity-dot" cx="${xPos(idx).toFixed(1)}" cy="${yPos(p.total).toFixed(1)}" r="2.8"/>`
                : ''
            )
            .join('')
        : '';

    const endX = xPos(points.length - 1).toFixed(1);
    const endY = yPos(totalScore).toFixed(1);
    const emptyHint =
      totalScore === 0
        ? `<text class="equity-empty-hint" x="${((left + right) / 2).toFixed(1)}" y="${((top + bottom) / 2 - 4).toFixed(1)}" text-anchor="middle">Deine Kurve steigt mit jeder Bewerbung &amp; Aktivität</text>`
        : '';

    equityChartEl.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 ${width} ${height}">
        <defs>
          <linearGradient id="equityAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c4f75b" stop-opacity="0.2"/>
            <stop offset="100%" stop-color="#c4f75b" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        <g>${gridMarkup.join('')}</g>
        <path class="equity-area" fill="url(#equityAreaGrad)" d="${areaPath}"/>
        <path class="equity-line" d="${linePath}"/>
        ${activeDots}
        <circle class="equity-endpoint" cx="${endX}" cy="${endY}" r="4"/>
        ${emptyHint}
        <g visibility="hidden" data-inspector>
          <path class="equity-crosshair"/>
          <circle class="equity-endpoint" r="4.5"/>
        </g>
      </svg>
    `;

    equityChartModel = {
      points,
      xPos,
      yPos,
      left,
      right,
      top,
      bottom,
      inspector: equityChartEl.querySelector('[data-inspector]')
    };
    activeChartIndex = null;
    hideTooltip();
  }

  function inspectEquityPoint(index) {
    if (!equityChartModel) return;
    const { points, xPos, yPos, left, right, top, bottom, inspector } = equityChartModel;
    activeChartIndex = Math.max(0, Math.min(index, points.length - 1));
    const point = points[activeChartIndex];
    const px = xPos(activeChartIndex);
    const py = yPos(point.total);

    inspector.setAttribute('visibility', 'visible');
    inspector.firstElementChild.setAttribute(
      'd',
      `M ${px.toFixed(1)} ${top} V ${bottom} M ${left} ${py.toFixed(1)} H ${right}`
    );
    inspector.lastElementChild.setAttribute('cx', px.toFixed(1));
    inspector.lastElementChild.setAttribute('cy', py.toFixed(1));

    const header = fmtFullDate.format(point.date);
    const scoreLine =
      point.gain > 0
        ? `Stand: ${point.total} Pkt. (+${point.gain} Pkt.)`
        : `Stand: ${point.total} Pkt. (Ruhetag)`;
    const lines = [header, scoreLine, ...point.events.map((ev) => `• ${ev.label}`)];

    const bounds = equityChartEl.getBoundingClientRect();
    showTooltip(lines.join('\n'), bounds.left + px, bounds.top + py);
  }

  function clearEquityInspection() {
    equityChartModel?.inspector?.setAttribute('visibility', 'hidden');
    activeChartIndex = null;
    hideTooltip();
  }

  equityChartEl.addEventListener('pointermove', (event) => {
    if (!equityChartModel) return;
    const { left, right, points } = equityChartModel;
    const offset = event.clientX - equityChartEl.getBoundingClientRect().left;
    const ratio = (offset - left) / Math.max(1, right - left);
    inspectEquityPoint(Math.round(ratio * (points.length - 1)));
  });

  equityChartEl.addEventListener('pointerleave', clearEquityInspection);

  equityChartEl.addEventListener('focus', () => {
    if (equityChartModel) inspectEquityPoint(equityChartModel.points.length - 1);
  });

  equityChartEl.addEventListener('blur', clearEquityInspection);

  equityChartEl.addEventListener('keydown', (event) => {
    if (!equityChartModel) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const base = activeChartIndex ?? equityChartModel.points.length - 1;
      inspectEquityPoint(base + (event.key === 'ArrowLeft' ? -1 : 1));
    } else if (event.key === 'Escape') {
      clearEquityInspection();
    } else if ((event.key === 'Enter' || event.key === ' ') && activeChartIndex !== null) {
      event.preventDefault();
      const point = equityChartModel.points[activeChartIndex];
      clearEquityInspection();
      openDayActivitiesDialog(point.dateKey);
    }
  });

  equityChartEl.addEventListener('click', () => {
    if (!equityChartModel || activeChartIndex === null) return;
    const point = equityChartModel.points[activeChartIndex];
    clearEquityInspection();
    openDayActivitiesDialog(point.dateKey);
  });

  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      if (state.activityDisplay === 'curve') {
        const mode = getActiveHeatmapMode();
        renderEquityChart(mode, HEATMAP_STAGES[mode]);
      }
    }).observe(equityChartEl);
  }

  function renderHeatmap() {
    const heatmap = byId('heatmap');
    const heatmapView = byId('heatmap-view');
    const equityView = byId('equity-view');
    const heatmapLegend = byId('heatmap-legend');
    const curveLegend = byId('curve-legend');

    const mode = getActiveHeatmapMode();
    const stageConfig = HEATMAP_STAGES[mode];
    const isCurve = state.activityDisplay === 'curve';

    // Umschalter-Zustände synchronisieren
    for (const btn of byId('activity-view-toggle').querySelectorAll('button[data-display]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.display === state.activityDisplay));
    }
    for (const btn of byId('heatmap-ranges').querySelectorAll('button[data-span]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.span === mode));
    }

    heatmapView.hidden = isCurve;
    equityView.hidden = !isCurve;
    heatmapLegend.hidden = isCurve;
    curveLegend.hidden = !isCurve;

    if (isCurve) {
      byId('activity-title').textContent = 'Equity-Curve';
      byId('activity-subtitle').textContent = stageConfig.curveSubtitle;
      renderEquityChart(mode, stageConfig);
      return;
    }

    heatmap.innerHTML = '';
    heatmap.onfocusin = null;
    heatmap.onkeydown = null;
    hideTooltip();

    const activityMap = buildActivityMap();

    byId('activity-title').textContent = stageConfig.title;
    byId('activity-subtitle').textContent = stageConfig.subtitle;

    const total =
      mode === '14d'
        ? renderDailyOverview(heatmap, activityMap)
        : renderWeeklyHeatmap(heatmap, activityMap, mode, stageConfig.weeks);

    byId('activity-total').textContent =
      total === 1
        ? `1 Aktivität ${stageConfig.footerPeriod}`
        : `${total} Aktivitäten ${stageConfig.footerPeriod}`;
  }

  /* ========================================================================
     5b. BEWERBUNGSWALD – PROZEDURALE TANNEN-HORIZONTLINIE IM SEITENKOPF
     ======================================================================== */

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createTreeRng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Gibt eine sanfte Hügellinie (y-Koordinate) für Ebene 0 (hinten), 1 (mitte) oder 2 (vorne) zurück. */
  function getHillY(layer, x, width) {
    const u = x / width;
    if (layer === 0) {
      return 154 - Math.sin(u * Math.PI * 1.45 + 0.35) * 8 - Math.cos(u * Math.PI * 3.1) * 3;
    }
    if (layer === 1) {
      return 165 - Math.sin(u * Math.PI * 1.8 + 1.4) * 6.5 - Math.cos(u * Math.PI * 2.4 + 0.6) * 2.8;
    }
    return 175 - Math.sin(u * Math.PI * 1.3 + 2.5) * 5 - Math.cos(u * Math.PI * 2.9) * 2;
  }

  function buildHillPath(layer, width, height) {
    const steps = 48;
    const parts = [];
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * width;
      const y = getHillY(layer, x, width);
      parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `${parts.join(' ')} L ${width} ${height} L 0 ${height} Z`;
  }

  function getForestStageLabel(count) {
    if (count === 0) return '0 BÄUME · LICHTUNG';
    if (count === 1) return '1 BAUM · ERSTER SETZLING';
    if (count <= 3) return `${count} BÄUME · ERSTE SETZLINGE`;
    if (count <= 9) return `${count} BÄUME · JUNGWALD`;
    if (count <= 24) return `${count} BÄUME · KLEINER WALD`;
    if (count <= 49) return `${count} BÄUME · DICHTER WALD`;
    return `${count} BÄUME · TIEFER FORST`;
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    return node;
  }

  /**
   * Zeichnet den prozeduralen, organischen Tannenwald im Seitenkopf.
   * Jede Bewerbung pflanzt dauerhaft eine Tanne mit festem Platz;
   * Gespräche & Zusagen erhalten ein dezentes Neon-Lime-Highlight.
   */
  function renderForest() {
    const stage = byId('forest-stage');
    const counter = byId('forest-counter');
    if (!stage || !counter) return;

    const width = 1220;
    const height = 188;

    // Chronologisch älteste zuerst, damit der Index jedes Baums stabil bleibt
    const chronological = [...state.applications].sort((a, b) =>
      (a.createdAt || a.appliedDate || '').localeCompare(b.createdAt || b.appliedDate || '')
    );

    counter.textContent = getForestStageLabel(chronological.length);

    const svg = svgEl('svg', {
      class: 'forest-svg',
      viewBox: `0 0 ${width} ${height}`,
      preserveAspectRatio: 'xMidYMax slice',
      role: 'img',
      'aria-label': `Bewerbungswald mit ${chronological.length} Bäumen`
    });

    // Zarte Nachthimmel-Punkte (ruhige Atmosphäre auch bei leerer Lichtung)
    const skyGroup = svgEl('g', { 'aria-hidden': 'true' });
    const starCoords = [
      [140, 26, 1.1], [312, 42, 0.9], [495, 22, 1.2], [678, 36, 1.0],
      [812, 24, 1.1], [944, 48, 0.9], [1085, 30, 1.1], [584, 58, 0.8]
    ];
    for (const [sx, sy, sr] of starCoords) {
      skyGroup.append(svgEl('circle', { cx: sx, cy: sy, r: sr, fill: 'rgba(238, 239, 233, 0.14)' }));
    }
    svg.append(skyGroup);

    // 3 Tiefenebenen für Hügel + Bäume
    const layerGroups = [
      svgEl('g', { class: 'forest-layer-back' }),
      svgEl('g', { class: 'forest-layer-mid' }),
      svgEl('g', { class: 'forest-layer-front' })
    ];

    // Hügelsilhouetten je Ebene
    layerGroups[0].append(svgEl('path', { d: buildHillPath(0, width, height), fill: '#121610' }));
    layerGroups[1].append(svgEl('path', { d: buildHillPath(1, width, height), fill: '#161b12' }));
    layerGroups[2].append(svgEl('path', { d: buildHillPath(2, width, height), fill: '#0e110c' }));

    // Feine Horizont-Kontur auf dem vordersten Hügel
    const ridgeSteps = [];
    for (let i = 0; i <= 48; i++) {
      const rx = (i / 48) * width;
      const ry = getHillY(2, rx, width);
      ridgeSteps.push(`${i === 0 ? 'M' : 'L'} ${rx.toFixed(1)} ${ry.toFixed(1)}`);
    }
    layerGroups[2].append(
      svgEl('path', { d: ridgeSteps.join(' '), fill: 'none', stroke: '#232b1c', 'stroke-width': '1' })
    );

    // Farbpaletten pro Tiefenebene (exakte Career-Journey-Oliv/Moos-Töne)
    const palettes = [
      { left: '#233018', right: '#2c3d1e', trunk: '#181d14' }, // hinten
      { left: '#344920', right: '#445f29', trunk: '#1c2116' }, // mitte
      { left: '#4a6829', right: '#608633', trunk: '#21261a' }  // vorne
    ];

    // Bäume deterministisch erzeugen und innerhalb ihrer Ebene nach Y sortieren
    const treesByLayer = [[], [], []];

    chronological.forEach((app, index) => {
      const seed = hashString(`${app.id}|${app.company}`);
      const rng = createTreeRng(seed);

      // Goldener Schnitt + organischer Versatz sorgt für natürliche Grüppchen & gleichmäßige Füllung
      const goldenPos = (index * 0.61803398875 + 0.56) % 1;
      const jitter = (rng() - 0.5) * 0.085;
      const clampedU = Math.max(0.03, Math.min(0.97, goldenPos + jitter));
      const x = clampedU * width;

      const layerRoll = rng();
      const layer = layerRoll < 0.34 ? 0 : layerRoll < 0.68 ? 1 : 2;
      const baseY = getHillY(layer, x, width) + 2 + rng() * 5;

      const isSapling = app.status === 'Gespeichert';
      const isHighlight = HIGHLIGHT_STATUSES.has(app.status);
      const baseHeights = [28, 37, 46];
      const treeHeight = (baseHeights[layer] + rng() * 13) * (isSapling ? 0.68 : 1);
      const crownWidth = treeHeight * (0.44 + rng() * 0.14);
      const leanDeg = (rng() - 0.5) * 4.8;

      treesByLayer[layer].push({
        app,
        x,
        baseY,
        layer,
        treeHeight,
        crownWidth,
        leanDeg,
        isSapling,
        isHighlight
      });
    });

    treesByLayer.forEach((trees, layer) => {
      trees.sort((a, b) => a.baseY - b.baseY);
      const palette = palettes[layer];

      for (const t of trees) {
        const isNew = state.lastAddedId && t.app.id === state.lastAddedId;
        const treeG = svgEl('g', {
          class: `forest-tree${t.isHighlight ? ' forest-tree--highlight' : ''}${isNew ? ' forest-tree--new' : ''}`,
          transform: `translate(${t.x.toFixed(1)}, ${t.baseY.toFixed(1)})`,
          tabindex: '0',
          role: 'button',
          'aria-label': `${t.app.company}, ${t.app.role}, Status ${t.app.status}`
        });

        const bodyG = svgEl('g', {
          class: 'tree-body',
          transform: `rotate(${t.leanDeg.toFixed(2)})`
        });

        // Unsichtbare komfortable Hover-Fläche
        bodyG.append(
          svgEl('rect', {
            x: (-t.crownWidth * 0.65).toFixed(1),
            y: (-t.treeHeight - 6).toFixed(1),
            width: (t.crownWidth * 1.3).toFixed(1),
            height: (t.treeHeight + 8).toFixed(1),
            fill: 'transparent'
          })
        );

        // Schlanker Stamm
        const trunkW = Math.max(1.8, t.crownWidth * 0.13);
        const trunkH = t.treeHeight * 0.22;
        bodyG.append(
          svgEl('rect', {
            x: (-trunkW / 2).toFixed(1),
            y: (-trunkH).toFixed(1),
            width: trunkW.toFixed(1),
            height: (trunkH + 2).toFixed(1),
            fill: palette.trunk
          })
        );

        // Geschichtete Tannen-Etagen (2 Etagen für Setzling, 3 für ausgewachsene Tanne)
        const tiers = t.isSapling
          ? [
              { bottom: trunkH * 0.85, top: t.treeHeight * 0.64, halfW: t.crownWidth * 0.5 },
              { bottom: t.treeHeight * 0.44, top: t.treeHeight, halfW: t.crownWidth * 0.34 }
            ]
          : [
              { bottom: trunkH * 0.8, top: t.treeHeight * 0.5, halfW: t.crownWidth * 0.54 },
              { bottom: t.treeHeight * 0.34, top: t.treeHeight * 0.78, halfW: t.crownWidth * 0.43 },
              { bottom: t.treeHeight * 0.62, top: t.treeHeight, halfW: t.crownWidth * 0.29 }
            ];

        tiers.forEach((tier) => {
          // Linke Schattenseite der Tannen-Etage
          bodyG.append(
            svgEl('polygon', {
              points: `0,${(-tier.top).toFixed(1)} ${(-tier.halfW).toFixed(1)},${(-tier.bottom).toFixed(1)} 0,${(-tier.bottom).toFixed(1)}`,
              fill: palette.left
            })
          );
          // Rechte Lichtseite der Tannen-Etage
          bodyG.append(
            svgEl('polygon', {
              points: `0,${(-tier.top).toFixed(1)} 0,${(-tier.bottom).toFixed(1)} ${tier.halfW.toFixed(1)},${(-tier.bottom).toFixed(1)}`,
              fill: palette.right
            })
          );
        });

        // Dezenter leuchtender Neon-Lime-Lichtpunkt oben auf der Baumspitze (Gespräche & Zusagen)
        if (t.isHighlight) {
          const tipY = (-t.treeHeight - 2.2).toFixed(1);
          bodyG.append(
            svgEl('circle', {
              cx: '0',
              cy: tipY,
              r: layer === 2 ? '5' : '4.2',
              fill: 'rgba(196, 247, 91, 0.2)'
            })
          );
          bodyG.append(
            svgEl('circle', {
              cx: '0',
              cy: tipY,
              r: layer === 2 ? '2.2' : '1.8',
              fill: '#c4f75b'
            })
          );
        }

        treeG.append(bodyG);

        // Hover- & Fokus-Tooltip + Klick zum Bearbeiten
        const appliedObj = parseDateKey(t.app.appliedDate);
        const dateText = appliedObj ? fmtShortDateYear.format(appliedObj) : '';
        const lines = [`${t.app.company} · ${t.app.role}`, `${t.app.status}${dateText ? ` · ${dateText}` : ''}`];
        if (t.app.interviewDate) {
          const intObj = parseDateKey(t.app.interviewDate);
          if (intObj) lines.push(`Gespräch: ${fmtShortDate.format(intObj)}`);
        }
        const tooltipText = lines.join('\n');

        const inspectTree = () => {
          const rect = treeG.getBoundingClientRect();
          showTooltip(tooltipText, rect.left + rect.width / 2, rect.top);
        };

        treeG.addEventListener('pointerenter', inspectTree);
        treeG.addEventListener('pointerleave', hideTooltip);
        treeG.addEventListener('focus', inspectTree);
        treeG.addEventListener('blur', hideTooltip);
        treeG.addEventListener('click', () => {
          hideTooltip();
          openApplicationDialog(t.app);
        });
        treeG.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            hideTooltip();
            openApplicationDialog(t.app);
          }
        });

        layerGroups[layer].append(treeG);
      }
    });

    svg.append(layerGroups[0], layerGroups[1], layerGroups[2]);
    stage.innerHTML = '';
    stage.append(svg);
    state.lastAddedId = null;
  }

  /* ========================================================================
     6. BEWERBUNGSLISTE, FILTER & INLINE-AKTIONEN
     ======================================================================== */

  function getStatusTone(status) {
    if (HIGHLIGHT_STATUSES.has(status)) return 'highlight';
    if (CLOSED_STATUSES.has(status)) return 'closed';
    return 'neutral';
  }

  function getFilteredApplications() {
    const query = state.searchTerm.trim().toLowerCase();

    return [...state.applications]
      .sort((a, b) => {
        // Neueste Bewerbungsdaten zuerst, danach letzte Aktualisierung
        if (a.appliedDate !== b.appliedDate) {
          return (b.appliedDate || '').localeCompare(a.appliedDate || '');
        }
        return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      })
      .filter((app) => {
        // Ansichts-Tab
        if (state.activeView === 'active' && CLOSED_STATUSES.has(app.status)) return false;
        if (state.activeView === 'interviews' && !isUpcomingInterview(app)) return false;
        if (state.activeView === 'closed' && !CLOSED_STATUSES.has(app.status) && app.status !== 'Zugesagt') {
          return false;
        }

        // Konkreter Status-Filter
        if (state.statusFilter !== 'all' && app.status !== state.statusFilter) return false;

        // Volltextsuche
        if (query) {
          const haystack = [app.company, app.role, app.source, app.status, app.notes]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }

        return true;
      });
  }

  function renderApplications() {
    const listEl = byId('applications-list');
    const emptyEl = byId('empty-state');
    const emptyTitle = byId('empty-title');
    const emptyText = byId('empty-text');
    const emptyActionBtn = byId('empty-action-btn');

    const filtered = getFilteredApplications();
    const activeTotal = state.applications.filter(isActiveOpportunity).length;

    byId('applications-count').textContent = `${filtered.length} ANGEZEIGT · ${activeTotal} AKTIV`;

    listEl.innerHTML = '';

    if (filtered.length === 0) {
      emptyEl.hidden = false;
      listEl.hidden = true;

      if (state.applications.length === 0) {
        emptyTitle.textContent = 'Noch keine Bewerbungen erfasst.';
        emptyText.textContent =
          'Trage deine erste Bewerbung oder eine interessante Stelle ein – jeder Schritt füllt deine Übersicht und Heatmap.';
        emptyActionBtn.dataset.mode = 'create';
        emptyActionBtn.innerHTML = '<svg aria-hidden="true"><use href="#i-plus"/></svg> Erste Bewerbung erfassen';
      } else {
        emptyTitle.textContent = 'Keine Einträge in dieser Ansicht.';
        emptyText.textContent =
          state.activeView === 'active' && !state.searchTerm && state.statusFilter === 'all'
            ? 'Aktuell sind keine offenen Prozesse vorhanden – lege eine neue Bewerbung an oder wechsle zu „Alle“.'
            : 'Passe deine Suche oder den Filter an, um wieder Einträge zu sehen.';
        emptyActionBtn.dataset.mode = 'reset-filter';
        emptyActionBtn.textContent = 'Alle anzeigen';
      }
      return;
    }

    emptyEl.hidden = true;
    listEl.hidden = false;

    const fragment = document.createDocumentFragment();
    for (const app of filtered) {
      fragment.append(createApplicationRow(app));
    }
    listEl.append(fragment);
  }

  function createApplicationRow(app) {
    const li = document.createElement('li');
    const isClosed = CLOSED_STATUSES.has(app.status);
    li.className = `application-row${isClosed ? ' application-row--closed' : ''}`;

    const mainDiv = document.createElement('div');
    mainDiv.className = 'app-main';

    const titleLine = document.createElement('div');
    titleLine.className = 'app-title-line';
    titleLine.innerHTML = `<span class="app-company">${escapeHtml(app.company)}</span><span class="app-role">${escapeHtml(app.role)}</span>`;
    mainDiv.append(titleLine);

    const metaDiv = document.createElement('div');
    metaDiv.className = 'app-meta';

    const parsedApplied = parseDateKey(app.appliedDate);
    if (parsedApplied) {
      const dateSpan = document.createElement('span');
      dateSpan.textContent = fmtShortDateYear.format(parsedApplied);
      metaDiv.append(dateSpan);
    }

    if (app.source) {
      const sourceSpan = document.createElement('span');
      sourceSpan.textContent = app.source;
      metaDiv.append(sourceSpan);
    }

    if (app.interviewDate) {
      const parsedInterview = parseDateKey(app.interviewDate);
      if (parsedInterview) {
        const intSpan = document.createElement('span');
        intSpan.className = 'app-meta-interview';
        intSpan.textContent = `Gespräch: ${fmtShortDate.format(parsedInterview)}`;
        metaDiv.append(intSpan);
      }
    }

    const safeLink = safeExternalUrl(app.jobLink);
    if (safeLink) {
      const link = document.createElement('a');
      link.className = 'app-link';
      link.href = safeLink;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.innerHTML = 'Stellenanzeige <svg aria-hidden="true"><use href="#i-external"/></svg>';
      metaDiv.append(link);
    }

    mainDiv.append(metaDiv);

    if (app.notes) {
      const notesP = document.createElement('p');
      notesP.className = 'app-notes';
      notesP.textContent = app.notes;
      mainDiv.append(notesP);
    }

    // Rechte Aktionsspalte: Inline-Status + Bearbeiten + Löschen
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'app-actions';

    const statusSelect = document.createElement('select');
    statusSelect.className = 'status-select';
    statusSelect.dataset.tone = getStatusTone(app.status);
    statusSelect.setAttribute('aria-label', `Status für ${app.company} ändern`);

    for (const optionValue of STATUS_OPTIONS) {
      const opt = document.createElement('option');
      opt.value = optionValue;
      opt.textContent = optionValue;
      opt.selected = optionValue === app.status;
      statusSelect.append(opt);
    }

    statusSelect.addEventListener('change', () => {
      updateApplicationStatus(app.id, statusSelect.value);
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-button';
    editBtn.setAttribute('aria-label', `${app.company} bearbeiten`);
    editBtn.title = 'Bearbeiten';
    editBtn.innerHTML = '<svg aria-hidden="true"><use href="#i-edit"/></svg>';
    editBtn.addEventListener('click', () => openApplicationDialog(app));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'icon-button';
    deleteBtn.setAttribute('aria-label', `${app.company} löschen`);
    deleteBtn.title = 'Löschen';
    deleteBtn.innerHTML = '<svg aria-hidden="true"><use href="#i-trash"/></svg>';
    deleteBtn.addEventListener('click', () => deleteApplication(app.id));

    actionsDiv.append(statusSelect, editBtn, deleteBtn);
    li.append(mainDiv, actionsDiv);

    return li;
  }

  function updateApplicationStatus(id, newStatus) {
    const existing = state.applications.find((item) => item.id === id);
    if (!existing || existing.status === newStatus) return;

    const wasSaved = existing.status === 'Gespeichert';
    state.applications = state.applications.map((item) =>
      item.id === id
        ? {
            ...item,
            status: newStatus,
            appliedDate: wasSaved && newStatus === 'Beworben' ? todayKey : item.appliedDate,
            updatedAt: new Date().toISOString()
          }
        : item
    );
    persistApplications();

    // Fortschritt im Status automatisch mit Verknüpfung zur Bewerbung festhalten
    if (HIGHLIGHT_STATUSES.has(newStatus)) {
      state.manualActivities.push({
        id: createId(),
        date: todayKey,
        applicationId: existing.id,
        text: `Status aktualisiert (${existing.company}): ${newStatus}`
      });
      persistActivities();
    }

    renderAll();
  }

  async function deleteApplication(id) {
    const targetApp = state.applications.find((item) => item.id === id);
    if (!targetApp) return;

    const confirmed = await openConfirmDialog({
      title: 'Bewerbung löschen?',
      message: `Möchtest du die Bewerbung bei „${targetApp.company}“ (${targetApp.role}) wirklich entfernen?`,
      note: 'Der Eintrag und zugehörige Status-Aktivitäten werden dauerhaft aus deinem lokalen Speicher entfernt.',
      confirmLabel: 'Löschen',
      tone: 'danger'
    });
    if (!confirmed) return;

    state.applications = state.applications.filter((item) => item.id !== id);
    persistApplications();

    // Verknüpfte Status-Aktivitäten (sowie ältere unverknüpfte gleichen Firmennamens) sauber mitentfernen
    const legacyPrefix = `Status aktualisiert (${targetApp.company}): `;
    const prevActCount = state.manualActivities.length;
    state.manualActivities = state.manualActivities.filter(
      (act) => act.applicationId !== id && !(!act.applicationId && typeof act.text === 'string' && act.text.startsWith(legacyPrefix))
    );
    if (state.manualActivities.length !== prevActCount) {
      persistActivities();
    }

    renderAll();
  }

  /* ========================================================================
     7. DIALOGE: BEWERBUNG, WOCHENZIEL & MANUELLE AKTIVITÄT
     ======================================================================== */

  const appDialog = byId('application-dialog');
  const appForm = byId('application-form');

  function openApplicationDialog(existingApp = null) {
    appForm.reset();

    if (existingApp) {
      byId('app-dialog-title').textContent = 'Bewerbung bearbeiten';
      byId('save-app-button').textContent = 'Änderungen speichern';
      byId('app-id').value = existingApp.id;
      byId('app-company').value = existingApp.company || '';
      byId('app-role').value = existingApp.role || '';
      byId('app-status').value = existingApp.status || 'Beworben';
      byId('app-date').value = existingApp.appliedDate || todayKey;
      byId('app-source').value = existingApp.source || '';
      byId('app-interview-date').value = existingApp.interviewDate || '';
      byId('app-link').value = existingApp.jobLink || '';
      byId('app-notes').value = existingApp.notes || '';
    } else {
      byId('app-dialog-title').textContent = 'Neue Bewerbung';
      byId('save-app-button').textContent = 'Bewerbung speichern';
      byId('app-id').value = '';
      byId('app-status').value = 'Beworben';
      byId('app-date').value = todayKey;
    }

    appDialog.showModal();
    byId('app-company').focus();
  }

  appForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const id = byId('app-id').value.trim();
    const company = byId('app-company').value.trim();
    const role = byId('app-role').value.trim();
    const status = byId('app-status').value;
    const appliedDate = byId('app-date').value || todayKey;
    const source = byId('app-source').value.trim();
    const interviewDate = byId('app-interview-date').value || '';
    const jobLink = byId('app-link').value.trim();
    const notes = byId('app-notes').value.trim();

    if (!company || !role) return;

    const nowIso = new Date().toISOString();

    if (id) {
      state.applications = state.applications.map((item) =>
        item.id === id
          ? { ...item, company, role, status, appliedDate, source, interviewDate, jobLink, notes, updatedAt: nowIso }
          : item
      );
    } else {
      const newId = createId();
      state.lastAddedId = newId;
      state.applications.unshift({
        id: newId,
        company,
        role,
        status,
        appliedDate,
        source,
        interviewDate,
        jobLink,
        notes,
        createdAt: nowIso,
        updatedAt: nowIso
      });
    }

    persistApplications();
    appDialog.close();
    renderAll();
  });

  byId('open-new-application').addEventListener('click', () => openApplicationDialog());
  byId('close-app-dialog').addEventListener('click', () => appDialog.close());
  byId('cancel-app-dialog').addEventListener('click', () => appDialog.close());

  // Wochenziel-Dialog
  const goalDialog = byId('goal-dialog');
  const targetField = byId('weekly-target');

  byId('edit-goal').addEventListener('click', () => {
    goalDialog.returnValue = '';
    targetField.value = String(state.weeklyTarget);
    goalDialog.showModal();
    targetField.select();
  });

  goalDialog.addEventListener('close', () => {
    if (goalDialog.returnValue === 'save') {
      const nextTarget = Math.max(1, Math.min(50, Math.round(targetField.valueAsNumber || 5)));
      state.weeklyTarget = nextTarget;
      persistWeeklyTarget();
      renderGoal();
    }
  });

  // Aktivitäts-Dialog für tägliche Schritte ohne Bewerbung
  const activityDialog = byId('activity-dialog');
  const activityForm = byId('activity-form');
  const activityTextInput = byId('activity-text');
  const activityDateInput = byId('activity-date');

  function openNewActivityDialog(defaultDateKey = todayKey) {
    activityForm.reset();
    activityDateInput.value = defaultDateKey || todayKey;
    activityDialog.showModal();
    activityTextInput.focus();
  }

  byId('open-activity-dialog').addEventListener('click', () => openNewActivityDialog(todayKey));

  byId('cancel-activity-dialog').addEventListener('click', () => activityDialog.close());

  byId('activity-presets').addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-preset]');
    if (!btn) return;
    activityTextInput.value = btn.dataset.preset;
    activityTextInput.focus();
  });

  activityForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = activityTextInput.value.trim();
    const date = activityDateInput.value || todayKey;
    if (!text) return;

    state.manualActivities.push({
      id: createId(),
      date,
      text
    });
    persistActivities();
    activityDialog.close();
    renderHeatmap();
  });

  // Tages-Aktivitäten-Modal (per Klick auf einen Tag in der Heatmap: einsehen & einzeln löschen)
  const dayDialog = byId('day-activities-dialog');
  const dayDialogTitle = byId('day-dialog-title');
  const dayDialogSubtitle = byId('day-dialog-subtitle');
  const dayActivitiesList = byId('day-activities-list');
  const dayActivitiesEmpty = byId('day-activities-empty');
  let activeDayDialogKey = todayKey;

  function renderDayActivitiesList(dateKey) {
    const parsed = parseDateKey(dateKey);
    dayDialogTitle.textContent = parsed ? fmtFullDate.format(parsed) : dateKey;

    const manualForDay = state.manualActivities.filter((act) => act.date === dateKey);
    const appEntriesForDay = [];
    for (const app of state.applications) {
      if (app.appliedDate === dateKey) {
        appEntriesForDay.push({
          app,
          text: app.status === 'Gespeichert' ? `Stelle gemerkt: ${app.company}` : `Beworben bei ${app.company} (${app.role})`
        });
      }
      if (app.interviewDate === dateKey && app.interviewDate <= todayKey) {
        appEntriesForDay.push({
          app,
          text: `Gespräch mit ${app.company}`
        });
      }
    }

    const totalCount = manualForDay.length + appEntriesForDay.length;
    dayDialogSubtitle.textContent =
      totalCount === 1 ? '1 erfasste Aktivität an diesem Tag' : `${totalCount} erfasste Aktivitäten an diesem Tag`;

    dayActivitiesList.innerHTML = '';
    dayActivitiesEmpty.hidden = totalCount > 0;

    for (const act of manualForDay) {
      const li = document.createElement('li');
      li.className = 'day-activity-item';

      const info = document.createElement('div');
      info.innerHTML = `
        <span class="day-activity-text">${escapeHtml(act.text)}</span>
        <span class="day-activity-tag">${act.applicationId ? 'Status-Aktivität' : 'Manuelle Aktivität'}</span>
      `;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'icon-button';
      removeBtn.setAttribute('aria-label', `Aktivität „${act.text}“ löschen`);
      removeBtn.title = 'Aktivität löschen';
      removeBtn.innerHTML = '<svg aria-hidden="true"><use href="#i-trash"/></svg>';
      removeBtn.addEventListener('click', () => {
        state.manualActivities = state.manualActivities.filter((item) => item.id !== act.id);
        persistActivities();
        renderHeatmap();
        renderDayActivitiesList(dateKey);
      });

      li.append(info, removeBtn);
      dayActivitiesList.append(li);
    }

    for (const entry of appEntriesForDay) {
      const li = document.createElement('li');
      li.className = 'day-activity-item';

      const info = document.createElement('div');
      info.innerHTML = `
        <span class="day-activity-text">${escapeHtml(entry.text)}</span>
        <span class="day-activity-tag">Verknüpft mit Bewerbung</span>
      `;

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'icon-button';
      openBtn.setAttribute('aria-label', `${entry.app.company} öffnen`);
      openBtn.title = 'Bewerbung bearbeiten';
      openBtn.innerHTML = '<svg aria-hidden="true"><use href="#i-edit"/></svg>';
      openBtn.addEventListener('click', () => {
        dayDialog.close();
        openApplicationDialog(entry.app);
      });

      li.append(info, openBtn);
      dayActivitiesList.append(li);
    }
  }

  function openDayActivitiesDialog(dateKey) {
    activeDayDialogKey = dateKey;
    renderDayActivitiesList(dateKey);
    dayDialog.showModal();
  }

  byId('close-day-dialog').addEventListener('click', () => dayDialog.close());
  byId('day-done-btn').addEventListener('click', () => dayDialog.close());
  byId('day-add-activity-btn').addEventListener('click', () => {
    dayDialog.close();
    openNewActivityDialog(activeDayDialogKey);
  });

  /* ========================================================================
     8. FILTER-, SUCH- & EMPTY-STATE-STEUERUNG
     ======================================================================== */

  function setActiveView(nextView) {
    state.activeView = nextView;
    for (const btn of byId('view-tabs').querySelectorAll('button[data-view]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.view === nextView));
    }
    renderApplications();
  }

  byId('activity-view-toggle').addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-display]');
    if (!btn) return;
    const nextDisplay = btn.dataset.display;
    if (nextDisplay !== 'heatmap' && nextDisplay !== 'curve') return;
    state.activityDisplay = nextDisplay;
    renderHeatmap();
  });

  byId('heatmap-ranges').addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-span]');
    if (!btn) return;
    const chosen = btn.dataset.span;
    if (!HEATMAP_STAGES[chosen]) return;
    state.heatmapModeOverride = chosen === getAutoHeatmapMode() ? null : chosen;
    renderHeatmap();
  });

  byId('view-tabs').addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-view]');
    if (!btn) return;
    setActiveView(btn.dataset.view);
  });

  byId('search-input').addEventListener('input', (event) => {
    state.searchTerm = event.target.value;
    renderApplications();
  });

  byId('status-filter').addEventListener('change', (event) => {
    state.statusFilter = event.target.value;
    // Wenn explizit nach einem geschlossenen Status gefiltert wird, Ansicht auf „Alle“ umschalten
    if (CLOSED_STATUSES.has(state.statusFilter) && state.activeView === 'active') {
      setActiveView('all');
      return;
    }
    renderApplications();
  });

  byId('empty-action-btn').addEventListener('click', (event) => {
    const mode = event.currentTarget.dataset.mode;
    if (mode === 'reset-filter') {
      state.searchTerm = '';
      state.statusFilter = 'all';
      byId('search-input').value = '';
      byId('status-filter').value = 'all';
      setActiveView('all');
    } else {
      openApplicationDialog();
    }
  });

  // Eigenes Bestätigungs- & Hinweis-Modal (ersetzt native file:///-Popups)
  const confirmDialog = byId('confirm-dialog');
  const confirmTitleEl = byId('confirm-dialog-title');
  const confirmMessageEl = byId('confirm-dialog-message');
  const confirmNoteEl = byId('confirm-dialog-note');
  const confirmCancelBtn = byId('confirm-cancel-btn');
  const confirmAcceptBtn = byId('confirm-accept-btn');
  let resolveConfirmPromise = null;

  function openConfirmDialog({
    title,
    message,
    note = '',
    confirmLabel = 'Bestätigen',
    cancelLabel = 'Abbrechen',
    tone = 'primary', // 'primary' | 'danger'
    isAlert = false
  }) {
    confirmTitleEl.textContent = title;
    confirmMessageEl.textContent = message;
    if (note) {
      confirmNoteEl.textContent = note;
      confirmNoteEl.hidden = false;
    } else {
      confirmNoteEl.textContent = '';
      confirmNoteEl.hidden = true;
    }

    confirmCancelBtn.textContent = cancelLabel;
    confirmCancelBtn.hidden = isAlert;
    confirmAcceptBtn.textContent = confirmLabel;
    confirmAcceptBtn.className = tone === 'danger' ? 'danger-button' : 'primary-button';

    confirmDialog.returnValue = 'cancel';
    confirmDialog.showModal();
    if (isAlert) {
      confirmAcceptBtn.focus();
    } else {
      confirmCancelBtn.focus();
    }

    return new Promise((resolve) => {
      resolveConfirmPromise = resolve;
    });
  }

  byId('close-confirm-dialog').addEventListener('click', () => confirmDialog.close('cancel'));
  confirmCancelBtn.addEventListener('click', () => confirmDialog.close('cancel'));
  confirmDialog.addEventListener('close', () => {
    if (resolveConfirmPromise) {
      const done = resolveConfirmPromise;
      resolveConfirmPromise = null;
      done(confirmDialog.returnValue === 'confirm');
    }
  });

  // Backdrop-Klick schließt Modals angenehm
  for (const dlg of [appDialog, goalDialog, activityDialog, dayDialog, confirmDialog]) {
    dlg.addEventListener('click', (event) => {
      if (event.target === dlg) dlg.close('cancel');
    });
  }

  /* ========================================================================
     8b. JSON-BACKUP (EXPORT & IMPORT FÜR ZUSÄTZLICHE DATENSICHERHEIT)
     ======================================================================== */

  function exportBackup() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      firstUsedDate: state.firstUsedDate,
      weeklyTarget: state.weeklyTarget,
      applications: state.applications,
      manualActivities: state.manualActivities
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `career-journey-backup-${todayKey}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    updateStorageStatus(`Backup heruntergeladen: career-journey-backup-${todayKey}.json`);
  }

  function handleImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !Array.isArray(parsed.applications)) {
          await openConfirmDialog({
            title: 'Ungültige Backup-Datei',
            message: 'Die ausgewählte Datei ist kein gültiges Career-Journey-Backup.',
            confirmLabel: 'Verstanden',
            isAlert: true
          });
          return;
        }

        if (state.applications.length > 0) {
          const confirmed = await openConfirmDialog({
            title: 'Backup laden?',
            message: `Möchtest du deine aktuellen ${state.applications.length} Einträge durch die ${parsed.applications.length} Einträge aus dem Backup ersetzen?`,
            note: 'Tipp: Erstelle bei Bedarf vorher über „Backup sichern“ eine Kopie deines aktuellen Stands.',
            confirmLabel: 'Backup laden'
          });
          if (!confirmed) return;
        }

        state.applications = parsed.applications.map((item) => ({
          id: item.id || createId(),
          company: String(item.company || '').trim(),
          role: String(item.role || '').trim(),
          status: STATUS_OPTIONS.includes(item.status) ? item.status : 'Beworben',
          appliedDate: parseDateKey(item.appliedDate) ? item.appliedDate : todayKey,
          source: String(item.source || '').trim(),
          interviewDate: parseDateKey(item.interviewDate) ? item.interviewDate : '',
          jobLink: String(item.jobLink || '').trim(),
          notes: String(item.notes || '').trim(),
          createdAt: item.createdAt || new Date().toISOString(),
          updatedAt: item.updatedAt || new Date().toISOString()
        })).filter((item) => item.company && item.role);

        state.manualActivities = Array.isArray(parsed.manualActivities)
          ? parsed.manualActivities
              .map((act) => ({
                id: act.id || createId(),
                date: parseDateKey(act.date) ? act.date : todayKey,
                ...(act.applicationId ? { applicationId: String(act.applicationId) } : {}),
                text: String(act.text || '').trim()
              }))
              .filter((act) => act.text)
          : [];

        const importedTarget = Number(parsed.weeklyTarget);
        if (Number.isInteger(importedTarget) && importedTarget >= 1 && importedTarget <= 50) {
          state.weeklyTarget = importedTarget;
        }

        if (parsed.firstUsedDate && parseDateKey(parsed.firstUsedDate)) {
          state.firstUsedDate = parsed.firstUsedDate;
          try {
            localStorage.setItem(STORAGE_KEYS.firstUsedDate, state.firstUsedDate);
          } catch {
            // Ignorieren
          }
        }

        persistApplications();
        persistActivities();
        persistWeeklyTarget();
        renderAll();
        updateStorageStatus(`Backup wiederhergestellt · ${state.applications.length} Bewerbungen geladen`);
      } catch {
        await openConfirmDialog({
          title: 'Backup konnte nicht gelesen werden',
          message: 'Die Datei enthält kein gültiges JSON-Format.',
          confirmLabel: 'Verstanden',
          isAlert: true
        });
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  byId('export-backup').addEventListener('click', exportBackup);
  byId('import-backup').addEventListener('click', () => byId('import-file-input').click());
  byId('import-file-input').addEventListener('change', handleImportFile);

  /* ========================================================================
     9. INITIALISIERUNG
     ======================================================================== */

  function renderAll() {
    renderForest();
    renderMetrics();
    renderGoal();
    renderHeatmap();
    renderApplications();
  }

  renderHeaderDates();
  renderAll();
  updateStorageStatus();
})();
