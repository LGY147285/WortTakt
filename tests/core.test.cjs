const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../src/core');
const books = require('../data/words'),
  texts = require('../data/articles');
const words = books.flatMap((b) => Core.decode(b));
const lines = texts.flatMap((b) => Core.decode(b, true));
const entries = words.concat(lines);
const sample = (rows) => Core.decode({ id: 'set', title: '示例', rows });
test('all books and sentences have stable identifiers, meanings and examples', () => {
  assert.equal(books.length, 6);
  assert.equal(words.length, 240);
  assert.equal(texts.length, 12);
  assert.equal(lines.length, 62);
  assert.equal(new Set(entries.map((w) => w.id)).size, entries.length);
  assert.equal(new Set(words.map((w) => w.de)).size, words.length);
  for (const w of words) {
    assert.ok(w.zh && w.example && w.translation, w.id);
    assert.ok(!w.art || /^[A-ZÄÖÜ]/u.test(w.stem), w.id);
    assert.ok(!w.plural || (w.art && /^[A-ZÄÖÜ]/u.test(w.plural)), w.id);
  }
  for (const w of lines) assert.ok(w.zh && w.article);
});
test('case, spaces, NFC, sharp s and umlauts are checked separately', () => {
  assert.equal(Core.compare('der apfel', 'der Apfel').wrong, 4);
  assert.ok(Core.compare('der apfel', 'der Apfel', false).done);
  assert.equal(Core.compare('Strasse', 'Straße').wrong, 4);
  assert.ok(Core.compare('A\u0308pfel', 'Äpfel').done);
  assert.equal(Core.compare('Äp', 'Äpfel').wrong, -1);
  assert.equal(Core.compare('Äp', 'Äpfel').done, false);
  assert.equal(Core.compare('Öl ', 'Öl').wrong, 2);
});
test('six exercise types, no invented plurals or articles', () => {
  const [w, b, milk] = words;
  assert.equal(Core.answer(w, 'copy'), 'der Apfel');
  assert.equal(Core.answer(w, 'audio', true), 'Apfel');
  assert.equal(Core.answer(w, 'recall', true), 'Apfel');
  assert.equal(Core.answer(w, 'gender', true), 'der');
  assert.equal(Core.answer(w, 'plural', true), 'die Äpfel');
  assert.equal(Core.answer(b, 'gender'), 'das');
  assert.ok(!Core.eligible(milk, 'plural'));
  assert.ok(
    !Core.eligible(
      words.find((w) => w.de === 'die Eltern'),
      'gender'
    )
  );
  assert.ok(
    !Core.eligible(
      words.find((w) => w.de === 'lernen'),
      'plural'
    )
  );
  for (const mode of Object.keys(Core.modes)) {
    for (const w of words.filter((w) => Core.eligible(w, mode))) {
      const key = Core.answer(w, mode);
      assert.ok(key && key === key.trim());
    }
  }
});
test('TSV, pipe, two-column and full records including a German-only sentence', () => {
  const items = sample('der Baum|die Bäume|树|Der Baum wächst.|树在生长。\r\nlesen\t动词\t读\nrot|红色');
  assert.equal(items[0].plural, 'Bäume');
  assert.equal(items[1].zh, '读');
  assert.equal(items[2].de, 'rot');
  assert.equal(Core.decode({ id: 'text', title: 'Text', rows: 'Hallo!' }, true)[0].zh, '');
  assert.throws(() => sample('bad'), /第 1 行/);
  assert.throws(() => sample('a|甲\na|乙'), /第 2 行/);
  assert.throws(() => sample('a|b|c|d'), /列数/);
  assert.throws(() => sample(''), /1 至/);
});
test('date intervals survive month, year, leap day and DST transitions', () => {
  assert.equal(Core.offset('2026-12-31', 1), '2027-01-01');
  assert.equal(Core.offset('2028-02-28', 1), '2028-02-29');
  assert.equal(Core.offset('2026-03-08', -1), '2026-03-07');
  assert.equal(Core.offset('2026-11-01', 1), '2026-11-02');
});
test('spacing increases once per day and restarts after a lapse', () => {
  let s = Core.grade(null, true, '2026-01-01');
  s = Core.grade(s, true, '2026-01-01');
  assert.equal(s.step, 1);
  assert.equal(s.due, '2026-01-02');
  for (const days of [3, 7, 14, 30, 30]) {
    const prior = s.due;
    s = Core.grade(s, true, prior);
    assert.equal(s.due, Core.offset(prior, days));
  }
  s = Core.grade(s, false, s.due);
  assert.equal(s.step, 0);
  assert.equal(s.due, s.last);
  assert.equal(s.wrong, true);
  assert.equal(s.misses, 1);
  s = Core.grade(s, true, s.last);
  assert.equal(s.step, 1);
  assert.equal(s.wrong, false);
});
test('backup roundtrip restores custom books, timers, both sessions and history', () => {
  const d = Core.initial();
  d.custom = [
    {
      id: 'user_1',
      title: '我的词',
      rows: 'der Mond|Monde|月亮',
      level: '自建',
      article: false,
      zh: '',
    },
  ];
  const w = Core.decode(d.custom[0])[0];
  d.word = Core.session(w.book, 'gender', [w]);
  d.text = Core.session(lines[0].book, 'copy', lines.slice(0, 3));
  d.text.at = 1;
  d.text.seconds = 10;
  d.text.grades[lines[0].id] = 'pass';
  d.stats[w.id] = Core.grade(null, false, '2026-11-01');
  d.saved = [w.id];
  d.last = 'text';
  d.days['2026-11-01'] = { right: 0, total: 1, seconds: 5, words: [w.id] };
  assert.deepEqual(Core.restore(JSON.parse(JSON.stringify(d)), entries), d);
});
test('invalid backup does not execute any commands, unknown items cannot be restored', () => {
  assert.throws(() => Core.restore({ version: 2 }, entries));
  const d = Core.initial();
  d.saved = ['missing'];
  d.word = Core.session(words[0].book, 'copy', [words[0]]);
  d.word.at = 19;
  const fixed = Core.restore(d, entries);
  assert.deepEqual(fixed.saved, []);
  assert.equal(fixed.word, null);
  d.days['bad'] = {};
  assert.throws(() => Core.restore(d, entries), /统计/);
});
