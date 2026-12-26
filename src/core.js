'use strict';
const Core = (() => {
  const modes = {
    copy: '跟打',
    audio: '听写',
    recall: '默写',
    quiz: '自测',
    gender: '冠词',
    plural: '复数',
  };
  const genders = { der: '阳性', die: '阴性', das: '中性' };
  const delays = [0, 1, 3, 7, 14, 30];
  const defaults = {
    auto: true,
    read: false,
    strict: true,
    click: false,
    speed: 0.9,
    goal: 20,
    dark: false,
    omit: false,
  };
  const clean = (value) => value.normalize('NFC').trim().replace(/\s+/gu, ' ');
  function decode(book, article = false) {
    if (
      !book ||
      typeof book.rows !== 'string' ||
      !/^[a-z0-9_-]{1,64}$/i.test(book.id) ||
      typeof book.title !== 'string' ||
      !book.title.trim() ||
      book.title.length > 100
    )
      throw Error('书名或编号无效');
    const rows = book.rows
      .trim()
      .split(/\r?\n/)
      .filter((line) => line.trim());
    if (!rows.length || rows.length > 3000) throw Error('每次请导入 1 至 3000 行');
    const used = new Set();
    return rows.map((line, i) => {
      const parts = line.split(line.includes('\t') ? '\t' : '|').map(clean);
      const fail = (reason) => {
        throw Error('第 ' + (i + 1) + ' 行' + reason);
      };
      if (parts.some((p) => p.length > 360)) fail('太长，请拆成短句');
      if ((article && parts.length > 2) || (!article && ![2, 3, 5].includes(parts.length)))
        fail('列数不对');
      const [de, second, third, example = '', translation = ''] = parts;
      if (!de || (!article && !(third || second))) fail('缺少德语或中文');
      if (!article && used.has(de)) fail('与前文重复：' + de);
      used.add(de);
      const id = book.id + ':' + (article ? i : de);
      if (article) return { id, book: book.id, de, zh: second || '', article: true };
      const match = de.match(/^(der|die|das) (.+)$/u);
      const articleWord = match?.[1] || '',
        stem = match?.[2] || de;
      const field = parts.length === 2 ? '' : second;
      const plOnly = field === '仅复数';
      const plural =
        match && !plOnly && field && !['-', '–', '—'].includes(field) ? field.replace(/^die /, '') : '';
      const pos = match ? (plOnly ? '复数名词' : genders[articleWord] + '名词') : field || '词条';
      const zh = parts.length === 2 ? second : third;
      if (!zh) fail('缺少中文');
      if (de.length > 100 || field.length > 100) fail('单词或词形过长');
      return {
        id,
        book: book.id,
        de,
        zh,
        stem,
        art: plOnly ? '' : articleWord,
        plural,
        pos,
        example,
        translation,
      };
    });
  }
  function eligible(w, mode) {
    if (mode === 'gender') return !!w.art;
    if (mode === 'plural') return !!w.plural;
    return true;
  }
  function answer(w, mode, omit = false) {
    if (mode === 'quiz') return w.de;
    if (mode === 'gender') return w.art;
    if (mode === 'plural') return 'die ' + w.plural;
    return omit && w.art ? w.stem : w.de;
  }
  // Pick wrong meanings from the same word class first, falling back to the whole library.
  function optionsFor(word, pool, random = Math.random) {
    const shuffle = (items) => {
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      return items;
    };
    const similar = (w) => (word.art ? Boolean(w.art) : w.pos === word.pos);
    const selected = new Set([word.zh]);
    for (const filter of [(w) => w.book === word.book && similar(w), similar, () => true]) {
      const choices = shuffle(pool.filter(filter).map((w) => w.zh));
      for (const zh of choices) {
        selected.add(zh);
        if (selected.size === 4) return shuffle([...selected]);
      }
    }
    return shuffle([...selected]);
  }
  function compare(value, expected, strict = true) {
    const chars = Array.from(value.normalize('NFC')),
      target = Array.from(expected.normalize('NFC'));
    const key = (c) => (strict ? c : c?.toLocaleLowerCase('de'));
    const wrong = chars.findIndex((c, i) => key(c) !== key(target[i]));
    return { chars, target, wrong, done: wrong < 0 && chars.length === target.length };
  }
  function dateKey(d = new Date()) {
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-');
  }
  function offset(key, n) {
    const d = new Date(key + 'T12:00:00');
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }
  function grade(prev, pass, today = dateKey()) {
    // The same item can advance only once per local calendar day.
    const old = prev || {};
    const step = pass ? Math.min(5, (old.step || 0) + Number(old.last !== today || !old.step)) : 0;
    return {
      step,
      due: offset(today, delays[step]),
      last: today,
      tries: (old.tries || 0) + 1,
      misses: (old.misses || 0) + Number(!pass),
      wrong: !pass,
    };
  }
  function session(book, mode, items, group = 0, filter = '') {
    return {
      book,
      mode,
      group,
      filter,
      ids: items.map((w) => w.id),
      at: 0,
      grades: {},
      seconds: 0,
      dirty: false,
      reveal: false,
      finished: false,
    };
  }
  function initial() {
    return {
      version: 1,
      options: { ...defaults },
      custom: [],
      stats: {},
      saved: [],
      mastered: [],
      days: {},
      word: null,
      text: null,
      last: 'word',
    };
  }
  function restore(raw, builtins) {
    if (
      raw?.version !== 1 ||
      !Array.isArray(raw.custom) ||
      !raw.options ||
      !Array.isArray(raw.saved) ||
      !Array.isArray(raw.mastered) ||
      !raw.days ||
      !raw.stats
    )
      throw Error('这不是有效的 WortTakt v1 备份');
    const data = initial(),
      all = new Map(builtins.map((w) => [w.id, w]));
    const books = new Set(builtins.map((w) => w.book));
    const uint = (n) => Number.isSafeInteger(n) && n >= 0 && n < 1e9;
    const date = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && offset(s, 0) === s;
    for (const item of raw.custom) {
      if (!/^user_[a-z0-9_]+$/.test(item.id) || books.has(item.id)) throw Error('自定义内容编号有误');
      const book = {
        id: item.id,
        title: item.title,
        rows: item.rows,
        article: !!item.article,
        level: '自建',
        zh: '',
      };
      decode(book, book.article).forEach((w) => all.set(w.id, w));
      books.add(book.id);
      data.custom.push(book);
    }
    for (const k of Object.keys(defaults)) {
      const v = raw.options[k];
      if (typeof defaults[k] === 'boolean' && typeof v === 'boolean') data.options[k] = v;
    }
    if ([0.6, 0.75, 0.9, 1, 1.2].includes(raw.options.speed)) data.options.speed = raw.options.speed;
    if ([10, 20, 30, 50, 100].includes(raw.options.goal)) data.options.goal = raw.options.goal;
    for (const key of ['saved', 'mastered'])
      data[key] = [...new Set(raw[key].filter((id) => all.has(id)))];
    for (const [id, s] of Object.entries(raw.stats)) {
      if (!all.has(id)) continue;
      if (!s || ![s.tries, s.step, s.misses].every(uint) || s.step > 5 || !date(s.due) || !date(s.last))
        throw Error('复习记录无效');
      data.stats[id] = {
        tries: s.tries,
        step: s.step,
        misses: s.misses,
        due: s.due,
        last: s.last,
        wrong: !!s.wrong,
      };
    }
    for (const [key, day] of Object.entries(raw.days)) {
      if (
        !date(key) ||
        !day ||
        ![day.total, day.right, day.seconds].every(uint) ||
        day.right > day.total ||
        !Array.isArray(day.words)
      )
        throw Error('每日统计无效');
      data.days[key] = {
        total: day.total,
        right: day.right,
        seconds: day.seconds,
        words: day.words.filter((id) => all.has(id)),
      };
    }
    for (const type of ['word', 'text']) {
      const s = raw[type];
      if (
        !s ||
        (type === 'text' && !['copy', 'audio', 'recall'].includes(s.mode)) ||
        !books.has(s.book) ||
        !Object.hasOwn(modes, s.mode) ||
        !uint(s.group) ||
        !uint(s.at) ||
        !Array.isArray(s.ids) ||
        !s.ids.length ||
        s.at >= s.ids.length ||
        !uint(s.seconds) ||
        !s.ids.every(
          (id) =>
            all.has(id) && !!all.get(id).article === (type === 'text') && eligible(all.get(id), s.mode)
        )
      )
        continue;
      const fixed = session(
        s.book,
        s.mode,
        s.ids.map((id) => all.get(id)),
        s.group,
        typeof s.filter === 'string' ? s.filter : ''
      );
      Object.assign(fixed, {
        at: s.at,
        seconds: s.seconds,
        dirty: !!s.dirty,
        reveal: !!s.reveal,
        finished: !!s.finished,
      });
      for (const [id, v] of Object.entries(s.grades || {})) {
        if (s.ids.includes(id) && ['pass', 'miss', 'skip'].includes(v)) fixed.grades[id] = v;
      }
      data[type] = fixed;
    }
    data.last = raw.last === 'text' ? 'text' : 'word';
    return data;
  }
  return {
    modes,
    decode,
    eligible,
    answer,
    optionsFor,
    compare,
    dateKey,
    offset,
    grade,
    session,
    initial,
    restore,
  };
})();
if (typeof module !== 'undefined') module.exports = Core;
