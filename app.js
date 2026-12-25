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
    return o;
  }
  function update() {
    var o = data(), json = JSON.stringify(o);
    $('preview').setAttribute('data-hours', json); $('preview').style.cssText = ''; OpenBadge.render($('preview'));
    var src = location.protocol === 'https:' ? location.origin + location.pathname.replace(/index\.html$/, '') + 'badge.js' : 'https://itsmefaijas.github.io/business-hours-badge/badge.js';
    $('code').value = "<span class=\"open-badge\" data-hours='" + json.replace(/'/g, '&#39;') + "'></span>\n<script src=\"" + src + "\" defer></script>";
  }
  $('tz').onchange = $('lang').onchange = update;
  $('copy').onclick = function () { navigator.clipboard.writeText($('code').value); };
  update();
})();
