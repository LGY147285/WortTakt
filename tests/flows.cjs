// Optional integration suite. No real browser or network calls.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { readFileSync } = require('node:fs');
const html = readFileSync(require('node:path').resolve(__dirname, '../dist/WortTakt.html'), 'utf8');
function fixture(t, backup) {
  const errors = [],
    spoken = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    url: 'https://worttakt.invalid/',
    beforeParse(w) {
      w.addEventListener('error', (e) => {
        errors.push(e.message);
        e.preventDefault();
      });
      w.scrollTo = () => {};
      w.matchMedia = () => ({ matches: true });
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
      };
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false;
      };
      w.SpeechSynthesisUtterance = class {
        constructor(s) {
          this.text = s;
        }
      };
      w.speechSynthesis = {
        getVoices: () => [{ lang: 'de-DE', localService: true }],
        cancel() {},
        speak(u) {
          spoken.push(u.text);
        },
      };
      if (backup) w.localStorage.setItem('worttakt-v1', JSON.stringify(backup));
    },
  });
  const w = dom.window,
    $ = (s) => w.document.querySelector(s);
  t.after(() => {
    w.close();
    assert.deepEqual(errors, []);
  });
  const click = (act, val) => {
    const selector =
      '[data-action="' + act + '"]' + (val !== undefined ? '[data-val="' + val + '"]' : '');
    const b = $(selector);
    assert.ok(b, selector + ' missing');
    b.click();
  };
  const type = (value, selector = '#entry') => {
    const field = $(selector);
    assert.ok(field, selector);
    field.value = value;
    field.dispatchEvent(new w.Event('input', { bubbles: true }));
  };
  const key = (code) =>
    $('#entry').dispatchEvent(new w.KeyboardEvent('keydown', { bubbles: true, key: code }));
  const state = () => JSON.parse(w.localStorage.getItem('worttakt-v1'));
  return { w, $, click, key, type, state, spoken };
}
test('standalone build is self-contained and renders the active word and illustrations', (t) => {
  const { $, state } = fixture(t);
  assert.equal($('script[src],link[rel=stylesheet],img[src]'), null);
  assert.ok($('.city.left') && $('.city.right'));
  assert.equal($('#letters').textContent, 'der Apfel');
  assert.equal($('.plural b').textContent, 'die Äpfel');
  assert.equal(state().word.ids.length, 20);
});
test('a wrong character, correction, skip, reload, favorite and due review', (t) => {
  const { $, click, key, type, state } = fixture(t);
  click('star');
  type('der a');
  assert.equal($('.bad').textContent, 'a');
  type('der Apfel');
  key('Enter');
  assert.equal($('#letters').textContent, 'das Brot');
  key('ArrowRight');
  assert.equal($('#letters').textContent, 'die Milch');
  assert.equal(state().stats['alltag:der Apfel'].misses, 1);
  const f = fixture(t, state());
  assert.equal(f.$('#letters').textContent, 'die Milch');
  f.click('go', 'notebook');
  assert.equal(f.$('#found').querySelectorAll('.row').length, 2);
  f.click('tab', 'saved');
  assert.equal(f.$('#found').querySelectorAll('.row').length, 1);
  f.click('tab', 'due');
  f.click('review');
  assert.equal(f.state().word.mode, 'recall');
  f.type('der Apfel');
  f.key('Enter');
  assert.equal(f.state().stats['alltag:der Apfel'].wrong, false);
});
test('gender distractor and plural keys preserve mistakes', (t) => {
  const { $, click, key, type, state } = fixture(t);
  click('mode', 'gender');
  click('choose', 'die');
  assert.ok($('#feedback').textContent.includes('不对'));
  click('choose', 'der');
  key('Enter');
  assert.equal(state().stats['alltag:der Apfel'].wrong, true);
  click('mode', 'plural');
  type('die ');
  click('caps');
  click('char', 'Ä');
  assert.equal($('#entry').value, 'die Ä');
  type('die Äpfel');
  key('Enter');
  assert.equal(state().word.at, 1);
  assert.equal(state().word.ids.length, 17);
});
test('audio and recall hide the German prompt, help is recorded', (t) => {
  const { $, spoken, click, type, key, state } = fixture(t);
  click('mode', 'audio');
  assert.equal(spoken.at(-1), 'der Apfel');
  assert.ok(!$('#stage').textContent.includes('Apfel'));
  type('der Apfel');
  key('Enter');
  click('mode', 'recall');
  assert.equal($('.question').textContent, '面包');
  click('hint');
  assert.equal($('#letters').textContent, 'das Brot');
  type('das Brot');
  key('Enter');
  assert.ok(state().stats['alltag:das Brot'].wrong);
});
test('finish a group and repeat missed items only', (t) => {
  const { $, click, key, type, state } = fixture(t);
  click('skip');
  for (let i = 1; i < 20; i++) {
    type($('#entry').getAttribute('aria-label'));
    key('Enter');
  }
  assert.equal(state().word.finished, true);
  assert.ok($('.result').textContent.includes('一次答对 19'));
  click('again');
  assert.equal(state().word.ids.length, 1);
  type('der Apfel');
  key('Enter');
  assert.equal(state().word.finished, true);
  assert.ok(!$('[data-action="again"]'));
  click('go', 'stats');
  assert.ok($('.pagehead p').textContent.includes('21'));
});
test('article library and line-by-line practice are separate from vocabulary', (t) => {
  const { $, click, key, type, state } = fixture(t);
  click('go', 'text');
  click('switch');
  click('article', 'optik');
  click('outline');
  assert.equal($('#modal').querySelectorAll('.row').length, 5);
  click('close');
  type('Im Labor untersuchen wir eine Sammellinse.');
  key('Enter');
  assert.equal(state().text.at, 1);
  click('go', 'word');
  assert.equal(state().word.at, 0);
  click('go', 'text');
  assert.ok($('#letters').textContent.startsWith('Das Licht'));
});
test('custom book and article, Unicode search, escaping, mastery and single-item practice', (t) => {
  const { $, click, type, state } = fixture(t);
  click('go', 'library');
  click('import', 'word');
  type('新书', '#booktitle');
  type('der Baum|Bäume|树\nrot|<img src=x>', '#rows');
  click('savebook');
  assert.equal($('#letters').textContent, 'der Baum');
  click('go', 'library');
  type('Bäume', '#search');
  assert.ok($('#found').textContent.includes('der Baum'));
  click('master');
  assert.equal(state().mastered.length, 1);
  type('<img', '#search');
  assert.ok(!$('#found img'));
  assert.ok($('#found').textContent.includes('<img'));
  click('single');
  assert.equal(state().word.ids.length, 1);
  click('go', 'text');
  click('switch');
  click('import', 'text');
  type('我的句子', '#booktitle');
  type('Hallo!|你好！', '#rows');
  click('savebook');
  assert.equal($('#letters').textContent, 'Hallo!');
  assert.equal(state().custom.length, 2);
  const f = fixture(t, state());
  assert.equal(f.$('#letters').textContent, 'Hallo!');
});
test('settings and unit picker, focus and dark theme', (t) => {
  const { $, w, click, state } = fixture(t);
  click('dark');
  click('focus');
  assert.ok($('body').classList.contains('focus'));
  click('focus');
  click('settings');
  $('[data-option="omit"]').click();
  click('close');
  assert.equal($('#letters').textContent, 'Apfel');
  click('group');
  click('pick', 'alltag|1|copy|0');
  assert.equal($('#letters').textContent, 'essen');
  click('go', 'stats');
  click('tab', 'due');
  assert.equal(state().options.dark, true);
  assert.ok(w.document.documentElement.classList.contains('dark'));
});
test('auto advance operates once and is cancelled on route changes', async (t) => {
  const { $, type, click, state } = fixture(t);
  type('der Apfel');
  await new Promise((r) => setTimeout(r, 710));
  assert.equal($('#letters').textContent, 'das Brot');
  type('das Brot');
  click('go', 'stats');
  await new Promise((r) => setTimeout(r, 710));
  assert.equal(state().word.at, 1);
});
test('multiple choice hides the meaning and supports digits, hints and a retry', (t) => {
  const { $, key, click, state } = fixture(t);
  click('mode', 'quiz');
  const opts = Array.from($('.quizoptions').querySelectorAll('button'));
  assert.equal(opts.length, 4);
  const i = opts.findIndex((b) => b.textContent.includes('苹果'));
  const j = (i + 1) % 4;
  key(String(j + 1));
  assert.ok(opts[j].disabled);
  key(String(i + 1));
  assert.ok(opts[i].classList.contains('correctChoice'));
  key('Enter');
  assert.ok(state().stats['alltag:der Apfel'].wrong);
  click('hint');
  assert.ok($('.correctChoice').textContent.includes('面包'));
  click('go', 'text');
  assert.ok(!$('[data-val="quiz"]'));
});
test('German-specific error messages and completing with space', (t) => {
  const { $, key, type, state } = fixture(t);
  type('der apfel');
  assert.match($('#feedback').textContent, /名词首字母/);
  type('derA');
  assert.match($('#feedback').textContent, /空格/);
  type('der Apfel');
  key(' ');
  assert.equal(state().word.at, 1);
});
test('IME composition is not graded before compositionend', (t) => {
  const { $, w, type, state, key } = fixture(t);
  $('#entry').dispatchEvent(new w.Event('compositionstart', { bubbles: true }));
  type('错');
  assert.equal(state().word.dirty, false);
  type('der Apfel');
  $('#entry').dispatchEvent(new w.Event('compositionend', { bubbles: true }));
  key('Enter');
  assert.equal(state().stats['alltag:der Apfel'].wrong, false);
});
