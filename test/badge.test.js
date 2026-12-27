const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../badge.js');
const S = { tz: 'Asia/Muscat', week: { 0: [['09:00', '13:00'], ['16:00', '22:00']], 4: [['16:00', '02:00']], 5: [], 6: [['10:00', '20:00']] } };
const at = (iso) => Date.parse(iso); // UTC; Muscat is UTC+4

test('local time in the shop time zone', () => {
  const l = B.local(at('2027-01-03T05:30:00Z'), 'Asia/Muscat');
  assert.deepEqual(l, { date: '2027-01-03', dow: 0, minute: 9 * 60 + 30 });
});

test('open and closed with a split day', () => {
  assert.deepEqual(B.status(S, at('2027-01-03T06:00:00Z')), { open: true, closesAt: '13:00' }); // Sun 10:00
  const mid = B.status(S, at('2027-01-03T10:00:00Z')); // Sun 14:00
  assert.equal(mid.open, false); assert.deepEqual(mid.opensAt, { date: '2027-01-03', time: '16:00', inDays: 0 });
  assert.equal(B.text(mid, 'en'), 'Closed · opens 4 PM');
});

test('overnight block runs into the next day', () => {
  assert.deepEqual(B.status(S, at('2027-01-07T21:00:00Z')), { open: true, closesAt: '02:00' }); // Fri 01:00, from Thu block
  const fri = B.status(S, at('2027-01-07T23:00:00Z')); // Fri 03:00
  assert.equal(fri.open, false);
  assert.equal(fri.opensAt.date, '2027-01-09'); // Saturday 10:00
});

test('closed dates and special weeks', () => {
  const s2 = Object.assign({}, S, { closed: ['2027-01-03'] });
  assert.equal(B.status(s2, at('2027-01-03T06:00:00Z')).open, false);
  const s3 = Object.assign({}, S, { special: [{ from: '2027-02-08', to: '2027-03-09', week: { 0: [['20:00', '01:00']] } }] });
  assert.equal(B.status(s3, at('2027-02-14T06:00:00Z')).open, false);
  assert.equal(B.status(s3, at('2027-02-14T17:00:00Z')).open, true);
});

test('arabic text', () => {
  assert.equal(B.text({ open: true, closesAt: '22:00' }, 'ar'), 'مفتوح الآن · يغلق 10 م');
  assert.equal(B.text({ open: false }, 'en'), 'Closed');
});

test('closing soon within 30 minutes', () => {
  const st = B.status(S, at('2027-01-03T08:40:00Z')); // Sun 12:40, closes 13:00
  assert.equal(st.soon, true);
  assert.equal(B.text(st, 'en'), 'Closing soon · 1 PM');
  assert.equal(B.status(Object.assign({}, S, { soonMinutes: 0 }), at('2027-01-03T08:40:00Z')).soon, undefined);
});

test('weekly table rows start Saturday and mark today', () => {
  const rows = B.week(S, at('2027-01-03T06:00:00Z')); // Sunday
  assert.equal(rows.length, 7);
  assert.equal(rows[0].dow, 6);
  assert.equal(rows.find(r => r.today).dow, 0);
  assert.deepEqual(rows.find(r => r.dow === 4).blocks, [['16:00', '02:00']]);
  assert.deepEqual(rows.find(r => r.dow === 5).blocks, []);
});

test('schema.org opening hours', () => {
  const sc = B.schema({ week: { 0: [['09:00', '13:00'], ['16:00', '22:00']] } });
  assert.equal(sc.length, 2);
  assert.equal(sc[0].dayOfWeek, 'https://schema.org/Sunday');
});
