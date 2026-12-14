// ==UserScript==
// @name            Tradesea CRT · Candle Range Theory
// @name:es         Tradesea CRT · Candle Range Theory
// @namespace       https://github.com/xavieraijon/aijon-labs
// @version         1.9.0
// @description     Draws Candle Range Theory (CRT) setups as Horizontal Rays on Tradesea charts, on whatever timeframe each chart shows (2D, 10H, 33D…), plus PDH/PDL and NDOG/NWOG opening gaps.
// @description:es  Dibuja los setups de Candle Range Theory (CRT) como Horizontal Rays en los gráficos de Tradesea, en la temporalidad que tenga cada gráfico (2D, 10H, 33D…), además del PDH/PDL y los gaps de apertura NDOG/NWOG.
// @author          AijonLabs
// @license         MIT
// @icon            data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTQiIGZpbGw9IiMyOTYyRkYiLz48bGluZSB4MT0iOCIgeTE9IjE4IiB4Mj0iNTYiIHkyPSIxOCIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1kYXNoYXJyYXk9IjUgMyIvPjxsaW5lIHgxPSI4IiB5MT0iNDYiIHgyPSI1NiIgeTI9IjQ2IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWRhc2hhcnJheT0iNSAzIi8+PGxpbmUgeDE9IjMyIiB5MT0iOSIgeDI9IjMyIiB5Mj0iNTUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cmVjdCB4PSIyNCIgeT0iMjMiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxOCIgcng9IjIiIGZpbGw9IiNmZmYiLz48L3N2Zz4K
// @homepageURL     https://github.com/xavieraijon/aijon-labs/tree/main/userscripts/tradesea-crt
// @supportURL      https://github.com/xavieraijon/aijon-labs/issues
// @updateURL       https://raw.githubusercontent.com/xavieraijon/aijon-labs/main/userscripts/tradesea-crt/tradesea-crt.user.js
// @downloadURL     https://raw.githubusercontent.com/xavieraijon/aijon-labs/main/userscripts/tradesea-crt/tradesea-crt.user.js
// @match           https://app.tradesea.ai/*
// @run-at          document-idle
// @noframes
// @grant           none
// ==/UserScript==

/*
 * Tradesea CRT — AijonLabs
 * ------------------------------------------------------------------------------------------------
 * Analysis tool only. It reads candles from the chart and its data feed and draws rays on the chart.
 * It never sends orders, never touches your account and never sends data anywhere.
 * Not affiliated with, endorsed by or supported by Tradesea or TradingView.
 * Nothing drawn by this script is financial advice. Trading futures involves substantial risk.
 *
 * Herramienta solo de análisis: lee velas del gráfico y dibuja rayos. No envía órdenes,
 * no toca tu cuenta ni envía datos a ningún sitio. Sin relación con Tradesea ni TradingView.
 * Nada de lo que dibuja es una recomendación de inversión.
 * ------------------------------------------------------------------------------------------------
 */

(function () {
  'use strict';

  /* ───────────────────────── Timeframes ─────────────────────────
   * Each chart ALWAYS gets the setups of its own timeframe, whatever it is, read from the candles the
   * chart itself draws. Optionally, extra timeframes from this list are added on top. Extra intraday
   * timeframes are built from a base resolution of the data feed, aligned to the CME session (18:00
   * New York) exactly like Tradesea's candles; D and W come straight from the feed and M is built
   * from daily candles.
   */
  const TIMEFRAMES = [
    { label: '15m', min: 15,  base: '15', color: '#00BCD4' },
    { label: '30m', min: 30,  base: '15', color: '#8BC34A' },
    { label: '1H',  min: 60,  base: '60', color: '#9E9E9E' },
    { label: '2H',  min: 120, base: '60', color: '#2962FF' },
    { label: '3H',  min: 180, base: '60', color: '#9C27B0' },
    { label: '4H',  min: 240, base: '60', color: '#FF9800' },
    { label: '6H',  min: 360, base: '60', color: '#795548' },
    { label: '8H',  min: 480, base: '60', color: '#00897B' },
    { label: '12H', min: 720, base: '60', color: '#E91E63' },
    { label: 'D',   period: 'D', base: '1D', color: '#3F51B5' },
    { label: 'W',   period: 'W', base: '1W', color: '#455A64' },
    { label: 'M',   period: 'M', base: '1D', color: '#212121' },
  ];

  // Data-feed resolutions the script downloads for extra timeframes (and '1D' to know when a
  // multi-day chart candle has closed): history on start, then a small refresh window.
  const BASES = {
    '15': { countBack: 960, days: 10,   refreshDays: 2,  minRefreshSec: 25 },
    '60': { countBack: 1200, days: 50,  refreshDays: 3,  minRefreshSec: 25 }, // ~10 weeks: enough for the NWOG
    '1D': { countBack: 800, days: 1200, refreshDays: 10, minRefreshSec: 60 },
    '1W': { countBack: 150, days: 1100, refreshDays: 30, minRefreshSec: 60 },
  };

  const CFG = {
    sessionStartHourNY: 18,  // CME session start (New York time)
    sessionHours: 23,        // session length (18:00 → 17:00 NY)
    legacyPrefix: 'CRT ',    // label prefix used by pre-1.3 versions (only used to clean old rays)
  };
  const H = 3600000;
  const DAY = 24 * H;

  // Ray label: "2H High (Bearish)", "33D Low (Bullish)". The script recognises its own rays by this format.
  const LABEL_RE = /^(?=\w)\d*[A-Za-z]* (High|Low|50%) \((Bullish|Bearish)\)$/;
  const makeLabel = (tf, side, dir) => `${tf} ${side} (${dir === 'bull' ? 'Bullish' : 'Bearish'})`;

  // Levels (PDH/PDL rays and NDOG/NWOG boxes) carry an invisible marker at the end of their text, so the
  // script only ever removes its own drawings, never a "PDH" line drawn by hand.
  const MARK = '\u200B';

  /* ───────────────────────── i18n ───────────────────────── */
  const STRINGS = {
    en: {
      waiting: 'Waiting for the chart…', error: 'Error', tooltip: 'Candle Range Theory on the chart’s timeframe',
      drag: 'Drag to move', refresh: 'Recalculate now', settings: 'Settings', on: 'on', off: 'off',
      enable: 'Turn on', disable: 'Turn off and remove the drawings',
      title: 'Tradesea CRT · Settings', close: 'Close',
      solid: 'Solid', dashed: 'Dashed', dotted: 'Dotted', candles: 'candles', seconds: 'seconds', gaps: 'most recent',
      secRanges: 'CRT ranges',
      introRanges: 'A CRT range forms when a candle (C2) takes out the high or the low of an earlier candle (C1) and closes back inside it. It is drawn as two rays at the high and the low of C1, which stay on the chart until price reaches the opposite side.',
      showActive: 'Confirmed ranges', showActiveHelp: 'C2 has already closed back inside C1.',
      showForming: 'Ranges in progress', showFormingHelp: 'The current candle is taking out C1 and is still open. They use the “in progress” line style and disappear if the candle closes outside.',
      showMid: 'Midpoint (50 %)', showMidHelp: 'Adds a ray at the middle of C1, the usual first target.',
      maxAge: 'Maximum age', maxAgeHelp: 'Ranges whose C2 is older than this number of candles are not shown.',
      subRemove: 'When a range is removed',
      removeTarget: 'Always when price reaches the opposite side of C1: the target has been met.',
      invClose: 'Close outside the range', invCloseHelp: 'Also remove it when a later candle closes beyond C1 on the side that was taken out.',
      invWick: 'Price beyond the extreme of C2', invWickHelp: 'Stricter: also remove it as soon as price goes past the high of C2 (bearish) or its low (bullish), even if it closes back inside.',
      secTf: 'Timeframes',
      introTf: 'Each chart always shows the ranges of its own timeframe, whatever it is. You can also add the ranges of other timeframes on top, for example 4H and D ranges while you trade on 15m.',
      chartTfColor: 'Colour for other chart timeframes', chartTfColorHelp: 'Used when the chart’s timeframe is not in the list below (2D, 10H, 33D…).',
      extra: 'Also show the ranges of', extraHelp: 'Tick the timeframes to add, or pick an interval. Each colour is used for the rays of that timeframe, also when it is the chart’s own.',
      from: 'From', to: 'to', none: 'Clear all',
      secLook: 'Appearance of the ranges',
      bullText: 'Bullish label colour', bullTextHelp: 'Text of the rays of ranges whose low was taken out.',
      bearText: 'Bearish label colour', bearTextHelp: 'Text of the rays of ranges whose high was taken out.',
      styleClosed: 'Line style · confirmed', styleForming: 'Line style · in progress', styleMid: 'Line style · midpoint',
      lineWidth: 'Line width', fontSize: 'Text size', fontSizeHelp: 'Also used by the PDH/PDL rays and the gap labels.',
      secPD: 'Previous day high and low (PDH / PDL)',
      introPD: 'High and low of the previous CME session (18:00 to 17:00, New York time): the same day as Tradesea’s daily candle. They move to the new values when a session starts.',
      showPD: 'Show PDH and PDL', colour: 'Colour', lineStyle: 'Line style',
      secGaps: 'Opening gaps (NDOG / NWOG)',
      introGaps: 'NDOG (New Day Opening Gap): the price gap between the 17:00 close and the 18:00 reopening, New York time. NWOG (New Week Opening Gap): the gap between Friday’s close and Sunday’s reopening. Days or weeks that reopen at the same price have no gap.',
      showNDOG: 'Show NDOG', showNWOG: 'Show NWOG', count: 'How many', countHelp: 'The most recent ones are shown.',
      fillColour: 'Fill colour', opacity: 'Fill opacity', opacityHelp: '0 % is invisible, 100 % is solid.',
      gapExtend: 'Extend to the right', gapExtendHelp: 'On: the boxes reach the current price. Off: each NDOG covers its own day and each NWOG its own week.',
      gapLabels: 'Show labels', gapLabelsHelp: 'Writes NDOG or NWOG inside each box.', gapText: 'Label colour',
      secGeneral: 'General',
      lock: 'Lock drawings', lockHelp: 'Prevents moving the script’s rays and boxes by accident. The script keeps updating them.',
      poll: 'Update every', pollHelp: 'How often the script recalculates. It also updates straight away when you change symbol or timeframe.',
      resetPos: 'Move the badge back to its place', resetAll: 'Restore all defaults',
    },
    es: {
      waiting: 'Esperando al gráfico…', error: 'Error', tooltip: 'Candle Range Theory en la temporalidad del gráfico',
      drag: 'Arrastra para mover', refresh: 'Recalcular ahora', settings: 'Ajustes', on: 'on', off: 'off',
      enable: 'Activar', disable: 'Desactivar y borrar los dibujos',
      title: 'Tradesea CRT · Ajustes', close: 'Cerrar',
      solid: 'Continua', dashed: 'Discontinua', dotted: 'Punteada', candles: 'velas', seconds: 'segundos', gaps: 'más recientes',
      secRanges: 'Rangos CRT',
      introRanges: 'Un rango CRT se forma cuando una vela (C2) supera el máximo o el mínimo de una vela anterior (C1) y vuelve a cerrar dentro de ella. Se dibuja con dos rayos en el máximo y el mínimo de C1, que se mantienen en el gráfico hasta que el precio alcanza el lado contrario.',
      showActive: 'Rangos confirmados', showActiveHelp: 'La C2 ya ha cerrado dentro de C1.',
      showForming: 'Rangos en formación', showFormingHelp: 'La vela actual está superando C1 y todavía no ha cerrado. Usan el estilo de línea «en formación» y desaparecen si la vela cierra fuera.',
      showMid: 'Punto medio (50 %)', showMidHelp: 'Añade un rayo en la mitad de C1, el primer objetivo habitual.',
      maxAge: 'Antigüedad máxima', maxAgeHelp: 'No se muestran los rangos cuya C2 tenga más velas de antigüedad que este número.',
      subRemove: 'Cuándo se retira un rango',
      removeTarget: 'Siempre que el precio alcanza el lado contrario de C1: el objetivo se ha cumplido.',
      invClose: 'Cierre fuera del rango', invCloseHelp: 'Retirarlo también cuando una vela posterior cierra por fuera de C1, en el lado que se superó.',
      invWick: 'Precio más allá del extremo de C2', invWickHelp: 'Más estricto: retirarlo en cuanto el precio supere el máximo de C2 (bajista) o su mínimo (alcista), aunque luego cierre dentro.',
      secTf: 'Temporalidades',
      introTf: 'Cada gráfico muestra siempre los rangos de su propia temporalidad, sea cual sea. Además, puedes añadir encima los rangos de otras temporalidades; por ejemplo, los de 4H y D mientras operas en 15m.',
      chartTfColor: 'Color para otras temporalidades del gráfico', chartTfColorHelp: 'Se usa cuando la temporalidad del gráfico no está en la lista de abajo (2D, 10H, 33D…).',
      extra: 'Mostrar también los rangos de', extraHelp: 'Marca las temporalidades que quieras añadir o elige un intervalo. Cada color se usa para los rayos de esa temporalidad, también cuando es la del propio gráfico.',
      from: 'Desde', to: 'hasta', none: 'Quitar todas',
      secLook: 'Aspecto de los rangos',
      bullText: 'Color del texto alcista', bullTextHelp: 'Texto de los rayos de los rangos en los que se superó el mínimo.',
      bearText: 'Color del texto bajista', bearTextHelp: 'Texto de los rayos de los rangos en los que se superó el máximo.',
      styleClosed: 'Estilo de línea · confirmados', styleForming: 'Estilo de línea · en formación', styleMid: 'Estilo de línea · punto medio',
      lineWidth: 'Grosor de línea', fontSize: 'Tamaño del texto', fontSizeHelp: 'También se usa en los rayos de PDH/PDL y en las etiquetas de los gaps.',
      secPD: 'Máximo y mínimo del día anterior (PDH / PDL)',
      introPD: 'Máximo y mínimo de la sesión anterior de CME (de 18:00 a 17:00, hora de Nueva York): el mismo día que la vela diaria de Tradesea. Pasan a los valores nuevos cuando empieza una sesión.',
      showPD: 'Mostrar PDH y PDL', colour: 'Color', lineStyle: 'Estilo de línea',
      secGaps: 'Gaps de apertura (NDOG / NWOG)',
      introGaps: 'NDOG (New Day Opening Gap): el hueco de precio entre el cierre de las 17:00 y la reapertura de las 18:00, hora de Nueva York. NWOG (New Week Opening Gap): el hueco entre el cierre del viernes y la reapertura del domingo. Los días o semanas que reabren al mismo precio no tienen gap.',
      showNDOG: 'Mostrar NDOG', showNWOG: 'Mostrar NWOG', count: 'Cuántos', countHelp: 'Se muestran los más recientes.',
      fillColour: 'Color del relleno', opacity: 'Opacidad del relleno', opacityHelp: 'Con 0 % no se ve; con 100 % es opaco.',
      gapExtend: 'Extender hacia la derecha', gapExtendHelp: 'Activado: las cajas llegan hasta el precio actual. Desactivado: cada NDOG cubre solo su día y cada NWOG solo su semana.',
      gapLabels: 'Mostrar etiquetas', gapLabelsHelp: 'Escribe NDOG o NWOG dentro de cada caja.', gapText: 'Color de las etiquetas',
      secGeneral: 'General',
      lock: 'Bloquear los dibujos', lockHelp: 'Evita mover sin querer los rayos y las cajas del script. El script los sigue actualizando.',
      poll: 'Actualizar cada', pollHelp: 'Cada cuánto recalcula el script. Además, se actualiza al momento cuando cambias de símbolo o de temporalidad.',
      resetPos: 'Recolocar la pastilla', resetAll: 'Restaurar todos los valores',
    },
  };
  const VERSION = (typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) || '1.9.0';
  const T = STRINGS[(navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en'];

  /* ───────────────────────── Settings (persisted) ───────────────────────── */
  const LS_SETTINGS = 'crtTradesea.settings';
  const SETTINGS_VERSION = 3;
  const DEFAULTS = {
    v: SETTINGS_VERSION,
    enabled: true,
    // CRT ranges
    showActive: true,          // C2 closed, target not reached yet
    showForming: true,         // C2 is the current (still open) candle
    showMid: false,            // 50% of C1's range
    maxAgeBars: 30,            // ignore setups whose C2 is older than N bars of its timeframe
    invalidateOnClose: true,   // removed once a later candle closes outside C1 on the swept side
    invalidateOnWick: false,   // removed once price goes beyond C2's sweep wick
    // timeframes
    tfs: Object.fromEntries(TIMEFRAMES.map((t) => [t.label, false])),        // extra timeframes (none by default)
    tfColors: Object.fromEntries(TIMEFRAMES.map((t) => [t.label, t.color])), // line colour of each timeframe
    chartTfColor: '#5C6BC0',   // chart timeframes outside the list (2D, 10H, 33D…)
    // appearance of the ranges
    bullText: '#089981',
    bearText: '#F23645',
    styleClosed: 0,            // 0 solid · 1 dotted · 2 dashed
    styleForming: 2,
    styleMid: 1,
    lineWidth: 1,
    fontSize: 11,
    // previous day high / low (CME session 18:00–17:00 New York)
    showPD: true,
    pdColor: '#E65100',
    pdStyle: 0,
    pdWidth: 1,
    // opening gaps
    showNDOG: true,
    ndogCount: 3,
    ndogColor: '#FFEB3B',
    ndogOpacity: 12,           // %
    showNWOG: true,
    nwogCount: 2,
    nwogColor: '#FFC107',
    nwogOpacity: 12,
    gapExtend: true,           // boxes reach the current price; otherwise a day (NDOG) or a week (NWOG)
    gapLabels: true,
    gapTextColor: '#9E7C00',
    // general
    lockDrawings: true,
    pollSeconds: 15,
    pos: null,                 // { left, top } of the badge
  };
  function loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}');
      if (!s.v || s.v < 2) { delete s.mode; delete s.tfs; } // ≤1.5: the chart's timeframe is now automatic
      s.v = SETTINGS_VERSION;
      return { ...DEFAULTS, ...s, tfs: { ...DEFAULTS.tfs, ...(s.tfs || {}) }, tfColors: { ...DEFAULTS.tfColors, ...(s.tfColors || {}) } };
    } catch (e) { return { ...DEFAULTS, tfs: { ...DEFAULTS.tfs }, tfColors: { ...DEFAULTS.tfColors } }; }
  }
  function saveSettings() { try { localStorage.setItem(LS_SETTINGS, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } }
  const S = loadSettings();

  /* ───────────────────────── State ───────────────────────── */
  if (window.__crtTradesea) window.__crtTradesea.stop(); // avoid duplicate instances

  const state = {
    timer: null,
    busy: false,
    pending: false,
    symbolInfo: new Map(),   // ticker → symbolInfo
    data: new Map(),         // `${ticker}|${base}` → { bars, fetchedAt }
    drawn: new Map(),        // chart index → { sig, ids }
    hooked: new WeakSet(),   // charts with event subscriptions
    subs: [],                // [subject, callback] pairs, to unsubscribe on stop
    chartTfs: [],            // labels of the charts' timeframes, for the badge
    lastRun: null,
    lastCount: 0,
    error: null,
  };

  /* ───────────────────────── TradingView access ───────────────────────── */
  function getTV() {
    const ifr = document.querySelector('iframe[id^="tradingview_"]');
    const fw = ifr && ifr.contentWindow;
    if (!fw || !fw.tradingViewApi || !fw.ChartApiInstance) return null;
    const se = fw.ChartApiInstance._studyEngine;
    const df = se && se._externalDatafeed;
    if (!df || typeof df.getBars !== 'function') return null;
    return { api: fw.tradingViewApi, df };
  }

  function resolveSymbol(df, ticker) {
    if (state.symbolInfo.has(ticker)) return Promise.resolve(state.symbolInfo.get(ticker));
    return new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('resolveSymbol timeout')), 10000);
      df.resolveSymbol(ticker, (si) => { clearTimeout(t); state.symbolInfo.set(ticker, si); res(si); },
        (e) => { clearTimeout(t); rej(new Error('resolveSymbol: ' + e)); });
    });
  }

  function getBars(df, si, resolution, fromSec, toSec, countBack) {
    return new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('getBars timeout')), 15000);
      df.getBars(si, resolution, { from: fromSec, to: toSec, countBack, firstDataRequest: true },
        (bars) => { clearTimeout(t); res(bars || []); },
        (e) => { clearTimeout(t); rej(new Error(`getBars ${resolution}: ${e}`)); });
    });
  }

  async function loadBase(df, ticker, base, runCache) {
    const key = `${ticker}|${base}`;
    if (runCache.has(key)) return runCache.get(key);
    const cfg = BASES[base];
    const si = await resolveSymbol(df, ticker);
    const nowSec = Math.floor(Date.now() / 1000);
    const cached = state.data.get(key);
    let bars;
    if (!cached) {
      bars = (await getBars(df, si, base, nowSec - cfg.days * 86400, nowSec, cfg.countBack)).slice().sort((a, b) => a.time - b.time);
    } else if (Date.now() - cached.fetchedAt < cfg.minRefreshSec * 1000) {
      bars = cached.bars;
    } else {
      const want = Math.ceil((cfg.countBack * cfg.refreshDays) / cfg.days) + 5;
      const fresh = await getBars(df, si, base, nowSec - cfg.refreshDays * 86400, nowSec, want);
      const m = new Map(cached.bars.map((b) => [b.time, b]));
      for (const b of fresh) m.set(b.time, b);
      bars = [...m.values()].sort((a, b) => a.time - b.time).slice(-(cfg.countBack + 100));
    }
    if (!cached || cached.bars !== bars) state.data.set(key, { bars, fetchedAt: Date.now() });
    runCache.set(key, bars);
    return bars;
  }

  function hookChart(chart) {
    if (state.hooked.has(chart)) return;
    state.hooked.add(chart);
    const again = () => setTimeout(run, 300);
    for (const getSubj of [() => chart.onIntervalChanged(), () => chart.onSymbolChanged(), () => chart.onDataLoaded()]) {
      try { const subj = getSubj(); subj.subscribe(null, again); state.subs.push([subj, again]); } catch (e) { /* not available */ }
    }
  }

  /* ───────────────────────── Time helpers ───────────────────────── */
  const nyFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  function nyParts(ms) {
    const o = {};
    for (const p of nyFmt.formatToParts(new Date(ms))) o[p.type] = p.value;
    return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute };
  }
  // Start of the CME session (18:00 New York) that contains ms.
  function sessionStartOf(ms) {
    const p = nyParts(ms);
    const off = ((p.h - CFG.sessionStartHourNY + 24) % 24) * 60 + p.mi;
    return ms - (ms % 60000) - off * 60000;
  }

  /* ───────────────────────── The chart's own timeframe ─────────────────────────
   * Resolution strings: "15" (minutes), "600" (10H), "30S", "2D", "33D", "1W", "3M"…
   */
  function parseResolution(res) {
    const r = String(res).toUpperCase();
    let m;
    if (/^\d+$/.test(r)) {
      const n = Number(r);
      return { unit: 'min', n, label: n % 60 === 0 ? `${n / 60}H` : `${n}m` };
    }
    if ((m = r.match(/^(\d*)([SDWM])$/))) {
      const n = Number(m[1] || 1);
      const unit = m[2];
      if (unit === 'S') return { unit, n, label: `${n}s` };
      return { unit, n, label: n === 1 ? unit : `${n}${unit}` };
    }
    return { unit: 'other', n: 1, label: r };
  }

  // Candles the chart itself draws, with their open/closed state.
  async function chartBars(chart, df, ticker, runCache) {
    const res = parseResolution(chart.resolution());
    const exp = await chart.exportData({ includeTime: true, includeSeries: true, includedStudies: [] });
    const rows = (exp && exp.data) || [];
    const bars = rows
      .filter((r) => r[0] != null && r[2] != null && r[3] != null && r[4] != null)
      .map((r) => ({ s: r[0] * 1000, o: r[1], h: r[2], l: r[3], c: r[4], closed: true }));
    if (!bars.length) return { res, bars };
    bars[bars.length - 1].closed = await lastBarClosed(bars[bars.length - 1].s, res, df, ticker, runCache);
    return { res, bars };
  }

  // Has the chart's latest candle finished?
  async function lastBarClosed(start, res, df, ticker, runCache) {
    const now = Date.now();
    if (res.unit === 'S' || res.unit === 'min') {
      const len = res.unit === 'S' ? res.n * 1000 : res.n * 60000;
      const sessionEnd = sessionStartOf(start) + CFG.sessionHours * H;
      return now >= Math.min(start + len, sessionEnd);
    }
    if (res.unit === 'D') {
      // count the trading days that have started since the candle opened, using the feed's daily candles
      const daily = await loadBase(df, ticker, '1D', runCache);
      const inBar = daily.filter((x) => x.time - 7 * H >= start - H); // daily time = midnight Chicago; session opens 7 h earlier
      if (inBar.length < res.n) return false;
      return now >= inBar[inBar.length - 1].time + 16 * H;            // that trading day ends at 17:00 New York
    }
    if (res.unit === 'W') return now >= start + (res.n - 1) * 7 * DAY + 5 * DAY - H; // Sunday 18:00 → Friday 17:00 NY
    if (res.unit === 'M') {
      const p = nyParts(start + 6 * H); // trade date of the first session
      return now >= Date.UTC(p.y, p.mo - 1 + res.n, 1) - 2 * H;
    }
    return false; // unknown kind of candle (ticks, ranges…): treat the latest one as still forming
  }

  /* ───────────────────────── Extra timeframes (from the data feed) ───────────────────────── */
  function aggregate(base, tfMin) {
    const now = Date.now();
    const map = new Map();
    for (const x of base) {
      const ss = sessionStartOf(x.time);
      const off = (x.time - ss) / 60000;
      const start = ss + Math.floor(off / tfMin) * tfMin * 60000;
      const end = Math.min(start + tfMin * 60000, ss + CFG.sessionHours * H);
      const g = map.get(start);
      if (!g) map.set(start, { s: start, end, o: x.open, h: x.high, l: x.low, c: x.close });
      else { g.h = Math.max(g.h, x.high); g.l = Math.min(g.l, x.low); g.c = x.close; }
    }
    const out = [...map.values()].sort((a, b) => a.s - b.s);
    for (const b of out) b.closed = now >= b.end;
    return out;
  }

  // D and W from the feed: their time is midnight Chicago of the trade date (Monday for W); the
  // session really starts 7 hours earlier (18:00 New York) and the day ends 16 hours later (17:00 NY).
  function periodBars(base, period) {
    const now = Date.now();
    const toBar = (x) => ({ s: x.time - 7 * H, o: x.open, h: x.high, l: x.low, c: x.close });
    if (period === 'D' || period === 'W') {
      return base.map((x) => {
        const b = toBar(x);
        b.end = x.time + (period === 'D' ? 16 * H : 4 * DAY + 16 * H);
        b.closed = now >= b.end;
        return b;
      });
    }
    const map = new Map(); // M: daily candles grouped by the month of their trade date
    for (const x of base) {
      const d = new Date(x.time);
      const key = d.getUTCFullYear() * 12 + d.getUTCMonth();
      const g = map.get(key);
      if (!g) {
        const b = toBar(x);
        b.end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - 2 * H;
        map.set(key, b);
      } else { g.h = Math.max(g.h, x.high); g.l = Math.min(g.l, x.low); g.c = x.close; }
    }
    const out = [...map.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
    for (const b of out) b.closed = now >= b.end;
    return out;
  }

  const buildBars = (tf, base) => (tf.period ? periodBars(base, tf.period) : aggregate(base, tf.min));

  /* ───────────────────────── CRT detection ─────────────────────────
   * C1 = range candle. Candles that stay inside C1's range (inside bars) do not break it.
   * C2 = the first candle after C1 that leaves its range.
   * Setup:      C2 sweeps exactly one extreme of C1 and closes (or currently trades) back inside C1.
   * Completed:  price reaches the opposite extreme of C1                       → removed.
   * Invalid:    a later candle closes outside C1 on the swept side             → removed (optional, on).
   *             price goes beyond C2's sweep wick                              → removed (optional, off).
   * A later candle that sweeps the same extreme again and closes back inside keeps the setup alive.
   */
  function detect(bars, label, color, fromChart) {
    const out = [];
    const n = bars.length;
    const oldestC2 = Math.max(1, n - 1 - S.maxAgeBars);
    for (let j = 0; j < n - 1; j++) {
      const c1 = bars[j];
      let k = j + 1;
      while (k < n && bars[k].h <= c1.h && bars[k].l >= c1.l) k++; // skip inside bars
      if (k >= n || k < oldestC2) continue;                          // no C2 yet, or too old
      const c2 = bars[k];
      const sweptH = c2.h > c1.h, sweptL = c2.l < c1.l;
      if (sweptH && sweptL) continue;                                // swept both extremes
      if (!(c2.c < c1.h && c2.c > c1.l)) continue;                   // broke out instead of closing back inside
      const dir = sweptL ? 'bull' : 'bear';
      const forming = !c2.closed;
      if (forming ? !S.showForming : !S.showActive) continue;
      const target = dir === 'bull' ? c1.h : c1.l;
      let alive = true;
      for (let m = k + 1; m < n; m++) {
        const x = bars[m];
        if (dir === 'bull' ? x.h >= target : x.l <= target) { alive = false; break; }                          // completed
        if (S.invalidateOnClose && x.closed && (dir === 'bull' ? x.c < c1.l : x.c > c1.h)) { alive = false; break; }
        if (S.invalidateOnWick && (dir === 'bull' ? x.l < c2.l : x.h > c2.h)) { alive = false; break; }
      }
      if (!alive) continue;
      out.push({ tf: label, color, dir, forming, fromChart, s: c1.s, high: c1.h, low: c1.l, mid: (c1.h + c1.l) / 2 });
    }
    return out;
  }

  /* ───────────────────────── Levels: PDH/PDL and opening gaps ───────────────────────── */
  // Previous CME trading day (18:00–17:00 New York): the latest daily candle that has already closed.
  function previousDay(daily) {
    const now = Date.now();
    for (let i = daily.length - 1; i >= 0; i--) {
      if (now >= daily[i].time + 16 * H) return { s: daily[i].time - 7 * H, high: daily[i].high, low: daily[i].low };
    }
    return null;
  }

  // Opening gaps, from 1H candles: the gap between the close before a session break (17:00 New York,
  // or earlier on short days) and the open of the next session (18:00). A break longer than a day
  // (the weekend) is a New Week Opening Gap; the others are New Day Opening Gaps.
  function openingGaps(hourly) {
    const out = [];
    for (let i = 1; i < hourly.length; i++) {
      const a = hourly[i - 1], b = hourly[i];
      if (b.time - a.time <= H) continue;                             // no break between them
      if (nyParts(b.time).h !== CFG.sessionStartHourNY) continue;     // a halt, not a new session
      const top = Math.max(a.close, b.open), bottom = Math.min(a.close, b.open);
      if (top <= bottom) continue;                                    // opened at the same price: no gap
      out.push({ kind: b.time - a.time > DAY ? 'NWOG' : 'NDOG', s: a.time + H, e: b.time, top, bottom });
    }
    return out;
  }

  async function levelsFor(df, ticker, runCache) {
    const out = [];
    if (S.showPD) {
      const pd = previousDay(await loadBase(df, ticker, '1D', runCache));
      if (pd) {
        out.push({ type: 'ray', label: 'PDH', s: pd.s, price: pd.high });
        out.push({ type: 'ray', label: 'PDL', s: pd.s, price: pd.low });
      }
    }
    if (S.showNDOG || S.showNWOG) {
      const gaps = openingGaps(await loadBase(df, ticker, '60', runCache));
      for (const [kind, on, count] of [['NDOG', S.showNDOG, S.ndogCount], ['NWOG', S.showNWOG, S.nwogCount]]) {
        if (!on) continue;
        for (const g of gaps.filter((x) => x.kind === kind).slice(-count)) out.push({ type: 'box', label: kind, ...g });
      }
    }
    return out;
  }

  /* ───────────────────────── Drawing ───────────────────────── */
  // Where a ray starts: on intraday charts, the real start of C1. On D/W/M (and 2D, 33D…) charts the
  // chart places drawings by trade date, so the ray goes at midday of C1's trade date (a session that
  // opens at 18:00 New York belongs to the next day) and lands on the right candle.
  function shapeTime(item, periodChart) {
    if (!periodChart) return Math.floor(item.s / 1000);
    const p = nyParts(sessionStartOf(item.s) + 6 * H);
    return Date.UTC(p.y, p.mo - 1, p.d, 12) / 1000;
  }

  function isOurShape(chart, s) {
    if (s.name !== 'horizontal_ray' && s.name !== 'rectangle') return false;
    try {
      const txt = chart.getShapeById(s.id).getProperties().text || '';
      if (txt.endsWith(MARK)) return true;
      return s.name === 'horizontal_ray' && (LABEL_RE.test(txt) || txt.startsWith(CFG.legacyPrefix));
    } catch (e) { return false; }
  }

  function clearChart(chart) {
    let shapes = [];
    try { shapes = chart.getAllShapes(); } catch (e) { return; }
    for (const s of shapes) if (isOurShape(chart, s)) { try { chart.removeEntity(s.id, { disableUndo: true }); } catch (e) { /* already gone */ } }
  }

  async function drawChart(chart, idx, items, levels, ticker, resolution) {
    const periodChart = /^\d*[DWM]$/i.test(String(resolution));
    const sig = [ticker, resolution, S.showMid, JSON.stringify(items.map((i) => [i.tf, i.dir, i.forming, i.s, i.high, i.low])),
      JSON.stringify(levels.map((l) => [l.label, l.s, l.price, l.top, l.bottom]))].join('|');
    const prev = state.drawn.get(idx);
    if (prev && prev.sig === sig) {
      let existing = new Set();
      try { existing = new Set(chart.getAllShapes().map((s) => s.id)); } catch (e) { /* ignore */ }
      if (prev.ids.every((id) => existing.has(id))) return; // nothing changed
    }
    clearChart(chart);
    const ids = [];
    for (const it of items) {
      const style = it.forming ? S.styleForming : S.styleClosed;
      const lines = [['High', it.high, style], ['Low', it.low, style]];
      if (S.showMid) lines.push(['50%', it.mid, S.styleMid]);
      for (const [side, price, linestyle] of lines) {
        try {
          const id = await chart.createShape({ time: shapeTime(it, periodChart), price }, {
            shape: 'horizontal_ray',
            text: makeLabel(it.tf, side, it.dir),
            lock: S.lockDrawings, disableUndo: true, disableSave: true, // not in Ctrl+Z nor saved in the layout
            overrides: {
              showLabel: true, textcolor: it.dir === 'bull' ? S.bullText : S.bearText, linecolor: it.color,
              linewidth: S.lineWidth, linestyle,
              horzLabelsAlign: 'right', vertLabelsAlign: side === 'Low' ? 'bottom' : 'top', fontsize: S.fontSize,
            },
          });
          if (id) ids.push(id);
        } catch (e) { /* skip a failed ray */ }
      }
    }
    for (const lv of levels) {
      try {
        let id;
        if (lv.type === 'ray') {
          id = await chart.createShape({ time: shapeTime(lv, periodChart), price: lv.price }, {
            shape: 'horizontal_ray',
            text: lv.label + MARK,
            lock: S.lockDrawings, disableUndo: true, disableSave: true, // not in Ctrl+Z nor saved in the layout
            overrides: {
              showLabel: true, textcolor: S.pdColor, linecolor: S.pdColor, linewidth: S.pdWidth, linestyle: S.pdStyle,
              horzLabelsAlign: 'right', vertLabelsAlign: lv.label === 'PDL' ? 'bottom' : 'top', fontsize: S.fontSize, bold: true,
            },
          });
        } else {
          const t1 = shapeTime(lv, periodChart);
          // without extension, an NDOG covers its own day (until 17:00) and a NWOG its own week (until Friday 17:00)
          const end = S.gapExtend ? lv.e : lv.e + (lv.label === 'NWOG' ? 5 * DAY - H : 23 * H);
          const t2 = Math.max(shapeTime({ s: end }, periodChart), t1 + (periodChart ? 86400 : 60));
          const fill = lv.label === 'NWOG' ? { color: S.nwogColor, opacity: S.nwogOpacity } : { color: S.ndogColor, opacity: S.ndogOpacity };
          id = await chart.createMultipointShape([{ time: t1, price: lv.top }, { time: t2, price: lv.bottom }], {
            shape: 'rectangle',
            text: lv.label + MARK,
            lock: S.lockDrawings, disableUndo: true, disableSave: true, // not in Ctrl+Z nor saved in the layout
            overrides: {
              color: 'rgba(0,0,0,0)', linewidth: 1,                 // no border
              backgroundColor: fill.color, fillBackground: true, transparency: 100 - fill.opacity,
              extendRight: S.gapExtend,
              showLabel: S.gapLabels, textColor: S.gapTextColor, fontSize: S.fontSize, horzLabelsAlign: 'right', vertLabelsAlign: 'middle',
            },
          });
        }
        if (id) ids.push(id);
      } catch (e) { /* skip a failed level */ }
    }
    state.drawn.set(idx, { sig, ids });
  }

  /* ───────────────────────── Main loop ───────────────────────── */
  async function run() {
    if (state.busy) { state.pending = true; return; }
    state.busy = true;
    try {
      const tv = getTV();
      if (!tv) { state.error = T.waiting; return; }
      const count = tv.api.chartsCount ? tv.api.chartsCount() : 1;
      const runCache = new Map();
      const chartTfs = [];
      let total = 0;
      for (let i = 0; i < count; i++) {
        const chart = tv.api.chart(i);
        hookChart(chart);
        if (!S.enabled) { clearChart(chart); state.drawn.delete(i); continue; }
        const ticker = chart.symbol();
        const resolution = chart.resolution();
        // 1) the chart's own timeframe, always
        const { res, bars } = await chartBars(chart, tv.df, ticker, runCache);
        const preset = TIMEFRAMES.find((t) => t.label === res.label);
        const items = detect(bars, res.label, preset ? S.tfColors[preset.label] : S.chartTfColor, true);
        chartTfs.push(res.label);
        // 2) extra timeframes, if any (skipping the chart's own)
        for (const tf of TIMEFRAMES) {
          if (!S.tfs[tf.label] || tf.label === res.label) continue;
          const base = await loadBase(tv.df, ticker, tf.base, runCache);
          items.push(...detect(buildBars(tf, base), tf.label, S.tfColors[tf.label], false));
        }
        // 3) levels: PDH/PDL and NDOG/NWOG
        const levels = await levelsFor(tv.df, ticker, runCache);
        await drawChart(chart, i, items, levels, ticker, resolution);
        total += items.length;
      }
      state.chartTfs = [...new Set(chartTfs)];
      state.lastCount = total;
      state.lastRun = new Date();
      state.error = null;
    } catch (e) {
      state.error = e && e.message ? e.message : String(e);
    } finally {
      state.busy = false;
      renderBadge();
      if (state.pending) { state.pending = false; run(); }
    }
  }

  function applyChange() { saveSettings(); state.drawn.clear(); renderPanel(); run(); }

  /* ───────────────────────── UI (Shadow DOM, isolated from the page's CSS) ───────────────────────── */
  const ICON_REFRESH = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
  const ICON_GEAR = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';

  // Small builders for the settings panel. Every control carries data-key = the setting it edits
  // (dots for nested ones, e.g. "tfColors.4H"); data-dep = the switch that enables its row.
  const row = (name, help, control, dep) =>
    `<div class="row"${dep ? ` data-dep="${dep}"` : ''}><div class="txt"><div class="name">${name}</div>${help ? `<div class="help">${help}</div>` : ''}</div><div class="ctl">${control}</div></div>`;
  const toggle = (key) => `<label class="switch"><input type="checkbox" data-key="${key}"><span class="slider"></span></label>`;
  const number = (key, min, max, unit) => `<span class="num"><input type="number" data-key="${key}" min="${min}" max="${max}"><span class="unit">${unit}</span></span>`;
  const colour = (key) => `<input type="color" class="colour" data-key="${key}">`;
  const choice = (key, options) => `<select data-key="${key}">${options.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
  const lineStyle = (key) => choice(key, [[0, T.solid], [2, T.dashed], [1, T.dotted]]);
  const lineWidth = (key) => choice(key, [1, 2, 3, 4].map((w) => [w, `${w} px`]));
  const opacity = (key) => `<span class="opa"><input type="range" data-key="${key}" min="0" max="100" step="1"><output></output></span>`;
  const section = (title, intro, body) => `<section><h3>${title}</h3>${intro ? `<p class="intro">${intro}</p>` : ''}${body}</section>`;

  const tfOptions = '<option value="">—</option>' + TIMEFRAMES.map((t) => `<option value="${t.label}">${t.label}</option>`).join('');
  const tfGrid = TIMEFRAMES.map((t) => `<label class="tf"><input type="checkbox" data-key="tfs.${t.label}"><span class="tfname">${t.label}</span>${colour(`tfColors.${t.label}`)}</label>`).join('');

  const panelBody = [
    section(T.secRanges, T.introRanges, [
      row(T.showActive, T.showActiveHelp, toggle('showActive')),
      row(T.showForming, T.showFormingHelp, toggle('showForming')),
      row(T.showMid, T.showMidHelp, toggle('showMid')),
      row(T.maxAge, T.maxAgeHelp, number('maxAgeBars', 1, 200, T.candles)),
      `<h4>${T.subRemove}</h4><p class="note">${T.removeTarget}</p>`,
      row(T.invClose, T.invCloseHelp, toggle('invalidateOnClose')),
      row(T.invWick, T.invWickHelp, toggle('invalidateOnWick')),
    ].join('')),
    section(T.secTf, T.introTf, [
      row(T.chartTfColor, T.chartTfColorHelp, colour('chartTfColor')),
      `<div class="block"><div class="name">${T.extra}</div><div class="help">${T.extraHelp}</div>
        <div class="range">${T.from} <select class="from">${tfOptions}</select> ${T.to} <select class="to">${tfOptions}</select>
          <button class="link noneBtn">${T.none}</button></div>
        <div class="tfgrid">${tfGrid}</div></div>`,
    ].join('')),
    section(T.secLook, '', [
      row(T.bullText, T.bullTextHelp, colour('bullText')),
      row(T.bearText, T.bearTextHelp, colour('bearText')),
      row(T.styleClosed, '', lineStyle('styleClosed')),
      row(T.styleForming, '', lineStyle('styleForming')),
      row(T.styleMid, '', lineStyle('styleMid')),
      row(T.lineWidth, '', lineWidth('lineWidth')),
      row(T.fontSize, T.fontSizeHelp, choice('fontSize', [9, 10, 11, 12, 13, 14, 16].map((f) => [f, `${f} px`]))),
    ].join('')),
    section(T.secPD, T.introPD, [
      row(T.showPD, '', toggle('showPD')),
      row(T.colour, '', colour('pdColor'), 'showPD'),
      row(T.lineStyle, '', lineStyle('pdStyle'), 'showPD'),
      row(T.lineWidth, '', lineWidth('pdWidth'), 'showPD'),
    ].join('')),
    section(T.secGaps, T.introGaps, [
      `<h4>NDOG</h4>`,
      row(T.showNDOG, '', toggle('showNDOG')),
      row(T.count, T.countHelp, number('ndogCount', 1, 20, T.gaps), 'showNDOG'),
      row(T.fillColour, '', colour('ndogColor'), 'showNDOG'),
      row(T.opacity, T.opacityHelp, opacity('ndogOpacity'), 'showNDOG'),
      `<h4>NWOG</h4>`,
      row(T.showNWOG, '', toggle('showNWOG')),
      row(T.count, T.countHelp, number('nwogCount', 1, 8, T.gaps), 'showNWOG'),
      row(T.fillColour, '', colour('nwogColor'), 'showNWOG'),
      row(T.opacity, T.opacityHelp, opacity('nwogOpacity'), 'showNWOG'),
      `<h4>NDOG + NWOG</h4>`,
      row(T.gapExtend, T.gapExtendHelp, toggle('gapExtend')),
      row(T.gapLabels, T.gapLabelsHelp, toggle('gapLabels')),
      row(T.gapText, '', colour('gapTextColor'), 'gapLabels'),
    ].join('')),
    section(T.secGeneral, '', [
      row(T.lock, T.lockHelp, toggle('lockDrawings')),
      row(T.poll, T.pollHelp, number('pollSeconds', 5, 300, T.seconds)),
    ].join('')),
  ].join('');

  const host = document.createElement('div');
  host.id = 'crt-tradesea-host';
  host.style.cssText = 'all:initial;display:block !important;visibility:visible !important;position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
      button { border: none; background: transparent; cursor: pointer; font: inherit; color: #2962FF; padding: 0; }
      button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid #2962FF; outline-offset: 2px; }

      /* badge */
      .badge { position: fixed; display: flex; align-items: center; gap: 4px; padding: 4px 6px 4px 12px;
        font-size: 13px; font-weight: 500; line-height: 1.4; color: #333;
        background: rgba(255,255,255,.96); border: 1px solid #c8c8c8; border-radius: 18px;
        box-shadow: 0 2px 6px rgba(0,0,0,.15); user-select: none; white-space: nowrap; }
      .handle { display: flex; align-items: center; gap: 8px; cursor: grab; padding-right: 4px; }
      .badge.dragging .handle { cursor: grabbing; }
      .dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
      .badge button { min-width: 28px; height: 28px; border-radius: 14px; display: inline-flex;
        align-items: center; justify-content: center; line-height: 1; color: #444; padding: 0 6px; }
      .badge button:hover { background: #eef2ff; color: #2962FF; }
      .badge button.toggle { font-size: 12px; font-weight: 600; color: #2962FF; }

      /* panel */
      .panel { position: fixed; width: 540px; max-width: calc(100vw - 16px); display: flex; flex-direction: column;
        color: #1f2328; background: #fff; border: 1px solid #d0d7de; border-radius: 10px;
        box-shadow: 0 12px 32px rgba(0,0,0,.2); font-size: 13px; line-height: 1.45; overflow: hidden; }
      .panel[hidden] { display: none; }
      .phead { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px;
        border-bottom: 1px solid #e6e8eb; background: #f6f8fa; }
      .phead h2 { margin: 0; font-size: 15px; font-weight: 600; }
      .phead .ver { margin-left: 8px; font-size: 12px; font-weight: 400; color: #6e7781; }
      .phead .close { width: 30px; height: 30px; border-radius: 6px; color: #57606a; display: inline-flex; align-items: center; justify-content: center; }
      .phead .close:hover { background: #eaeef2; }
      .pbody { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 4px 18px 8px; }
      section { padding: 14px 0 10px; border-bottom: 1px solid #eaeef2; }
      section:last-child { border-bottom: none; }
      h3 { margin: 0 0 4px; font-size: 14px; font-weight: 600; }
      h4 { margin: 12px 0 2px; font-size: 12px; font-weight: 600; color: #57606a; text-transform: uppercase; letter-spacing: .03em; }
      .intro { margin: 0 0 8px; color: #57606a; font-size: 12.5px; }
      .note { margin: 0 0 4px; color: #57606a; font-size: 12.5px; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 0; }
      .row + .row { border-top: 1px solid #f3f4f6; }
      .row.off { opacity: .45; }
      .txt { min-width: 0; }
      .name { font-weight: 500; }
      .help { color: #6e7781; font-size: 12px; margin-top: 1px; }
      .ctl { flex: none; display: flex; align-items: center; gap: 8px; }
      .block { padding: 10px 0 4px; border-top: 1px solid #f3f4f6; }

      /* controls */
      .switch { position: relative; display: inline-block; width: 36px; height: 20px; cursor: pointer; }
      .switch input { position: absolute; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
      .slider { position: absolute; inset: 0; background: #d0d7de; border-radius: 10px; transition: background .15s; }
      .slider::before { content: ''; position: absolute; left: 2px; top: 2px; width: 16px; height: 16px; border-radius: 50%;
        background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.3); transition: transform .15s; }
      .switch input:checked + .slider { background: #2962FF; }
      .switch input:checked + .slider::before { transform: translateX(16px); }
      .switch input:focus-visible + .slider { outline: 2px solid #2962FF; outline-offset: 2px; }
      select, input[type=number] { font: inherit; font-size: 13px; height: 30px; padding: 0 8px; color: #1f2328;
        border: 1px solid #d0d7de; border-radius: 6px; background: #fff; }
      input[type=number] { width: 72px; }
      .num { display: inline-flex; align-items: center; gap: 6px; }
      .unit { color: #6e7781; font-size: 12px; }
      input.colour { width: 34px; height: 28px; padding: 2px; border: 1px solid #d0d7de; border-radius: 6px; background: #fff; cursor: pointer; }
      .opa { display: inline-flex; align-items: center; gap: 8px; }
      .opa input { width: 140px; accent-color: #2962FF; }
      .opa output { width: 40px; text-align: right; color: #57606a; font-variant-numeric: tabular-nums; }
      .range { display: flex; align-items: center; gap: 8px; margin: 10px 0; }
      .link { font-size: 13px; margin-left: auto; }
      .link:hover { text-decoration: underline; }
      .tfgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
      .tf { display: flex; align-items: center; gap: 6px; padding: 4px 6px; border: 1px solid #eaeef2; border-radius: 6px; cursor: pointer; }
      .tf .tfname { flex: 1; font-variant-numeric: tabular-nums; }
      .tf input.colour { width: 26px; height: 22px; padding: 1px; }

      .pfoot { display: flex; justify-content: space-between; gap: 12px; padding: 12px 18px; border-top: 1px solid #e6e8eb; background: #f6f8fa; }
      .pfoot button { font-size: 13px; padding: 6px 10px; border-radius: 6px; border: 1px solid #d0d7de; background: #fff; color: #1f2328; }
      .pfoot button:hover { background: #f3f4f6; }
    </style>
    <div class="badge" role="toolbar" aria-label="CRT">
      <span class="handle" title="${T.drag}"><span class="dot"></span><span class="label"></span></span>
      <button class="refresh" title="${T.refresh}" aria-label="${T.refresh}">${ICON_REFRESH}</button>
      <button class="gear" title="${T.settings}" aria-label="${T.settings}">${ICON_GEAR}</button>
      <button class="toggle"></button>
    </div>
    <div class="panel" role="dialog" aria-label="${T.title}" hidden>
      <div class="phead"><h2>${T.title}<span class="ver">v${VERSION}</span></h2>
        <button class="close" title="${T.close}" aria-label="${T.close}">${ICON_CLOSE}</button></div>
      <div class="pbody">${panelBody}</div>
      <div class="pfoot"><button class="resetPos">${T.resetPos}</button><button class="resetAll">${T.resetAll}</button></div>
    </div>`;

  const $ = (sel) => root.querySelector(sel);
  const badge = $('.badge'), panel = $('.panel'), dot = $('.dot'), label = $('.label');

  const getKey = (obj, key) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
  function setKey(obj, key, value) {
    const parts = key.split('.');
    const last = parts.pop();
    parts.reduce((o, k) => (o[k] = o[k] || {}), obj)[last] = value;
  }

  function renderPanel() {
    root.querySelectorAll('[data-key]').forEach((el) => {
      const v = getKey(S, el.dataset.key);
      if (el.type === 'checkbox') el.checked = !!v;
      else el.value = v;
      if (el.type === 'range') el.nextElementSibling.textContent = `${v} %`;
    });
    root.querySelectorAll('.row[data-dep]').forEach((r) => r.classList.toggle('off', !S[r.dataset.dep]));
    const on = TIMEFRAMES.filter((t) => S.tfs[t.label]);
    $('.from').value = on.length ? on[0].label : '';
    $('.to').value = on.length ? on[on.length - 1].label : '';
  }

  function renderBadge() {
    const hhmm = state.lastRun ? state.lastRun.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';
    const extras = TIMEFRAMES.filter((t) => S.tfs[t.label]).length;
    const tfs = state.chartTfs.join(', ') + (extras ? ` +${extras}` : '');
    dot.style.background = !S.enabled ? '#bbb' : state.error ? '#F44336' : '#4CAF50';
    label.textContent = S.enabled ? `CRT${tfs ? ` (${tfs})` : ''} · ${state.lastCount} · ${hhmm}` : `CRT · ${T.off}`;
    const tg = $('.toggle');
    tg.textContent = S.enabled ? T.off : T.on;
    tg.title = S.enabled ? T.disable : T.enable;
    badge.title = state.error ? `${T.error}: ${state.error}` : T.tooltip;
  }

  function restartTimer() {
    clearInterval(state.timer);
    state.timer = setInterval(run, S.pollSeconds * 1000);
  }

  // Every control with data-key writes its setting and redraws.
  panel.addEventListener('change', (e) => {
    const el = e.target;
    const key = el.dataset && el.dataset.key;
    if (!key) return;
    let v;
    if (el.type === 'checkbox') v = el.checked;
    else if (el.type === 'color') v = el.value;
    else {
      v = parseInt(el.value, 10);
      if (Number.isNaN(v)) v = getKey(DEFAULTS, key);
      if (el.min !== '' && el.min !== undefined) v = Math.max(Number(el.min), v);
      if (el.max !== '' && el.max !== undefined) v = Math.min(Number(el.max), v);
    }
    setKey(S, key, v);
    if (key === 'pollSeconds') restartTimer();
    applyChange();
  });
  panel.addEventListener('input', (e) => { if (e.target.type === 'range') e.target.nextElementSibling.textContent = `${e.target.value} %`; });

  const applyRange = () => {
    const idx = (v) => TIMEFRAMES.findIndex((t) => t.label === v);
    const from = $('.from').value || $('.to').value, to = $('.to').value || $('.from').value;
    let a = idx(from), b = idx(to); // both empty → -1/-1 → nothing ticked
    if (a > b) [a, b] = [b, a];
    TIMEFRAMES.forEach((t, i) => { S.tfs[t.label] = i >= a && i <= b; });
    applyChange();
  };
  $('.from').addEventListener('change', (e) => { e.stopPropagation(); applyRange(); });
  $('.to').addEventListener('change', (e) => { e.stopPropagation(); applyRange(); });
  $('.noneBtn').addEventListener('click', () => { TIMEFRAMES.forEach((t) => { S.tfs[t.label] = false; }); applyChange(); });
  $('.resetPos').addEventListener('click', () => { S.pos = null; saveSettings(); placeBadge(); placePanel(); });
  $('.resetAll').addEventListener('click', () => {
    const pos = S.pos;
    Object.assign(S, JSON.parse(JSON.stringify(DEFAULTS)), { pos });
    restartTimer();
    applyChange();
  });
  $('.close').addEventListener('click', () => { panel.hidden = true; });
  $('.gear').addEventListener('click', () => { panel.hidden = !panel.hidden; if (!panel.hidden) { renderPanel(); placePanel(); } });
  $('.refresh').addEventListener('click', () => { state.drawn.clear(); run(); });
  $('.toggle').addEventListener('click', () => { S.enabled = !S.enabled; applyChange(); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') panel.hidden = true; });

  // Position & drag
  function clampPos(left, top) {
    const r = badge.getBoundingClientRect();
    return {
      left: Math.max(0, Math.min(window.innerWidth - r.width, left)),
      top: Math.max(0, Math.min(window.innerHeight - r.height, top)),
    };
  }
  function placeBadge() {
    if (S.pos) {
      const p = clampPos(S.pos.left, S.pos.top);
      Object.assign(badge.style, { left: p.left + 'px', top: p.top + 'px', bottom: 'auto' });
    } else {
      Object.assign(badge.style, { left: '92px', top: 'auto', bottom: '44px' });
    }
  }
  function placePanel() {
    if (panel.hidden) return;
    const b = badge.getBoundingClientRect();
    const margin = 8;
    const below = b.top < window.innerHeight / 2;
    const room = below ? window.innerHeight - b.bottom - 6 - margin : b.top - 6 - margin;
    panel.style.maxHeight = Math.max(240, room) + 'px';
    const pw = panel.offsetWidth, ph = panel.offsetHeight;
    const top = below ? b.bottom + 6 : b.top - ph - 6;
    const left = Math.max(margin, Math.min(window.innerWidth - pw - margin, b.left));
    Object.assign(panel.style, { left: left + 'px', top: Math.max(margin, top) + 'px' });
  }

  const handle = $('.handle');
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const r = badge.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    badge.classList.add('dragging');
    handle.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const p = clampPos(ev.clientX - dx, ev.clientY - dy);
      Object.assign(badge.style, { left: p.left + 'px', top: p.top + 'px', bottom: 'auto' });
      placePanel();
    };
    const up = (ev) => {
      handle.releasePointerCapture(ev.pointerId);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      badge.classList.remove('dragging');
      const rr = badge.getBoundingClientRect();
      S.pos = { left: Math.round(rr.left), top: Math.round(rr.top) };
      saveSettings();
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    e.preventDefault();
  });
  const onResize = () => { placeBadge(); placePanel(); };

  /* ───────────────────────── Start ───────────────────────── */
  function start() {
    if (!document.body) return setTimeout(start, 500);
    document.body.appendChild(host);
    placeBadge();
    renderPanel();
    renderBadge();
    window.addEventListener('resize', onResize);
    run();
    restartTimer();
  }

  window.__crtTradesea = {
    stop() {
      clearInterval(state.timer);
      window.removeEventListener('resize', onResize);
      for (const [subj, cb] of state.subs) { try { subj.unsubscribe(null, cb); } catch (e) { /* ignore */ } }
      host.remove();
    },
    run, state, settings: S,
  };

  start();
})();
