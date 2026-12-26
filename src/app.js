'use strict';
(() => {
  const $ = (s) => document.querySelector(s);
  const app = $('#app'),
    modal = $('#modal');
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const icon = (name, size = 19) =>
    `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">${icons[name] || ''}</svg>`;
  const btn = (act, body, cls = '', title = '', value = '', attr = '') =>
    `<button type="button" class="${cls}" data-action="${act}" data-val="${esc(value)}" ${title ? 'title="' + esc(title) + '" aria-label="' + esc(title) + '"' : ''} ${attr}>${body}</button>`;
  const ib = (act, name, title, val = '', cls = '', size = 20) =>
    btn(act, icon(name, size), 'ib ' + cls, title, val);
  const pad = (n) => String(n).padStart(2, '0');
  const time = (s) => pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  const ratio = (n, d) => (d ? Math.round((n / d) * 100) + '%' : '—');
  const today = () => Core.dateKey();
  const storeKey = 'worttakt-v1';
  const filters = {
    wrong: '错词',
    saved: '收藏',
    due: '到期复习',
    mastered: '已掌握',
    retry: '本轮重练',
    single: '单独练习',
  };
  const baseBooks = WORDBOOKS.map((b) => ({ ...b, article: false }));
  const baseTexts = ARTICLES.map((b) => ({ ...b, article: true }));
  const base = [...baseBooks, ...baseTexts].flatMap((b) => Core.decode(b, b.article));
  let data = Core.initial(),
    books,
    texts,
    words,
    all,
    page,
    active,
    standalone = false;
  let current,
    typed = '',
    caps = false,
    advanceTimer,
    toastTimer,
    touched = 0,
    composing = false,
    audioCtx;
  let lastWarning = '',
    warnRead = false,
    saveBlocked = false;
  let quizId = '',
    choices = [];
  let tab = 'wrong',
    scope = 'all',
    query = '',
    selectedBook = '',
    importArticle = false,
    pendingBackup;
  const logo = `<svg width="39" height="39" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#2855f5" rx="11"/><path d="M8 15l6 15 6-13 6 13 6-15M16 9h.1m7.8 0h.1" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg><span>Wort<b>Takt</b></span>`;
  function toast(s, ms = 2400) {
    clearTimeout(toastTimer);
    $('#toast').textContent = s;
    $('#toast').classList.add('visible');
    toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), ms);
  }
  function persist() {
    if (saveBlocked) return;
    try {
      localStorage.setItem(storeKey, JSON.stringify(data));
    } catch {
      if (!lastWarning) {
        lastWarning = '本地存储不可用或空间已满，请在设置中导出备份。';
        toast(lastWarning, 6000);
      }
    }
  }
  function catalog() {
    books = [...baseBooks, ...data.custom.filter((b) => !b.article)];
    texts = [...baseTexts, ...data.custom.filter((b) => b.article)];
    const entries = [...base, ...data.custom.flatMap((b) => Core.decode(b, b.article))];
    words = entries.filter((w) => !w.article);
    all = new Map(entries.map((w) => [w.id, w]));
  }
  function streak() {
    let d = today(),
      n = 0;
    if (!data.days[d]?.total) d = Core.offset(d, -1);
    while (data.days[d]?.total) {
      n++;
      d = Core.offset(d, -1);
    }
    return n;
  }
  function top() {
    const nav = [
      ['word', 'Keyboard', '单词练习'],
      ['text', 'BookOpenText', '文章练习'],
      ['library', 'LibraryBig', '词库'],
      ['notebook', 'BookMarked', '生词本'],
      ['stats', 'ChartNoAxesColumn', '学习统计'],
    ];
    document.documentElement.classList.toggle('dark', data.options.dark);
    document.body.classList.toggle('focus', standalone);
    $('#top').innerHTML =
      btn('go', logo, 'logo', 'WortTakt 首页', 'word') +
      '<nav>' +
      nav
        .map(([id, i, label]) => btn('go', icon(i) + label, page === id ? 'active' : '', '', id))
        .join('') +
      '</nav>' +
      `<div class="tools">${btn('go', '<svg width="21" height="24" viewBox="0 0 24 26" aria-hidden="true"><path fill="#ff8a36" d="M14 1c1 6-5 7-3 12 3-1 5-4 6-7 9 9 4 19-5 19C3 25-1 16 6 9c0 2 0 4 1 5C7 8 13 7 14 1Z"/><path fill="#ffcf5b" d="M14 14c-1 4-5 3-5 7 0 5 8 5 8 0 0-3-2-6-3-7Z"/></svg><strong>' + streak() + '</strong> 天', 'fire', '连续练习天数', 'stats')}<em></em>
    ${ib('dark', data.options.dark ? 'Sun' : 'Moon', '切换明暗主题')}${ib('settings', 'Settings', '练习设置')}</div>`;
  }
  function listFor(filter) {
    if (filter === 'wrong') return words.filter((w) => data.stats[w.id]?.wrong);
    if (filter === 'due')
      return words
        .filter((w) => data.stats[w.id]?.due <= today() && !data.mastered.includes(w.id))
        .sort((a, b) => data.stats[a.id].due.localeCompare(data.stats[b.id].due));
    return data[filter].map((id) => all.get(id)).filter((w) => w && !w.article);
  }
  function groups(book, mode) {
    const items = words.filter((w) => w.book === book && Core.eligible(w, mode));
    return Array.from({ length: Math.ceil(items.length / 20) }, (_, i) =>
      items.slice(i * 20, i * 20 + 20)
    );
  }
  function pick(book, mode = 'copy', group = 0, force = false) {
    const gt = groups(book, mode);
    if (!gt.length) {
      toast('这个词库没有适合该模式的名词');
      return;
    }
    if (!gt[group]) group = 0;
    const items = gt[group].filter((w) => force || !data.mastered.includes(w.id));
    if (!items.length) {
      toast('这组词已全部掌握，可以在生词本里重新练习');
      return;
    }
    start(Core.session(book, mode, items, group));
  }
  function start(s, text = false) {
    const type = text ? 'text' : 'word';
    data[type] = s;
    go(type);
  }
  function article(id, mode = 'copy') {
    start(
      Core.session(
        id,
        mode,
        [...all.values()].filter((w) => w.book === id)
      ),
      true
    );
  }
  function practice() {
    return (page === 'word' || page === 'text') && active && !active.finished;
  }
  function cancel() {
    clearTimeout(advanceTimer);
    touched = 0;
    typed = '';
    caps = false;
    composing = false;
    window.speechSynthesis?.cancel();
  }
  function go(dest) {
    closeDialog(false);
    cancel();
    if (dest !== page) {
      standalone = false;
      query = '';
      scope = 'all';
      selectedBook = '';
    }
    page = dest;
    if (dest === 'word' || dest === 'text') {
      data.last = dest;
      active = data[dest];
      if (!active) return dest === 'word' ? pick(books[0].id, 'copy', 0, true) : article(texts[0].id);
    }
    top();
    persist();
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function render() {
    if (page === 'library') return library();
    if (page === 'notebook') return notebook();
    if (page === 'stats') return stats();
    if (active.finished) return report();
    showPrompt();
  }
  function speak(text, slow = false) {
    if (!text) return;
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return toast('浏览器不支持朗读，可改用跟打或默写。');
    const voices = synth.getVoices(),
      german = voices.filter((v) => /^de([-_]|$)/i.test(v.lang));
    if (voices.length && !german.length)
      return toast('未找到德语语音，请在系统中安装德语声音或使用其他浏览器。', 4200);
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    u.rate = slow ? 0.62 : data.options.speed;
    const v =
      german.find((v) => v.localService && /^de[-_]DE/i.test(v.lang)) ||
      german.find((v) => v.localService) ||
      german[0];
    if (v) u.voice = v;
    u.onerror = (e) => {
      if (!['interrupted', 'canceled'].includes(e.error) && !warnRead) {
        toast('未能朗读，请检查德语语音并点击喇叭重试。', 4000);
        warnRead = true;
      }
    };
    synth.speak(u);
  }
  function keySound(bad) {
    if (!data.options.click) return;
    try {
      audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator(),
        g = audioCtx.createGain(),
        t = audioCtx.currentTime;
      osc.frequency.value = bad ? 155 : 660;
      osc.type = 'triangle';
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(g).connect(audioCtx.destination);
      osc.start();
      osc.stop(t + 0.05);
    } catch {}
  }
  function starButton(w, cls = '') {
    const on = data.saved.includes(w.id);
    return ib('star', 'Star', on ? '取消收藏' : '收藏单词', w.id, cls + (on ? ' favorite' : ''), 21);
  }
  function day() {
    return (data.days[today()] ??= { total: 0, right: 0, seconds: 0, words: [] });
  }
  const unit = () => (page === 'text' ? '句' : '词');
  const answer = () => Core.answer(current, active.mode, data.options.omit);
  function visible() {
    return active.mode === 'copy' || active.reveal;
  }
  const isText = () => page === 'text';
  function controls() {
    const s = active,
      book = (isText() ? texts : books).find((b) => b.id === s.book);
    const title = s.filter ? filters[s.filter] || '专项练习' : book.title;
    const iconBook = icon(isText() ? 'BookOpenText' : 'BookOpen', 21);
    const head = btn(
      'switch',
      '<span class="bookicon">' +
        iconBook +
        '</span><span>' +
        (s.filter ? '' : esc(book.level) + ' · ') +
        esc(title) +
        '</span>' +
        icon('ChevronDown', 16),
      'choose',
      isText() ? '选择文章' : '选择词库'
    );
    const section = isText()
      ? btn('outline', '逐句对照' + icon('List', 17), 'subtle')
      : !s.filter
        ? btn('group', '第 ' + (s.group + 1) + ' 组' + icon('ChevronDown', 15), 'subtle')
        : '';
    return `<div class="bar"><div class="bookname">${head}${section ? '<em></em>' + section : ''}</div><div class="segments">${Object.entries(
      Core.modes
    )
      .filter(([m]) => !isText() || !['gender', 'plural', 'quiz'].includes(m))
      .map(([m, n]) =>
        btn('mode', n, s.mode === m ? 'chosen' : '', '', m, 'aria-pressed="' + (s.mode === m) + '"')
      )
      .join('')}</div></div>`;
  }
  function progress() {
    const s = active;
    const from = Math.floor(s.at / 20) * 20;
    return `<div class="progress"><div><strong>${pad(s.at + 1)}</strong><span> / ${pad(s.ids.length)}</span></div><div class="bars">${s.ids
      .slice(from, from + 20)
      .map((id, i) => `<i class="${s.at === from + i ? 'now' : s.grades[id] || ''}"></i>`)
      .join('')}</div></div>`;
  }
  function info(w) {
    if (w.article) return `<p class="translation">${esc(w.zh)}</p>`;
    const tag = w.art || 'other';
    return `<div class="meaning"><span class="tag ${tag}">${esc(w.pos)}</span><strong>${esc(w.zh)}</strong>${w.plural ? '<em></em><span class="plural">复数 <b lang="de">die ' + esc(w.plural) + '</b></span>' : ''}</div>`;
  }
  function example(w) {
    if (!w.example) return '';
    const idx = w.example.toLocaleLowerCase('de').indexOf(w.stem.toLocaleLowerCase('de'));
    let de = esc(w.example);
    if (idx >= 0)
      de =
        esc(w.example.slice(0, idx)) +
        '<b>' +
        esc(w.example.slice(idx, idx + w.stem.length)) +
        '</b>' +
        esc(w.example.slice(idx + w.stem.length));
    return `<div class="example"><div><span lang="de">${de}</span>${ib('example', 'Volume2', '朗读例句', '', '', 18)}</div><p>${esc(w.translation)}</p></div>`;
  }
  function exercise() {
    const m = active.mode,
      w = current;
    let prompt = '',
      bottom = '',
      sound = '',
      len = Array.from(answer()).length;
    if (m === 'quiz') {
      if (w.id !== quizId) {
        choices = Core.optionsFor(w, words);
        quizId = w.id;
      }
      bottom =
        '<div class="quizoptions">' +
        choices
          .map((c, i) =>
            btn(
              'quiz',
              '<kbd>' + (i + 1) + '</kbd><span>' + esc(c) + '</span>',
              active.reveal && c === w.zh ? 'correctChoice' : '',
              '',
              i
            )
          )
          .join('') +
        '</div>';
    } else if (visible()) {
      bottom = info(w) + example(w);
    } else if (m === 'audio') {
      prompt = btn('speak', icon('Volume2', 22) + ' 再听一次', 'soft');
      bottom = '<p class="muted">听德语发音，写出' + (isText() ? '完整句子' : '听到的词') + '</p>';
    } else if (m === 'recall') {
      prompt = '<p class="question">' + esc(w.zh || '凭记忆输入原句') + '</p>';
      bottom =
        '<p class="muted">' +
        (w.article
          ? '输入完整德语句子'
          : w.art && !data.options.omit
            ? '输入冠词和名词，注意首字母大写'
            : '根据释义写出德语') +
        '</p>';
    } else if (m === 'gender') {
      prompt = '<p class="question" lang="de">' + esc(w.stem) + ' <span>' + esc(w.zh) + '</span></p>';
      bottom =
        '<div class="choices">' +
        ['der', 'die', 'das'].map((a) => btn('choose', a, 'choice', '', a)).join('') +
        '</div>';
    } else {
      prompt = '<p class="question" lang="de">' + esc(w.de) + ' <span>' + esc(w.zh) + '</span></p>';
      bottom = '<p class="muted">写出复数形式，包含冠词 die</p>';
    }
    if (visible() || m === 'recall' || m === 'quiz')
      sound = ib(
        'speak',
        'Volume2',
        m !== 'recall' || visible() ? '朗读德语，按住 Shift 慢速朗读' : '听发音提示，本题计入重练',
        '',
        'play',
        24
      );
    const size = w.article || len > 25 ? 'sentence' : len > 16 ? 'long' : len > 11 ? 'medium' : '';
    return `<div class="exercise ${w.article ? 'passage' : ''}">${prompt}
    <div class="typebox ${size}"><div class="letters" id="letters" lang="de" aria-hidden="true"></div>${sound}
    <input id="entry" lang="de" type="text" ${m === 'quiz' ? 'readonly inputmode="none"' : ''} aria-label="${visible() || m === 'quiz' ? esc(answer()) : '输入德语'}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="400" enterkeyhint="done"></div>
    ${bottom}</div>`;
  }
  function keys() {
    return (
      (caps ? ['Ä', 'Ö', 'Ü', 'ẞ'] : ['ä', 'ö', 'ü', 'ß'])
        .map((ch) => btn('char', ch, 'key', '插入 ' + ch, ch))
        .join('') + btn('caps', icon('ArrowUp', 16), 'key shift ' + (caps ? 'on' : ''), '切换大小写')
    );
  }
  function metrics() {
    const g = Object.values(active.grades),
      correct = g.filter((v) => v === 'pass').length;
    return `<span title="本轮有效练习时间">${icon('Clock3', 17)}<b>${time(active.seconds)}</b></span><em></em><span title="首次正确数占已完成题数的比例">${icon('Target', 18)}正确率 <b>${ratio(correct, g.length)}</b></span><em></em><span title="一次答对，未使用提示">${icon('CircleCheckBig', 17)}正确 <b>${correct}</b></span>`;
  }
  function showPrompt(autoRead = true) {
    clearTimeout(advanceTimer);
    current = all.get(active.ids[active.at]);
    const m = active.mode;
    app.innerHTML =
      controls() +
      `<section class="board">
    <div class="scene">
      <div class="boardtop">${progress()}<div class="tools">
      ${!isText() ? starButton(current) : ''}
      ${ib('hint', visible() ? 'EyeOff' : 'Eye', visible() ? '隐藏答案，尝试默写' : '显示答案，本题计入重练')}
      ${ib('focus', standalone ? 'Minimize' : 'Maximize', standalone ? '退出专注' : '专注模式')}</div></div>
      <div class="art">${Berlin}</div>
      <div id="stage">${exercise()}</div>
      <div id="feedback" aria-live="polite"></div>
      <div id="keycaps" class="${m === 'quiz' ? 'quizkeys' : ''}">${m === 'quiz' ? '选择对应的中文释义 · 按 1 至 4 作答' : keys()}</div>
    </div>
    <div class="bottom"><div id="metrics">${metrics()}</div>
    <div class="actions">${btn('prev', icon('ChevronLeft', 17) + ' 上一' + unit(), 'plain', '', '', active.at === 0 ? 'disabled' : '')}
    ${btn('skip', '跳过 ' + icon('ChevronRight', 17), 'plain')}
    ${btn('check', '确认 ' + icon('CornerDownLeft', 17), 'primary')}</div></div>
    </section>
    <div class="shortcuts"><span><kbd>Tab</kbd> 朗读</span><span><kbd>Ctrl</kbd> <kbd>J</kbd> 显示 / 隐藏</span><span><kbd>←</kbd> <kbd>→</kbd> 切换</span>${btn('help', icon('Keyboard', 18) + ' 快捷键', 'subtle')}</div>`;
    $('#entry').value = typed;
    feedback();
    focusEntry();
    if (autoRead && (m === 'audio' || (data.options.read && (visible() || m === 'quiz'))))
      speak(answer());
  }
  function focusEntry(force = false) {
    if (practice() && !modal.open && (force || matchMedia('(pointer:fine)').matches))
      $('#entry')?.focus({ preventScroll: true });
  }
  function drawLetters(r) {
    const cursor = '<i class="cursor"></i>';
    const hide = !visible() && !r.done;
    let html = '';
    if (hide && !typed) {
      html =
        cursor +
        '<span class="place">' +
        (active.mode === 'gender' ? '输入冠词' : '输入德语') +
        '</span>';
    } else {
      const len = hide ? r.chars.length : Math.max(r.chars.length, r.target.length);
      for (let i = 0; i < len; i++) {
        if (i === r.chars.length) html += cursor;
        const supplied = i < r.chars.length,
          bad = r.wrong >= 0 && i >= r.wrong;
        const ch = supplied ? r.chars[i] : r.target[i];
        const cls = supplied ? (bad ? 'bad' : 'good') : typed ? 'rest' : '';
        html += '<span class="' + cls + '">' + (bad && ch === ' ' ? '␣' : esc(ch)) + '</span>';
      }
      if (r.chars.length === len && !r.done) html += cursor;
    }
    $('#letters').innerHTML = html;
  }
  function feedback(message = '') {
    const r = Core.compare(typed, answer(), data.options.strict);
    if (active.mode === 'quiz') {
      $('#letters').textContent = current.de;
      if (r.done || active.reveal) {
        const right = choices.indexOf(current.zh);
        $('[data-action="quiz"][data-val="' + right + '"]').classList.add('correctChoice');
      }
    } else drawLetters(r);
    const feedback = $('#feedback');
    feedback.className = r.done ? 'success' : r.wrong >= 0 ? 'error' : '';
    if (!message) {
      if (r.done)
        message = active.dirty
          ? '已改正，本轮结束后再练一次'
          : active.mode === 'audio' && current.zh
            ? current.zh
            : active.mode === 'gender'
              ? current.de + ' · ' + current.zh
              : '正确！';
      else if (r.wrong >= 0) {
        const found = r.chars[r.wrong],
          goal = r.target[r.wrong];
        if (goal && found.toLocaleLowerCase('de') === goal.toLocaleLowerCase('de'))
          message =
            '第 ' +
            (r.wrong + 1) +
            ' 个字符应为' +
            (goal === goal.toUpperCase() ? '大写' : '小写') +
            (current.art && r.wrong === answer().indexOf(current.stem) ? '，德语名词首字母要大写' : '');
        else if ('äöüÄÖÜßẞ'.includes(goal)) message = '注意德语特殊字母，可用下方按键输入';
        else if (goal === ' ') message = '第 ' + (r.wrong + 1) + ' 个字符应为空格';
        else message = '第 ' + (r.wrong + 1) + ' 个字符有误，按退格键修改';
      } else if (active.reveal) message = '已提示，本题会加入重练';
      else if (active.dirty) message = '继续输入，完成后会加入重练';
      else if (!typed && active.mode === 'copy' && !Object.keys(data.days).length)
        message = matchMedia('(pointer:coarse)').matches
          ? '轻点上方德语，开始输入'
          : '直接键入上方德语，注意空格和大小写';
    }
    feedback.textContent = message;
    const check = $('[data-action="check"]');
    check.innerHTML =
      (r.done ? (active.at === active.ids.length - 1 ? '完成' : '下一' + unit()) : '确认') +
      ' ' +
      icon('CornerDownLeft', 17);
    return r;
  }
  function activity() {
    touched = Date.now();
  }
  function mark() {
    if (active.dirty) return;
    active.dirty = true;
    if (!current.article) {
      const old = data.stats[current.id] || { tries: 0, misses: 0 };
      data.stats[current.id] = { ...old, due: today(), last: today(), wrong: true, step: 0 };
      data.mastered = data.mastered.filter((id) => id !== current.id);
    }
    persist();
  }
  function onType() {
    if (composing || !practice()) return;
    activity();
    clearTimeout(advanceTimer);
    const before = typed;
    typed = $('#entry').value.normalize('NFC');
    const r = feedback();
    if (r.wrong >= 0) mark();
    if (typed.length > before.length) keySound(r.wrong >= 0);
    if (r.done && data.options.auto)
      advanceTimer = setTimeout(
        () => {
          if (practice() && !modal.open) finish(false);
        },
        active.mode === 'audio' ? 1500 : 650
      );
  }
  function finish(skip) {
    clearTimeout(advanceTimer);
    const s = active,
      id = current.id;
    const result = Core.compare(typed, answer(), data.options.strict);
    if (!skip && !result.done) {
      if (active.mode === 'quiz') {
        feedback('请点选中文释义，或按数字键 1 至 4');
        return;
      }
      if (typed) mark();
      feedback(
        typed
          ? result.wrong >= 0
            ? '请先改正拼写，再按回车'
            : '还没写完，请继续输入'
          : '直接输入德语，或点击跳过'
      );
      focusEntry(true);
      return;
    }
    if (result.done) skip = false;
    const pass = !skip && !s.dirty && !s.reveal;
    const d = day();
    d.total++;
    d.right += Number(pass);
    if (!d.words.includes(id)) d.words.push(id);
    if (!isText()) {
      data.stats[id] = Core.grade(data.stats[id], pass);
      if (!pass) data.mastered = data.mastered.filter((x) => x !== id);
    }
    s.grades[id] = skip ? 'skip' : pass ? 'pass' : 'miss';
    s.dirty = s.reveal = false;
    if (s.at === s.ids.length - 1) {
      const missing = s.ids.findIndex((k) => !s.grades[k]);
      if (missing < 0) {
        s.finished = true;
        standalone = false;
        cancel();
        top();
        persist();
        report();
        return;
      }
      s.at = missing;
    } else s.at++;
    changePrompt();
  }
  function changePrompt() {
    const keep = document.activeElement === $('#entry'),
      lastInput = touched;
    cancel();
    touched = lastInput;
    top();
    persist();
    showPrompt();
    focusEntry(keep);
  }
  function mode(m) {
    if (m === active.mode && !active.reveal) return;
    let s = active;
    if (
      isText() ||
      (['copy', 'audio', 'recall', 'quiz'].includes(m) &&
        ['copy', 'audio', 'recall', 'quiz'].includes(s.mode))
    ) {
      s.mode = m;
      s.reveal = false;
      changePrompt();
      return;
    }
    if (s.filter) {
      const items = s.ids.map((id) => all.get(id)).filter((w) => Core.eligible(w, m));
      if (!items.length) return toast('当前列表没有适用的名词');
      start(Core.session(s.book, m, items, 0, s.filter));
      return;
    }
    const sets = groups(s.book, m);
    const ix = sets.findIndex((items) => items.includes(current));
    pick(s.book, m, Math.max(0, ix));
  }
  function hint() {
    if (active.mode === 'copy') {
      mode('recall');
      return;
    }
    active.reveal = !active.reveal;
    if (active.reveal) mark();
    cancel();
    persist();
    showPrompt(false);
  }
  function report() {
    const s = active,
      vals = Object.values(s.grades),
      wrong = vals.filter((v) => v !== 'pass').length;
    const next = !isText() && !s.filter && groups(s.book, s.mode)[s.group + 1];
    app.innerHTML = `<section class="panel result"><span class="resulticon">${icon('Check', 38)}</span><h1>本轮练习完成</h1>
    <p>共 ${vals.length} ${unit()} · 一次答对 ${vals.length - wrong} · 用时 ${time(s.seconds)}</p>
    <div class="buttonrow">${wrong ? btn('again', '重练错' + unit() + '与跳过项（' + wrong + '）', 'primary') : ''}${btn('repeat', '再练一遍', wrong ? 'soft' : 'primary')}
    ${next ? btn('nextgroup', '下一组', 'soft') : btn(isText() ? 'switch' : 'go', isText() ? '换一篇' : '选择词库', 'soft', '', 'library')}</div></section>
    <section class="panel review">${s.ids
      .map((id) => {
        const w = all.get(id);
        return (
          '<div class="row"><span class="status ' +
          s.grades[id] +
          '">' +
          { pass: '正确', miss: '重练', skip: '跳过' }[s.grades[id]] +
          '</span><div class="grow"><b>' +
          esc(Core.answer(w, s.mode)) +
          '</b><small>' +
          esc(w.zh) +
          (s.mode === 'gender' ? ' · ' + esc(w.de) : '') +
          '</small></div>' +
          ib('read', 'Volume2', '朗读', w.id) +
          (!w.article ? starButton(w) : '') +
          '</div>'
        );
      })
      .join('')}</section>`;
  }
  // Browse books, review recorded attempts and inspect learning history.
  function heading(title, sub, actions = '') {
    return `<div class="pagehead"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>${actions}</div>`;
  }
  function searchbox() {
    return `<label class="search">${icon('Search', 17)}<input type="search" placeholder="查德语或中文" aria-label="搜索词条" id="search" value="${esc(query)}"></label>`;
  }
  function listRows(items) {
    const term = query.trim().toLocaleLowerCase('de');
    const found = items.filter((w) =>
      (w.de + ' ' + w.zh + ' ' + w.plural).toLocaleLowerCase('de').includes(term)
    );
    if (!found.length) return '<div class="empty">' + icon('Search', 35) + '<p>没有匹配的词条</p></div>';
    return found
      .map((w) => {
        const st = data.stats[w.id],
          known = data.mastered.includes(w.id);
        return `<div class="row"><div class="grow"><b lang="de">${esc(w.de)}</b><small>${esc(w.pos)} · ${esc(w.zh)} ${w.plural ? ' · die ' + esc(w.plural) : ''}</small></div>
      <small class="note">${st ? '失误 ' + st.misses + ' 次 · ' + (st.due <= today() ? '已到期' : st.due + ' 复习') : ''}</small>
      ${ib('read', 'Volume2', '朗读', w.id)}${starButton(w)}${ib('master', 'CircleCheckBig', known ? '取消掌握' : '标为已掌握，之后选组时跳过', w.id, known ? 'known' : '')}${ib('single', 'Keyboard', '单独练习', w.id)}</div>`;
      })
      .join('');
  }
  function bookTile(b, i) {
    const items = words.filter((w) => w.book === b.id),
      n = items.filter((w) => data.stats[w.id]?.tries || data.mastered.includes(w.id)).length;
    return `<section class="panel tile"><div class="tiletop"><span class="cover c${i % 6}">${esc(b.level)}</span><div class="grow"><h2>${esc(b.title)}</h2><small>${items.length} 词 · ${Math.ceil(items.length / 20)} 组</small></div></div>
  <progress max="${items.length}" value="${n}"></progress><p>已练习或掌握 ${n} / ${items.length}</p>
  <div class="buttonrow">${btn('browse', '浏览词表', 'plain', '', b.id)}${btn('select', '选择分组', 'soft', '', b.id)}</div></section>`;
  }
  function library() {
    const b = books.find((b) => b.id === selectedBook);
    app.innerHTML =
      heading(
        b ? b.title : '德语词库',
        b
          ? '点击键盘图标单独练习，也可选择整组练习。'
          : books.length + ' 本词书 · ' + words.length + ' 个词条，难度分级仅供选词参考。',
        b
          ? btn('select', '选择分组', 'primary', '', b.id)
          : btn('import', icon('Plus', 17) + ' 导入词库', 'primary', '', 'word')
      ) +
      `<div class="listtools">${b ? btn('browse', '全部词库', 'soft') : '<div class="segments">' + ['all', 'A1', 'A2', 'B1', 'B2', '自建'].map((id) => btn('scope', id === 'all' ? '全部' : id, id === scope ? 'chosen' : '', '', id)).join('') + '</div>'}${searchbox()}</div><div id="found"></div>`;
    refreshList();
  }
  function refreshList() {
    if (page === 'library') {
      const visibleBooks = books.filter((b) =>
        selectedBook ? b.id === selectedBook : scope === 'all' || scope === b.level
      );
      $('#found').innerHTML = !visibleBooks.length
        ? '<section class="panel empty">还没有自建词库，可通过右上方导入。</section>'
        : selectedBook || query.trim()
          ? '<section class="panel">' +
            listRows(words.filter((w) => visibleBooks.some((b) => b.id === w.book))) +
            '</section>'
          : '<div class="tiles">' +
            visibleBooks.map((b) => bookTile(b, books.indexOf(b))).join('') +
            '</div>';
    } else if (page === 'notebook') {
      const list = listFor(tab);
      const empty = {
        wrong: '输入有误或跳过的词会出现在这里。',
        saved: '练习时点击星标，就能把单词收藏到这里。',
        due: '暂时没有到期词。正确作答后，复习间隔依次为 1、3、7、14、30 天。',
        mastered: '点击词条右侧的对勾可以标记掌握，以后选组时会跳过它。',
      };
      $('#found').innerHTML = list.length
        ? listRows(list)
        : '<div class="empty">' +
          icon('BookMarked', 37) +
          '<p>' +
          empty[tab] +
          '</p>' +
          btn('go', '去练习', 'soft', '', 'word') +
          '</div>';
    }
  }
  function notebook() {
    const list = listFor(tab);
    app.innerHTML =
      heading(
        '生词本',
        '错词一次答对后移出错词列表，历史失误次数仍会保留。',
        list.length
          ? btn('review', icon('RotateCcw', 17) + ' 练习' + filters[tab], 'primary', '', tab)
          : ''
      ) +
      '<div class="listtools"><div class="segments">' +
      ['wrong', 'saved', 'due', 'mastered']
        .map((k) => btn('tab', filters[k] + ' ' + listFor(k).length, k === tab ? 'chosen' : '', '', k))
        .join('') +
      '</div>' +
      searchbox() +
      '</div><section class="panel" id="found"></section>';
    refreshList();
  }
  function stats() {
    const t = today(),
      d = data.days[t],
      count = d?.words.filter((id) => !all.get(id)?.article).length || 0,
      goal = data.options.goal;
    const week = Array.from({ length: 7 }, (_, i) => Core.offset(t, i - 6));
    const peak = Math.max(1, ...week.map((k) => data.days[k]?.total || 0));
    const history = Object.values(data.days);
    const n = history.reduce((sum, x) => sum + x.total, 0);
    const cards = [
      ['今日单词', count + ' / ' + goal, '不重复计数'],
      ['今日正确率', ratio(d?.right, d?.total), '含单词和句子'],
      ['今日练习时长', time(d?.seconds || 0), '分钟 / 秒'],
      ['连续练习', streak() + ' 天', '按本地日期计算'],
    ];
    app.innerHTML =
      heading(
        '学习统计',
        '累计作答 ' +
          n +
          ' 次，已练习 ' +
          words.filter((w) => data.stats[w.id]?.tries).length +
          ' 个单词。',
        btn('settings', icon('SlidersHorizontal', 17) + ' 调整目标', 'soft')
      ) +
      '<div class="numbers">' +
      cards
        .map(
          ([k, v, desc]) =>
            '<section class="panel"><p>' +
            k +
            '</p><strong>' +
            v +
            '</strong><small>' +
            desc +
            '</small></section>'
        )
        .join('') +
      '</div>' +
      '<section class="panel chart"><h2>近 7 天练习次数</h2><div class="columns">' +
      week
        .map((key) => {
          const val = data.days[key]?.total || 0;
          return (
            '<div><span>' +
            val +
            '</span><i style="height:' +
            Math.max(2, (val / peak) * 145) +
            'px"></i><small>' +
            (key === t ? '今天' : key.slice(5).replace('-', '/')) +
            '</small></div>'
          );
        })
        .join('') +
      '</div></section><div class="tiles">' +
      ['wrong', 'due', 'saved']
        .map((k) =>
          btn(
            'tab',
            filters[k] + ' · ' + listFor(k).length + icon('ChevronRight', 16),
            'panel linkcard',
            '',
            k
          )
        )
        .join('') +
      '</div>';
  }
  function dialog(title, body) {
    clearTimeout(advanceTimer);
    touched = 0;
    modal.innerHTML =
      '<div class="dialoghead"><h2 id="dtitle">' +
      esc(title) +
      '</h2>' +
      ib('close', 'X', '关闭') +
      '</div><div class="inner">' +
      body +
      '</div>';
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function closeDialog(focus = true) {
    if (modal.open) modal.close();
    if (focus) focusEntry();
  }
  function settings() {
    const opt = data.options;
    const switches = [
      ['auto', '答对后自动前进', '关闭后，按回车确认答案。'],
      ['read', '自动朗读', '进入跟打题时朗读，听写模式始终自动播放。'],
      ['strict', '区分大小写', '德语名词首字母要大写。'],
      ['omit', '省略名词冠词', '仅跟打、默写和听写生效。'],
      ['click', '按键音', '输入正确和错误时播放不同的提示音。'],
    ];
    const select = (name, k, values) =>
      `<label class="option"><strong>${name}</strong><select data-option="${k}">${values.map((v) => '<option value="' + v + '" ' + (v === opt[k] ? 'selected' : '') + '>' + v + (k === 'speed' ? ' ×' : ' 词') + '</option>').join('')}</select></label>`;
    dialog(
      '练习设置',
      select('每日目标', 'goal', [10, 20, 30, 50, 100]) +
        select('德语语速', 'speed', [0.6, 0.75, 0.9, 1, 1.2]) +
        switches
          .map(
            ([k, title, desc]) =>
              `<label class="option"><span><strong>${title}</strong><small>${desc}</small></span><input type="checkbox" role="switch" data-option="${k}" ${opt[k] ? 'checked' : ''}></label>`
          )
          .join('') +
        '<h3>数据与备份</h3><p>进度保存在当前浏览器中。更换浏览器、文件路径或设备前请导出备份。发音优先使用设备德语声音，部分系统语音需要联网。</p><div class="buttonrow">' +
        btn('export', icon('Download', 17) + ' 导出备份', 'soft') +
        btn('restore', icon('Upload', 17) + ' 恢复备份', 'plain') +
        '</div><input id="restorefile" type="file" accept=".json" hidden><p class="error" id="failure"></p>' +
        btn('help', '查看快捷键', 'subtle')
    );
  }
  function selectGroups(id) {
    const book = books.find((b) => b.id === id);
    const m = page === 'word' && !active.filter && active.book === id ? active.mode : 'copy';
    const sets = groups(id, m);
    dialog(
      book.title + ' · ' + Core.modes[m],
      sets
        .map((items, i) => {
          const seen = items.filter((w) => data.stats[w.id]?.tries).length;
          const full = items.every((w) => data.mastered.includes(w.id));
          return btn(
            'pick',
            '<div class="grow">第 ' +
              (i + 1) +
              ' 组<small>' +
              esc(items[0].de) +
              ' … ' +
              esc(items.at(-1).de) +
              '</small></div><small>' +
              (full ? '重新练习' : '已练 ' + seen + ' / ' + items.length) +
              '</small>' +
              icon('ChevronRight', 17),
            'item',
            '',
            id + '|' + i + '|' + m + '|' + Number(full)
          );
        })
        .join('') + btn('go', '浏览全部词库', 'soft', '', 'library')
    );
  }
  function switcher() {
    const rows = (isText() ? texts : books)
      .map((b) =>
        btn(
          isText() ? 'article' : 'select',
          '<span class="tag">' +
            esc(b.level) +
            '</span><div class="grow">' +
            esc(b.title) +
            '<small>' +
            esc(b.zh || words.filter((w) => w.book === b.id).length + ' 词') +
            '</small></div>' +
            icon('ChevronRight', 18),
          'item',
          '',
          b.id
        )
      )
      .join('');
    dialog(
      isText() ? '选择文章' : '选择词库',
      btn('import', icon('Plus', 17) + (isText() ? ' 添加文章' : ' 导入词库'), 'soft', '', page) + rows
    );
  }
  function help() {
    dialog(
      '键盘快捷键',
      [
        ['确认答案 / 前进', 'Enter'],
        ['朗读当前内容', 'Tab'],
        ['慢速朗读', 'Shift + 喇叭'],
        ['上一个 / 跳过', '← / →'],
        ['显示或隐藏答案', 'Ctrl + J'],
        ['清空输入', 'Esc'],
        ['收藏或取消收藏', 'Ctrl + K'],
        ['切换专注模式', 'Ctrl + .'],
      ]
        .map(([name, k]) => '<div class="option">' + name + '<kbd>' + k + '</kbd></div>')
        .join('') +
        '<p>直接输入德语即可练习。按空格分隔冠词和名词。没有德语键盘时，使用下方的字母键，点击向上键切换大小写。按 Shift + Tab 可返回其他控件。</p>'
    );
  }
  function importer(text) {
    importArticle = text;
    const sample = text
      ? 'Guten Morgen!|早上好！\nWie geht es dir?|你好吗？'
      : 'der Baum|Bäume|树|Der Baum ist alt.|这棵树很老。\nlernen|动词|学习|Wir lernen Deutsch.|我们学德语。';
    dialog(
      text ? '添加文章' : '导入词库',
      `<label class="field">${text ? '文章标题' : '词库名称'}<input id="booktitle" maxlength="70" placeholder="${text ? 'Meine Reise' : '我的德语词库'}"></label>
  <p>${text ? '每行一句德语，可在竖线后加中文。' : '每行一个词，按“德语 | 复数或词性 | 中文 | 德语例句 | 中文译文”排列。也可只填德语和中文两列。名词请带冠词。'} 支持竖线或制表符分列。</p>
  <textarea id="rows" lang="de" rows="7" aria-label="导入内容" placeholder="${esc(sample)}"></textarea>
  <p id="failure" class="error"></p>
  <div class="buttonrow">${btn('upload', '读取 TXT / TSV', 'plain')}${btn('savebook', '保存并练习', 'primary')}</div><input type="file" id="upload" accept=".txt,.tsv" hidden>`
    );
  }
  function saveBook() {
    try {
      const b = {
        id: 'user_' + Date.now().toString(36),
        title: $('#booktitle').value.trim(),
        rows: $('#rows').value.trim(),
        level: '自建',
        article: importArticle,
      };
      if (!b.title) throw Error('请填写名称');
      if (!b.rows) throw Error('请粘贴内容或读取文本文件');
      Core.decode(b, b.article);
      data.custom.push(b);
      catalog();
      persist();
      if (b.article) article(b.id);
      else pick(b.id);
    } catch (e) {
      $('#failure').textContent = e.message;
    }
  }
  function download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    );
    link.download = 'WortTakt-' + today() + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }
  async function readFile(input) {
    const f = input.files[0];
    if (!f) return;
    try {
      if (f.size > 6000000) throw Error('文件过大，请选择小于 6 MB 的文本。');
      const text = await f.text();
      if (!modal.contains(input)) return;
      if (input.id === 'upload') {
        $('#rows').value = text;
        if (!$('#booktitle').value) $('#booktitle').value = f.name.replace(/\.[^.]+$/, '').slice(0, 70);
      } else {
        pendingBackup = Core.restore(JSON.parse(text), base);
        dialog(
          '恢复备份',
          '<p>将用备份中的 ' +
            Object.keys(pendingBackup.days).length +
            ' 天记录及 ' +
            pendingBackup.custom.length +
            ' 个自建内容替换本浏览器的当前数据。需要保留现有进度时，请先导出。</p><div class="buttonrow">' +
            btn('export', '先导出当前进度', 'plain') +
            btn('confirmRestore', '确认替换', 'primary') +
            '</div>'
        );
      }
    } catch (e) {
      if ($('#failure')) $('#failure').textContent = '读取失败。' + e.message;
    }
    input.value = '';
  }
  function toggle(key, id) {
    if (data[key].includes(id)) data[key] = data[key].filter((x) => x !== id);
    else data[key].push(id);
    persist();
  }
  function toggleStar(id, button) {
    if (!id || !all.has(id)) return;
    toggle('saved', id);
    if (page === 'notebook') notebook();
    else if (button) button.outerHTML = starButton(all.get(id));
    toast(data.saved.includes(id) ? '已加入收藏' : '已取消收藏', 1200);
  }
  function review(k) {
    const items = listFor(k).slice(0, 20);
    if (items.length) start(Core.session(items[0].book, 'recall', items, 0, k));
  }
  function actions(act, v, button, e) {
    switch (act) {
      case 'go':
        go(v);
        break;
      case 'dark':
        data.options.dark = !data.options.dark;
        top();
        persist();
        break;
      case 'settings':
        settings();
        break;
      case 'help':
        help();
        break;
      case 'close':
        closeDialog();
        break;
      case 'focus': {
        standalone = !standalone;
        top();
        button = $('[data-action="focus"]');
        button.outerHTML = ib(
          'focus',
          standalone ? 'Minimize' : 'Maximize',
          standalone ? '退出专注' : '专注模式'
        );
        break;
      }
      case 'star':
        toggleStar(v, button);
        break;
      case 'master':
        toggle('mastered', v);
        page === 'notebook' ? notebook() : refreshList();
        break;
      case 'single': {
        const w = all.get(v);
        start(Core.session(w.book, 'copy', [w], 0, 'single'));
        break;
      }
      case 'read':
        speak(all.get(v).de, e.shiftKey);
        break;
      case 'speak':
        if (active.mode === 'recall' && !active.reveal) {
          mark();
          feedback('已听提示，本题计入重练');
        }
        speak(answer(), e.shiftKey);
        break;
      case 'example':
        speak(current.example, e.shiftKey);
        break;
      case 'hint':
        hint();
        break;
      case 'mode':
        mode(v);
        break;
      case 'switch':
        switcher();
        break;
      case 'article':
        article(v);
        break;
      case 'select':
        selectGroups(v);
        break;
      case 'group':
        selectGroups(active.book);
        break;
      case 'pick': {
        const [id, group, m, force] = v.split('|');
        pick(id, m, +group, force === '1');
        break;
      }
      case 'nextgroup': {
        const next = groups(active.book, active.mode).findIndex(
          (items, i) => i > active.group && items.some((w) => !data.mastered.includes(w.id))
        );
        if (next < 0) selectGroups(active.book);
        else pick(active.book, active.mode, next);
        break;
      }
      case 'prev':
        if (active.at > 0) {
          active.at--;
          active.dirty = active.reveal = false;
          changePrompt();
        }
        break;
      case 'skip':
        finish(true);
        break;
      case 'check':
        finish(false);
        break;
      case 'char': {
        const ent = $('#entry');
        ent.setRangeText(v, ent.selectionStart, ent.selectionEnd, 'end');
        onType();
        if (caps) {
          caps = false;
          $('#keycaps').innerHTML = keys();
        }
        break;
      }
      case 'quiz': {
        if (active.mode !== 'quiz' || typed) return;
        activity();
        if (choices[+v] === current.zh) {
          $('#entry').value = answer();
          onType();
        } else {
          mark();
          button.classList.add('incorrectChoice');
          button.disabled = true;
          feedback('释义不匹配，再选一次');
          keySound(true);
        }
        break;
      }
      case 'choose':
        $('#entry').value = v;
        onType();
        if (Core.compare(v, answer()).done && !data.options.auto) finish(false);
        else if (v !== answer()) feedback('冠词不对，再选一次');
        break;
      case 'caps':
        caps = !caps;
        $('#keycaps').innerHTML = keys();
        break;
      case 'outline':
        dialog(
          '逐句对照',
          active.ids
            .map((id, i) => {
              const w = all.get(id);
              return (
                '<div class="row"><small>' +
                pad(i + 1) +
                '</small><div class="grow"><b>' +
                esc(w.de) +
                '</b><small>' +
                esc(w.zh) +
                '</small></div>' +
                ib('read', 'Volume2', '朗读', id) +
                '</div>'
              );
            })
            .join('')
        );
        if (!visible()) mark();
        break;
      case 'scope':
        scope = v;
        library();
        break;
      case 'browse':
        selectedBook = v;
        query = '';
        library();
        break;
      case 'tab':
        tab = v;
        query = '';
        go('notebook');
        break;
      case 'review':
        review(v);
        break;
      case 'again':
      case 'repeat': {
        const s = active;
        const selected = s.ids
          .filter((id) => act === 'repeat' || s.grades[id] !== 'pass')
          .map((id) => all.get(id));
        const m = act === 'again' && s.mode === 'copy' ? 'recall' : s.mode;
        start(
          Core.session(s.book, m, selected, s.group, act === 'again' ? 'retry' : s.filter),
          isText()
        );
        break;
      }
      case 'import':
        importer(v === 'text');
        break;
      case 'upload':
        $('#upload').click();
        break;
      case 'savebook':
        saveBook();
        break;
      case 'export':
        download();
        break;
      case 'restore':
        $('#restorefile').click();
        break;
      case 'confirmRestore':
        data = pendingBackup;
        pendingBackup = null;
        saveBlocked = false;
        lastWarning = '';
        catalog();
        go(data.last);
        toast('已恢复备份');
        break;
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-action]');
    if (!b) {
      if (
        e.target === modal &&
        (e.clientX < modal.getBoundingClientRect().left ||
          e.clientX > modal.getBoundingClientRect().right ||
          e.clientY < modal.getBoundingClientRect().top ||
          e.clientY > modal.getBoundingClientRect().bottom)
      )
        closeDialog();
      else if (e.target.closest('.scene')) focusEntry(true);
      return;
    }
    actions(b.dataset.action, b.dataset.val, b, e);
    if (practice() && !modal.open) focusEntry();
  });
  document.addEventListener('change', (e) => {
    const el = e.target,
      k = el.dataset.option;
    if (k) {
      data.options[k] = el.type === 'checkbox' ? el.checked : Number(el.value);
      persist();
      if (practice()) {
        if (k === 'omit') {
          typed = '';
          clearTimeout(advanceTimer);
        }
        showPrompt(false);
      } else if (page === 'stats') stats();
    } else if (el.type === 'file') readFile(el);
  });
  document.addEventListener('compositionstart', (e) => {
    if (e.target.id === 'entry') composing = true;
  });
  document.addEventListener('compositionend', (e) => {
    if (e.target.id === 'entry') {
      composing = false;
      onType();
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'entry') onType();
    if (e.target.id === 'search') {
      query = e.target.value;
      refreshList();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (modal.open || !practice() || e.isComposing || composing) return;
    const entry = $('#entry');
    if (e.ctrlKey && !e.metaKey && !e.altKey) {
      const key = e.key.toLowerCase();
      if (key === 'j') {
        e.preventDefault();
        hint();
      }
      if (key === 'k' && !isText()) {
        e.preventDefault();
        toggleStar(current.id, $('[data-action=star]'));
      }
      if (key === '.') {
        e.preventDefault();
        actions('focus');
      }
      return;
    }
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.target !== entry && e.target.closest('button') && ['Enter', ' ', 'Tab'].includes(e.key))
      return;
    if (active.mode === 'quiz' && /^[1-4]$/.test(e.key)) {
      e.preventDefault();
      if (!e.repeat) $('[data-action="quiz"][data-val="' + (Number(e.key) - 1) + '"]').click();
      return;
    }
    if (e.key === 'Escape') {
      if (typed && active.mode !== 'quiz') {
        entry.value = '';
        onType();
      } else if (standalone) actions('focus');
      focusEntry();
      return;
    }
    if (e.key === 'Tab' && !e.shiftKey && e.target === entry) {
      e.preventDefault();
      if (!visible() && ['gender', 'plural'].includes(active.mode)) {
        mark();
        feedback('已听提示，本题计入重练');
      }
      actions('speak', '', null, e);
      return;
    }
    if (e.key === ' ' && typed && Core.compare(typed, answer(), data.options.strict).done) {
      e.preventDefault();
      finish(false);
      return;
    }
    if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      if (!e.repeat) actions(e.key === 'Enter' ? 'check' : e.key === 'ArrowRight' ? 'skip' : 'prev');
    } else if (e.target !== entry && e.key.length === 1) focusEntry(true);
  });
  setInterval(() => {
    if (!practice() || modal.open || document.hidden || Date.now() - touched > 30000) return;
    active.seconds++;
    day().seconds++;
    $('#metrics').innerHTML = metrics();
    if (active.seconds % 5 === 0) persist();
  }, 1000);
  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      touched = 0;
      persist();
    }
  });
  try {
    const raw = localStorage.getItem(storeKey);
    if (raw) data = Core.restore(JSON.parse(raw), base);
  } catch {
    saveBlocked = true;
    lastWarning = '原进度不可读取，已暂停写入。请检查存储权限或恢复备份。';
  }
  catalog();
  go(data.last);
  if (lastWarning) toast(lastWarning, 6000);
})();
