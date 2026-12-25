/*
 * Business hours badge. Add to any page:
 *   <span class="open-badge" data-hours='{"tz":"Asia/Muscat","week":{"0":[["09:00","22:00"]]}}'></span>
 *   <script src="https://itsmefaijas.github.io/business-hours-badge/badge.js" defer></script>
 * Days: 0 = Sunday ... 6 = Saturday. Blocks may run past midnight (["20:00","02:00"]).
 * Optional: "special":[{"from":"YYYY-MM-DD","to":"YYYY-MM-DD","week":{...}}], "closed":["YYYY-MM-DD"], "lang":"ar".
 */
(function (root) {
  'use strict';
  var DAY = 86400000;
  function mins(t) { var p = String(t).split(':'); return +p[0] * 60 + +p[1]; }
  /** Wall-clock date and minute-of-day in a time zone. */
  function local(ms, tz) {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' })
      .formatToParts(new Date(ms)).forEach(function (p) { parts[p.type] = p.value; });
    var date = parts.year + '-' + parts.month + '-' + parts.day;
    return { date: date, dow: new Date(date + 'T00:00:00Z').getUTCDay(), minute: (+parts.hour % 24) * 60 + +parts.minute };
  }
  function addDays(date, n) { return new Date(Date.parse(date + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10); }
  function blocksFor(s, date) {
    if ((s.closed || []).indexOf(date) !== -1) return [];
    var week = s.week || {};
    (s.special || []).forEach(function (sp) { if (date >= sp.from && date <= sp.to) week = sp.week; });
    var dow = new Date(date + 'T00:00:00Z').getUTCDay();
    return (week[dow] || []).map(function (b) { var a = mins(b[0]), e = mins(b[1]); return [a, e <= a ? e + 1440 : e]; });
  }
  /** -> { open, closesAt (HH:MM), opensAt: { date, time, inDays } } */
  function status(s, ms) {
    var tz = s.tz || 'Asia/Muscat', now = local(ms, tz), out = { open: false };
    // today's blocks, and yesterday's blocks that run past midnight
    var cand = blocksFor(s, now.date).map(function (b) { return [b[0], b[1]]; })
      .concat(blocksFor(s, addDays(now.date, -1)).filter(function (b) { return b[1] > 1440; }).map(function (b) { return [b[0] - 1440, b[1] - 1440]; }));
    cand.forEach(function (b) { if (now.minute >= b[0] && now.minute < b[1]) { out.open = true; out.closesAt = hhmm(b[1] % 1440); } });
    if (out.open) return out;
    for (var d = 0; d <= 14; d++) {
      var date = addDays(now.date, d), bs = blocksFor(s, date).sort(function (a, b) { return a[0] - b[0]; });
      for (var i = 0; i < bs.length; i++) if (d > 0 || bs[i][0] > now.minute) { out.opensAt = { date: date, time: hhmm(bs[i][0]), inDays: d }; return out; }
    }
    return out;
  }
  function hhmm(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function nice(t, lang) {
    var p = t.split(':'), h = +p[0], ap = h >= 12 ? (lang === 'ar' ? 'م' : 'PM') : (lang === 'ar' ? 'ص' : 'AM');
    return ((h + 11) % 12 + 1) + (p[1] !== '00' ? ':' + p[1] : '') + ' ' + ap;
  }
  var WD = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] };
  function text(st, lang) {
    var ar = lang === 'ar';
    if (st.open) return (ar ? 'مفتوح الآن · يغلق ' : 'Open now · closes ') + nice(st.closesAt, lang);
    if (!st.opensAt) return ar ? 'مغلق' : 'Closed';
    var when = st.opensAt.inDays === 0 ? '' : st.opensAt.inDays === 1 ? (ar ? 'غدًا ' : 'tomorrow ') : WD[ar ? 'ar' : 'en'][new Date(st.opensAt.date + 'T00:00:00Z').getUTCDay()] + ' ';
    return (ar ? 'مغلق · يفتح ' : 'Closed · opens ') + when + nice(st.opensAt.time, lang);
  }
  function render(el) {
    var s; try { s = JSON.parse(el.getAttribute('data-hours')); } catch (_) { el.textContent = 'Bad hours data'; return; }
    var lang = s.lang || el.getAttribute('lang') || 'en', st = status(s, Date.now());
    el.textContent = text(st, lang);
    if (lang === 'ar') el.dir = 'rtl';
    el.setAttribute('data-open', st.open ? 'true' : 'false');
    if (!el.hasAttribute('data-plain')) el.style.cssText += ';display:inline-block;padding:.35em .8em;border-radius:999px;font:600 14px/1.2 system-ui,sans-serif;color:#fff;background:' + (st.open ? '#1b7f3b' : '#a12a2a');
  }
  function all() { (root.document ? root.document.querySelectorAll('.open-badge') : []).forEach(render); }
  var api = { status: status, text: text, local: local, render: render, refresh: all };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.OpenBadge = api;
    if (root.document) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all(); setInterval(all, 60000); }
  }
})(typeof self !== 'undefined' ? self : this);
