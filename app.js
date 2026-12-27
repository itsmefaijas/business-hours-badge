(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ORDER = [6, 0, 1, 2, 3, 4, 5];
  var def = { 0: [['09:00', '13:00'], ['16:00', '22:00']], 1: [['09:00', '13:00'], ['16:00', '22:00']], 2: [['09:00', '13:00'], ['16:00', '22:00']], 3: [['09:00', '13:00'], ['16:00', '22:00']], 4: [['09:00', '13:00'], ['16:00', '23:00']], 5: [['16:00', '23:00']], 6: [['10:00', '22:00']] };
  ORDER.forEach(function (d) {
    var row = document.createElement('div'); row.className = 'day';
    var lab = document.createElement('b'); lab.textContent = NAMES[d]; row.appendChild(lab);
    for (var i = 0; i < 4; i++) {
      var inp = document.createElement('input'); inp.type = 'time'; inp.id = 'd' + d + '_' + i; inp.setAttribute('aria-label', NAMES[d] + ' ' + ['opens', 'closes', 'opens again', 'closes'][i]);
      var b = def[d][Math.floor(i / 2)]; if (b) inp.value = b[i % 2];
      inp.addEventListener('input', update); row.appendChild(inp);
    }
    $('days').appendChild(row);
  });
  function data() {
    var week = {};
    for (var d = 0; d < 7; d++) {
      var bl = [];
      for (var k = 0; k < 2; k++) { var a = $('d' + d + '_' + (k * 2)).value, e = $('d' + d + '_' + (k * 2 + 1)).value; if (a && e) bl.push([a, e]); }
      if (bl.length) week[d] = bl;
    }
    var o = { tz: $('tz').value, week: week }; if ($('lang').value === 'ar') o.lang = 'ar';
    var closed = $('closed').value.split(/[,\s]+/).filter(function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x); });
    if (closed.length) o.closed = closed;
    if ($('spFrom').value && $('spTo').value && $('spOpen').value && $('spClose').value && $('spTo').value >= $('spFrom').value) {
      var sw = {}; for (var dd = 0; dd < 7; dd++) sw[dd] = [[$('spOpen').value, $('spClose').value]];
      o.special = [{ from: $('spFrom').value, to: $('spTo').value, week: sw }];
    }
    return o;
  }
  function update() {
    var o = data(), json = JSON.stringify(o);
    $('preview').setAttribute('data-hours', json); $('preview').style.cssText = ''; OpenBadge.render($('preview'));
    var src = location.protocol === 'https:' ? location.origin + location.pathname.replace(/index\.html$/, '') + 'badge.js' : 'https://itsmefaijas.github.io/business-hours-badge/badge.js';
    $('code').value = "<span class=\"open-badge\" data-hours='" + json.replace(/'/g, '&#39;') + "'></span>\n<script src=\"" + src + "\" defer></script>";
    $('tablePreview').setAttribute('data-hours', json); OpenBadge.renderTable($('tablePreview'));
    $('tableCode').value = "<div class=\"open-hours\" data-hours='" + json.replace(/'/g, '&#39;') + "'></div>\n<script src=\"" + src + "\" defer></script>";
    var ld = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'Your business name', openingHoursSpecification: OpenBadge.schema(o) };
    $('schema').value = '<script type="application/ld+json">\n' + JSON.stringify(ld, null, 2).replace(/</g, '\\u003c') + '\n</script>';
    try { localStorage.setItem('ohb', JSON.stringify(o)); } catch (_) {}
  }
  function copy(id, note) { navigator.clipboard.writeText($(id).value).then(function () { $('msg').textContent = note; }); }
  $('copyTable').onclick = function () { copy('tableCode', 'Table code copied.'); };
  $('copySchema').onclick = function () { copy('schema', 'Copied. Change "Your business name" to your real name.'); };
  $('copyFirst').onclick = function () {
    for (var d = 0; d < 7; d++) for (var i = 0; i < 4; i++) $('d' + d + '_' + i).value = $('d6_' + i).value;
    update();
  };
  ['closed', 'spFrom', 'spTo', 'spOpen', 'spClose'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  try {
    var saved = JSON.parse(localStorage.getItem('ohb') || 'null');
    if (saved && saved.week) {
      for (var d0 = 0; d0 < 7; d0++) for (var k0 = 0; k0 < 4; k0++) { var b0 = (saved.week[d0] || [])[Math.floor(k0 / 2)]; $('d' + d0 + '_' + k0).value = b0 ? b0[k0 % 2] : ''; }
      if (saved.tz) $('tz').value = saved.tz; if (saved.lang) $('lang').value = saved.lang;
      if (saved.closed) $('closed').value = saved.closed.join(', ');
      if (saved.special && saved.special[0]) { var sp = saved.special[0]; $('spFrom').value = sp.from; $('spTo').value = sp.to; var w0 = sp.week[0] && sp.week[0][0]; if (w0) { $('spOpen').value = w0[0]; $('spClose').value = w0[1]; } }
    }
  } catch (_) {}
  $('tz').onchange = $('lang').onchange = update;
  $('copy').onclick = function () { copy('code', 'Badge code copied.'); };
  update();
})();
