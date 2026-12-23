// Calc I Prep: course home, lesson player, review queue, unit tests, and saved progress.
// Progress lives in the artifact's database (collection "marks", one document per problem id:
// { s: "got" | "miss", r: true while in review, c: true once cleared from review, at: ISO time }).
// localStorage holds a copy so the page works before the database answers, and without it.
(() => {
  'use strict';

  const { weeks, items } = window.PREP;
  const byId = Object.fromEntries(items.map(it => [it.id, it]));
  const pidOf = (it, i) => it.id + 'p' + (i + 1);
  const where = {};
  items.forEach(it => it.problems.forEach((p, i) => { where[pidOf(it, i)] = { it, i, p }; }));
  const allPids = Object.keys(where);
  const lessons = items.filter(it => it.kind === 'day');
  const tests = items.filter(it => it.kind === 'test');

  const LS = 'calcprep.v1';
  let marks = {};      // problem id -> mark
  let pending = {};    // problem id -> mark or null, not yet confirmed by the database
  const ui = { open: {}, step: {}, rIdx: 0, test: null, toast: '', sync: 'local', fresh: '' };
  let db = null, live = false;
  const sent = {}, chain = {};

  const app = document.getElementById('app');

  // Install hint: shown in a browser tab only, never once installed or dismissed.
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installed = !!navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  const NEW_HOME = 'https://calc1500learningzone.com/';
  const MOVED = location.hostname === 'jtd03.github.io';
  let hintOff = false;
  try { hintOff = localStorage.getItem(LS + '.nohint') === '1'; } catch (e) { /* ignore */ }
  const showInstallHint = () => !installed && !hintOff;

  // ── text, math, icons ──────────────────────────────────────────
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const texCache = new Map();
  function tex(src) {
    if (texCache.has(src)) return texCache.get(src);
    let out;
    try {
      out = window.katex ? window.katex.renderToString(src, { throwOnError: false }) : '<code class="rawtex">' + esc(src) + '</code>';
    } catch (e) {
      out = '<code class="rawtex">' + esc(src) + '</code>';
    }
    texCache.set(src, out);
    return out;
  }
  const rich = s => s.split(/\$([\s\S]+?)\$/).map((t, i) => (i % 2 ? tex(t) : esc(t))).join('');
  const svg = (d, size) => '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const ICON = {
    check: svg('M3.5 8.5l3 3 6-7', 14),
    cross: svg('M4 4l8 8M12 4l-8 8', 14),
    chev: svg('M6 3l5 5-5 5'),
    back: svg('M10 3L5 8l5 5')
  };

  // ── saved state ────────────────────────────────────────────────
  function cleanMark(v) {
    if (!v || typeof v !== 'object') return null;
    const m = { r: v.r === true };
    if (v.s === 'got' || v.s === 'miss') m.s = v.s;
    if (v.c === true) m.c = true;
    if (typeof v.at === 'string') m.at = v.at.slice(0, 40);
    return (m.s || m.r || m.c) ? m : null;
  }
  function loadLocal() {
    try {
      const o = JSON.parse(localStorage.getItem(LS) || '{}');
      for (const id in (o.marks || {})) { const m = cleanMark(o.marks[id]); if (m && where[id]) marks[id] = m; }
      for (const id in (o.pending || {})) { if (where[id]) pending[id] = cleanMark(o.pending[id]); }
      const t = o.test;
      if (t && byId[t.id] && typeof t.endsAt === 'number' && (t.phase === 'run' || t.phase === 'grade')) ui.test = { id: t.id, endsAt: t.endsAt, phase: t.phase, timeUp: !!t.timeUp };
    } catch (e) { /* storage unavailable: start empty */ }
  }
  function saveLocal() {
    try { localStorage.setItem(LS, JSON.stringify({ marks, pending, test: ui.test })); } catch (e) { /* ignore */ }
  }

  const graded = id => (marks[id] && marks[id].s) || null;
  const inReview = id => !!(marks[id] && marks[id].r);
  const reviewIds = () => allPids.filter(inReview);
  function statusOf(it) {
    const ids = it.problems.map((_, i) => pidOf(it, i));
    const got = ids.filter(id => graded(id) === 'got').length;
    const miss = ids.filter(id => graded(id) === 'miss').length;
    return { total: ids.length, got, miss, done: got + miss === ids.length, started: got + miss > 0 };
  }

  function setMark(id, next) {
    let m = null;
    if (next && (next.s || next.r || next.c)) {
      m = { r: !!next.r, at: new Date().toISOString() };
      if (next.s) m.s = next.s;
      if (next.c) m.c = true;
    }
    if (m) marks[id] = m; else delete marks[id];
    pending[id] = m;
    saveLocal();
    push(id);
  }

  // One write at a time per document, and only once the database has answered in full.
  function push(id) {
    if (!db || !live || !(id in pending)) return;
    const m = pending[id];
    if (id in sent && sent[id] === m) return;
    sent[id] = m;
    let ref;
    try { ref = db.doc('marks/' + id); } catch (e) { return; }
    chain[id] = (chain[id] || Promise.resolve())
      .then(() => (m ? ref.set(m) : ref.delete()))
      .then(() => {
        if (pending[id] === m) { delete pending[id]; delete sent[id]; saveLocal(); }
        setSync('ok');
      })
      .catch(() => { delete sent[id]; setSync('stale'); });
  }

  const SYNC_TEXT = {
    local: 'Progress is saved on this device.',
    wait: 'Connecting to your saved progress…',
    ok: 'Progress is saved to your course and syncs across your devices.',
    stale: 'Saved progress can’t be reached right now. This device’s copy is shown and may be out of date.'
  };
  function setSync(state) {
    ui.sync = state;
    const el = document.getElementById('sync');
    if (el) el.textContent = SYNC_TEXT[state] || '';
  }

  function connect() {
    if (!window.claude || typeof window.claude.use !== 'function') { setSync('local'); return; }
    setSync('wait');
    const timer = setTimeout(() => { if (!live) setSync('stale'); }, 10000);
    Promise.resolve()
      .then(() => window.claude.use('db'))
      .then(d => {
        if (!d) { clearTimeout(timer); setSync('local'); return; }
        db = d;
        db.collection('marks').onSnapshot(snap => {
          const fresh = {};
          snap.docs.forEach(doc => { const m = cleanMark(doc.data()); if (m && where[doc.id]) fresh[doc.id] = m; });
          if (!snap.metadata.fromCache) { live = true; clearTimeout(timer); }
          // The database is the record once it has answered in full; before that, keep this device's copy too.
          const merged = live ? fresh : Object.assign({}, marks, fresh);
          for (const id in pending) { if (pending[id]) merged[id] = pending[id]; else delete merged[id]; }
          marks = merged;
          saveLocal();
          // A lesson still on its overview may have saved answers now: let it pick the right question.
          for (const k in ui.step) { if (ui.step[k] === -1) delete ui.step[k]; }
          render();
          if (live) { setSync('ok'); for (const id in pending) push(id); }
        }, () => { clearTimeout(timer); live = false; setSync('stale'); });
      })
      .catch(() => { clearTimeout(timer); setSync('local'); });
  }

  // ── naming ─────────────────────────────────────────────────────
  const unitLessons = w => lessons.filter(it => it.week === w);
  const lessonNo = it => it.week + '.' + (unitLessons(it.week).indexOf(it) + 1);
  const labelOf = it => (it.kind === 'day' ? 'Lesson ' + lessonNo(it) : it.id === 't4' ? 'Final test' : 'Unit ' + it.week + ' test');
  const titleOf = it => (it.kind === 'day' ? it.title : it.id === 't4' ? 'Final test' : 'Unit ' + it.week + ' test');
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  function fmtLeft(ms) {
    const t = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  }
  const isOpen = (id, k) => !!(ui.open[id] && ui.open[id][k]);

  // ── shared pieces ──────────────────────────────────────────────
  function panel(kind, label, text, id) {
    const isNew = ui.fresh === id + kind;
    return '<div class="panel ' + kind + (isNew ? ' new' : '') + '"><span class="lab">' + label + '</span><div class="prose math">' + rich(text) + '</div></div>';
  }
  function gradePair(id) {
    const g = graded(id);
    return '<div class="pair">' +
      '<button class="btn miss" data-act="miss" data-id="' + id + '" aria-pressed="' + (g === 'miss') + '">' + ICON.cross + 'Missed it</button>' +
      '<button class="btn good" data-act="got" data-id="' + id + '" aria-pressed="' + (g === 'got') + '">' + ICON.check + 'Got it</button></div>';
  }
  function statusIcon(it) {
    const s = statusOf(it);
    if (s.done) return '<span class="st done' + (s.miss ? ' mixed' : '') + '">' + ICON.check + '</span>';
    if (s.started || (ui.test && ui.test.id === it.id)) return '<span class="st part"></span>';
    return '<span class="st"></span>';
  }

  // ── course home ────────────────────────────────────────────────
  function courseView() {
    const answered = allPids.filter(graded).length;
    const pct = Math.round(100 * answered / allPids.length);
    const lessonsDone = lessons.filter(d => statusOf(d).done).length;
    const next = items.find(it => !statusOf(it).done);
    const rq = reviewIds();
    let h = '';

    if (ui.test && ui.test.phase === 'run') {
      const t = byId[ui.test.id];
      h += '<section class="resume"><p class="kicker">Test in progress</p><h1>' + esc(titleOf(t)) + '</h1>' +
        '<p class="sub"><span class="num js-left">' + fmtLeft(ui.test.endsAt - Date.now()) + '</span> left on the clock</p>' +
        '<a class="btn on-brand" href="#' + t.id + '">Return to test</a></section>';
    } else if (next) {
      const s = statusOf(next);
      const kicker = s.started ? 'Continue' : answered ? 'Up next' : 'Start here';
      const sub = next.kind === 'day'
        ? (s.started ? (s.got + s.miss) + ' of ' + s.total + ' questions answered' : s.total + ' questions · about 30 minutes')
        : next.minutes + ' minutes · ' + next.problems.length + ' questions · no notes';
      h += '<section class="resume"><p class="kicker">' + kicker + '</p>' +
        '<h1>' + esc(next.kind === 'day' ? lessonNo(next) + '  ' + next.title : titleOf(next)) + '</h1><p class="sub">' + sub + '</p>' +
        '<a class="btn on-brand" href="#' + next.id + '">' + (s.started ? 'Continue' : next.kind === 'day' ? 'Start lesson' : 'Open test') + '</a>' +
        '<div class="meter" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
        '<div class="meta num"><span>' + pct + '% complete</span><span>' + lessonsDone + ' of ' + lessons.length + ' lessons</span></div></section>';
    } else {
      h += '<section class="resume"><p class="kicker">Course complete</p><h1>All 20 lessons and 4 tests finished</h1>' +
        '<p class="sub">Clear anything left in Review and you are ready for the first week of class.</p>' +
        '<div class="meter"><i style="width:100%"></i></div></section>';
    }

    if (MOVED) {
      h += '<div class="install"><span><b>Calc I Prep has moved</b> to <a href="' + NEW_HOME + '">calc1500learningzone.com</a>. ' +
        'To bring your progress, copy a transfer code at the bottom of this page first.</span></div>';
    }

    if (showInstallHint() && !MOVED) {
      h += '<div class="install"><span><b>Use it like an app.</b> ' + (isIOS
        ? 'In Safari, tap Share, then Add to Home Screen.'
        : 'Open your browser menu and choose Install or Add to Home screen.') +
        ' It works offline.</span><button class="link" data-act="nohint">Dismiss</button></div>';
    }

    if (rq.length) {
      h += '<a class="notice" href="#review"><span>' + plural(rq.length, 'question') + ' waiting in Review</span>' + ICON.chev + '</a>';
    }

    for (const w of weeks) {
      const list = items.filter(it => it.week === w.n);
      const done = list.filter(it => statusOf(it).done).length;
      h += '<section class="unit"><div class="unit-head"><h2>Unit ' + w.n + ' · ' + esc(w.title) + '</h2><span class="count num">' + done + ' of ' + list.length + '</span></div><ul class="rows">';
      for (const it of list) {
        const s = statusOf(it);
        const meta = s.done ? s.got + '/' + s.total
          : ui.test && ui.test.id === it.id ? (ui.test.phase === 'run' ? 'Running' : 'Grade it')
          : s.started ? (s.got + s.miss) + ' of ' + s.total
          : it.kind === 'test' ? it.minutes + ' min' : '';
        h += '<li><a class="rowlink" href="#' + it.id + '">' + statusIcon(it) +
          '<span class="t">' + (it.kind === 'day' ? '<b class="num">' + lessonNo(it) + '</b>&ensp;' + esc(it.title) : '<b>' + esc(titleOf(it)) + '</b><small>Timed, closed notes</small>') + '</span>' +
          '<span class="m num">' + meta + '</span><span class="chev">' + ICON.chev + '</span></a></li>';
      }
      h += '</ul></section>';
    }

    h += '<details class="how"><summary>How this course works</summary><ol>' +
      '<li>Each lesson has five questions. Work every one on paper before you check it.</li>' +
      '<li>Mark each question honestly. Anything you miss goes to Review.</li>' +
      '<li>Start each day by clearing Review from a blank page, then do one new lesson.</li>' +
      '<li>Each unit ends with a timed, closed-notes test.</li></ol></details>';

    h += '<details class="how"' + (ui.xferOpen ? ' open' : '') + '><summary>Move progress to another device</summary><div class="xfer">' +
      '<p>On the device that has your progress, copy a transfer code. On the new one, paste it here.</p>' +
      '<button class="btn" data-act="xcopy">Copy transfer code</button>' +
      '<label for="xfer" class="small muted">Transfer code</label>' +
      '<textarea id="xfer" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste a code that starts with CP1."></textarea>' +
      '<button class="btn primary" data-act="ximport">Import progress</button>' +
      (ui.xmsg ? '<span class="toast" role="status">' + esc(ui.xmsg) + '</span>' : '') + '</div></details>';

    h += '<footer class="foot"><span id="sync" role="status">' + esc(SYNC_TEXT[ui.sync]) + '</span>' +
      '<button class="link" data-act="copy">Copy progress report</button>' +
      (ui.toast ? '<span class="toast" role="status">' + esc(ui.toast) + '</span>' : '') +
      '<span>A free review tool built by John T. Dalton. Not an official course resource. ' +
      'Found a mistake? <a href="https://github.com/JTD03/calc-prep/issues" target="_blank" rel="noopener">Report it</a>.</span></footer>';
    return h;
  }

  // ── lesson player ──────────────────────────────────────────────
  function stepOf(it) {
    const n = it.problems.length;
    let k = ui.step[it.id];
    if (k === undefined) {
      const s = statusOf(it);
      k = s.done ? n : s.started ? it.problems.findIndex((_, i) => !graded(pidOf(it, i))) : -1;
      ui.step[it.id] = k;
    }
    return Math.max(-1, Math.min(n, k));
  }
  function stepper(it, k) {
    let h = '<div class="steps" role="group" aria-label="Questions">';
    it.problems.forEach((_, i) => {
      const g = graded(pidOf(it, i));
      h += '<button class="' + (g || '') + '" data-act="go" data-id="' + it.id + '" data-k="' + i + '"' + (i === k ? ' aria-current="step"' : '') +
        ' aria-label="Question ' + (i + 1) + (g === 'got' ? ', correct' : g === 'miss' ? ', missed' : '') + '"><i></i></button>';
    });
    return h + '</div>';
  }

  function lessonView(it) {
    const n = it.problems.length;
    const k = stepOf(it);
    const s = statusOf(it);
    const idx = items.indexOf(it);
    const nxt = items[idx + 1];
    let h = '<a class="back" href="#course">' + ICON.back + 'Course</a>' +
      '<div class="lhead"><p class="where">Unit ' + it.week + ' · Lesson ' + lessonNo(it) + '</p><h1>' + esc(it.title) + '</h1></div>';

    if (k === -1) {
      h += '<section class="sheet"><div class="prose lead math">' + rich(it.why) + '</div>' +
        '<ul class="facts"><li>' + n + ' questions, one at a time</li><li>Paper and pencil. Work each one fully before checking.</li><li>Missed questions are added to Review.</li></ul></section>' +
        '<div class="bar one"><button class="btn primary" data-act="go" data-id="' + it.id + '" data-k="0">Start practice</button></div>';
      return h;
    }

    if (k === n) {
      const missed = it.problems.map((_, i) => pidOf(it, i)).filter(id => graded(id) === 'miss').length;
      h += stepper(it, -1) + '<section class="sheet">' +
        (s.done
          ? '<p class="where muted small">Lesson complete</p><p class="big num">' + s.got + ' of ' + n + ' correct</p>' +
            '<p>' + (missed ? plural(missed, 'question') + ' added to Review. Redo ' + (missed === 1 ? 'it' : 'them') + ' tomorrow from a blank page.' : 'Nothing missed. If any felt shaky, add them to Review anyway.') + '</p>'
          : '<p class="big num">' + (s.got + s.miss) + ' of ' + n + ' answered</p><p>Finish the remaining questions to complete this lesson.</p>') +
        '<ul class="results">';
      it.problems.forEach((_, i) => {
        const g = graded(pidOf(it, i));
        h += '<li><button data-act="go" data-id="' + it.id + '" data-k="' + i + '"><span>Question ' + (i + 1) + '</span>' +
          (g ? '<span class="chip ' + g + '">' + (g === 'got' ? 'Correct' : 'Missed') + '</span>' : '<span class="muted small">Not answered</span>') + '</button></li>';
      });
      h += '</ul></section><div class="bar' + (s.done && nxt ? '' : ' one') + '">' +
        (s.done && nxt ? '<a class="btn" href="#course">Course</a><a class="btn primary" href="#' + nxt.id + '">Next: ' + esc(labelOf(nxt)) + '</a>' : '<a class="btn primary" href="#course">Back to course</a>') + '</div>';
      return h;
    }

    const id = pidOf(it, k);
    const p = it.problems[k];
    const g = graded(id);
    const shown = isOpen(id, 'a') || !!g;
    h += stepper(it, k) + '<div class="steps-label"><span>Question ' + (k + 1) + ' of ' + n + '</span>' + (inReview(id) ? '<span>In Review</span>' : '') + '</div>';
    h += '<section class="sheet"><div class="prose math">' + rich(p.q) + '</div>';
    if (p.h && isOpen(id, 'h')) h += panel('hint', 'Hint', p.h, id);
    if (shown) {
      h += panel('ans', 'Answer', p.a, id);
      if (p.w) h += panel('watch', 'Common mistake', p.w, id);
      h += '<p class="ask">Compare with your paper. How did it go?</p>' + gradePair(id) +
        '<button class="link" data-act="flag" data-id="' + id + '">' + (inReview(id) ? 'Remove from Review' : 'Got it but shaky? Add to Review') + '</button>';
    }
    h += '</section>';
    if (!shown) {
      h += '<div class="bar">' +
        (p.h ? '<button class="btn" data-act="hint" data-id="' + id + '" aria-expanded="' + isOpen(id, 'h') + '">' + (isOpen(id, 'h') ? 'Hide hint' : 'Hint') + '</button>' : '<span></span>') +
        '<button class="btn primary" data-act="ans" data-id="' + id + '">Check answer</button></div>';
    } else {
      const last = k === n - 1;
      h += '<div class="bar"><button class="btn" data-act="go" data-id="' + it.id + '" data-k="' + (k - 1) + '">' + (k === 0 ? 'Overview' : 'Previous') + '</button>' +
        '<button class="btn primary" data-act="go" data-id="' + it.id + '" data-k="' + (k + 1) + '">' + (!g ? 'Skip for now' : last ? 'Finish lesson' : 'Next question') + '</button></div>';
    }
    return h;
  }

  // ── review ─────────────────────────────────────────────────────
  function reviewView() {
    const rq = reviewIds();
    let h = '<a class="back" href="#course">' + ICON.back + 'Course</a>';
    if (!rq.length) {
      return h + '<div class="lhead"><p class="where">Review</p><h1>Nothing to review</h1></div>' +
        '<section class="sheet"><p>Questions you miss are added here automatically, along with anything you choose to add. Start each day by clearing this list.</p></section>' +
        '<div class="bar one"><a class="btn primary" href="#course">Back to course</a></div>';
    }
    if (ui.rIdx >= rq.length) {
      return h + '<div class="lhead"><p class="where">Review</p><h1>That’s the whole list</h1></div>' +
        '<section class="sheet"><p class="big num">' + rq.length + ' still in Review</p><p>Give ' + (rq.length === 1 ? 'it' : 'them') + ' a day, then try again from a blank page.</p></section>' +
        '<div class="bar"><button class="btn" data-act="ragain">Go again</button><a class="btn primary" href="#course">Back to course</a></div>';
    }
    const id = rq[ui.rIdx];
    const { it, i, p } = where[id];
    const rid = 'r:' + id;   // Review keeps its own shown/hidden state, so an answer opened in a lesson stays hidden here.
    const shown = isOpen(rid, 'a');
    h += '<div class="lhead"><p class="where">Review · ' + (ui.rIdx + 1) + ' of ' + rq.length + '</p><h1>' + esc(titleOf(it)) + '</h1></div>' +
      '<div class="steps-label"><span>From ' + esc(labelOf(it)) + ', question ' + (i + 1) + '</span></div>' +
      '<section class="sheet"><div class="prose math">' + rich(p.q) + '</div>';
    if (p.h && isOpen(rid, 'h')) h += panel('hint', 'Hint', p.h, rid);
    if (shown) {
      h += panel('ans', 'Answer', p.a, rid);
      if (p.w) h += panel('watch', 'Common mistake', p.w, rid);
    } else {
      h += '<p class="muted small">Blank page, no notes. Work it fully before you check.</p>';
    }
    h += '</section>';
    h += shown
      ? '<div class="bar"><button class="btn" data-act="rkeep" data-id="' + id + '">Still shaky</button><button class="btn primary" data-act="rclear" data-id="' + id + '">Got it cold</button></div>'
      : '<div class="bar">' + (p.h ? '<button class="btn" data-act="hint" data-id="' + rid + '" aria-expanded="' + isOpen(rid, 'h') + '">' + (isOpen(rid, 'h') ? 'Hide hint' : 'Hint') + '</button>' : '<span></span>') +
        '<button class="btn primary" data-act="ans" data-id="' + rid + '">Check answer</button></div>';
    return h;
  }

  // ── unit tests ─────────────────────────────────────────────────
  function testView(it) {
    const s = statusOf(it);
    const mine = ui.test && ui.test.id === it.id ? ui.test : null;
    const other = ui.test && ui.test.id !== it.id && ui.test.phase === 'run' ? byId[ui.test.id] : null;
    const ids = it.problems.map((_, i) => pidOf(it, i));
    let h = '<a class="back" href="#course">' + ICON.back + 'Course</a>' +
      '<div class="lhead"><p class="where">Unit ' + it.week + ' · Timed test</p><h1>' + esc(titleOf(it)) + '</h1></div>';

    if (mine && mine.phase === 'run') {
      h += '<div class="timer" role="timer" aria-label="Time left"><div><div class="lab">Time left</div><div class="t js-left">' + fmtLeft(mine.endsAt - Date.now()) + '</div></div>' +
        '<span class="lab">Closed notes · paper only</span></div><section class="sheet"><ol class="exam">';
      ids.forEach(id => { h += '<li><div class="body"><div class="prose math">' + rich(where[id].p.q) + '</div></div></li>'; });
      h += '</ol></section><div class="bar one"><button class="btn primary" data-act="finish" data-id="' + it.id + '">Submit and grade</button></div>';
      return h;
    }

    if (mine || s.started) {
      h += '<section class="sheet">' +
        (s.done
          ? '<p class="big num">' + s.got + ' of ' + s.total + '</p><p>' + (s.miss ? 'Missed questions are in Review. A slip under time pressure counts as a miss, because that is what this test is for.' : 'A clean test with closed notes. That is the standard for class.') + '</p>'
          : (mine && mine.timeUp ? '<span class="chip miss">Time is up</span>' : '') + '<p class="ask">Grade your paper</p><p>Mark a question correct only if your final answer matches. ' + (s.got + s.miss) + ' of ' + s.total + ' graded.</p>') +
        '</section><section class="sheet"><ol class="exam">';
      ids.forEach(id => {
        const p = where[id].p;
        h += '<li><div class="body"><div class="prose math">' + rich(p.q) + '</div>' + panel('ans', 'Answer', p.a, id) + (p.w ? panel('watch', 'Common mistake', p.w, id) : '') + gradePair(id) + '</div></li>';
      });
      h += '</ol></section>';
      if (s.done) h += '<div class="bar one"><a class="btn primary" href="#course">Back to course</a></div>';
      return h;
    }

    h += '<section class="sheet"><ul class="facts">' +
      '<li>' + it.minutes + ' minutes for ' + it.problems.length + ' questions</li>' +
      '<li>Paper and pencil only. Close your notes.</li>' +
      '<li>No hints. Answers stay hidden until you submit.</li>' +
      '<li>You grade it afterward, and misses go to Review.</li></ul>' +
      (other ? '<p class="muted small">' + esc(titleOf(other)) + ' is still running. Finish it first.</p>' : '') + '</section>';
    if (!other) h += '<div class="bar one"><button class="btn primary" data-act="start" data-id="' + it.id + '">Start ' + it.minutes + '-minute test</button></div>';
    return h;
  }

  // ── render and routing ─────────────────────────────────────────
  function currentView() {
    const h = location.hash.replace(/^#/, '');
    if (byId[h]) return h;
    return h === 'review' || h === 'retest' ? 'review' : 'course';
  }
  function render() {
    const v = currentView();
    const active = document.activeElement && app.contains(document.activeElement) ? document.activeElement : null;
    const key = active && active.dataset.act ? '[data-act="' + active.dataset.act + '"]' + (active.dataset.id ? '[data-id="' + active.dataset.id + '"]' : '') + (active.dataset.k ? '[data-k="' + active.dataset.k + '"]' : '') : null;
    const it = byId[v];
    app.innerHTML = it ? (it.kind === 'day' ? lessonView(it) : testView(it)) : v === 'review' ? reviewView() : courseView();
    ui.fresh = '';
    if (key) { const el = app.querySelector(key); if (el) el.focus({ preventScroll: true }); }
    const n = reviewIds().length;
    const c = document.getElementById('review-count');
    c.textContent = n; c.hidden = n === 0;
    const tc = document.getElementById('tab-course'), tr = document.getElementById('tab-review');
    tc.removeAttribute('aria-current'); tr.removeAttribute('aria-current');
    if (v === 'review') tr.setAttribute('aria-current', 'page'); else if (v === 'course') tc.setAttribute('aria-current', 'page');
  }
  const toTop = () => window.scrollTo(0, 0);

  function reportText() {
    const line = id => { const { it, i } = where[id]; return '  ' + labelOf(it) + ' q' + (i + 1) + ' (' + titleOf(it) + ') [' + id + ']'; };
    const missed = allPids.filter(id => graded(id) === 'miss');
    const rq = reviewIds();
    const out = ['Calc I Prep progress report',
      'Lessons complete: ' + lessons.filter(d => statusOf(d).done).length + '/' + lessons.length,
      'Tests: ' + (tests.filter(t => statusOf(t).done).map(t => labelOf(t) + ' ' + statusOf(t).got + '/' + statusOf(t).total).join(', ') || 'none yet'),
      'Missed (' + missed.length + '):'].concat(missed.map(line));
    out.push('Still in Review (' + rq.length + '):');
    return out.concat(rq.map(line)).join('\n');
  }

  app.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act, id = b.dataset.id;
    if (act === 'hint' || act === 'ans') {
      const k = act === 'hint' ? 'h' : 'a';
      const on = !isOpen(id, k);
      ui.open[id] = Object.assign({}, ui.open[id], { [k]: on });
      if (on) ui.fresh = id + (k === 'h' ? 'hint' : 'ans');
      render();
    } else if (act === 'got') {
      const g = graded(id);
      if (g === 'got') setMark(id, { r: inReview(id), c: marks[id] && marks[id].c });
      else setMark(id, { s: 'got', r: g === 'miss' ? false : inReview(id) });
      endTestIfDone(id); render();
    } else if (act === 'miss') {
      if (graded(id) === 'miss') setMark(id, null);
      else setMark(id, { s: 'miss', r: true });
      endTestIfDone(id); render();
    } else if (act === 'flag') {
      setMark(id, { s: graded(id), r: !inReview(id), c: marks[id] && marks[id].c });
      render();
    } else if (act === 'go') {
      ui.step[id] = Number(b.dataset.k);
      render(); toTop();
    } else if (act === 'rclear') {
      delete ui.open['r:' + id];
      setMark(id, { s: graded(id), r: false, c: true });
      render(); toTop();
    } else if (act === 'rkeep') {
      delete ui.open['r:' + id];
      ui.rIdx += 1;
      render(); toTop();
    } else if (act === 'ragain') {
      ui.rIdx = 0;
      render(); toTop();
    } else if (act === 'start') {
      if (ui.test && ui.test.phase === 'run') return;
      ui.test = { id, endsAt: Date.now() + byId[id].minutes * 60000, phase: 'run', timeUp: false };
      saveLocal(); render(); toTop();
    } else if (act === 'finish') {
      if (ui.test && ui.test.id === id) { ui.test.phase = 'grade'; saveLocal(); render(); toTop(); }
    } else if (act === 'xcopy') {
      const said = msg => { ui.xmsg = msg; ui.xferOpen = true; render(); };
      const code = 'CP1.' + btoa(JSON.stringify(marks));
      try {
        navigator.clipboard.writeText(code).then(
          () => said('Copied. Paste it on your other device.'),
          () => { said('Copying is blocked here. Select the code in the box and copy it.'); document.getElementById('xfer').value = code; });
      } catch (err) { said('Copying is blocked here. Select the code in the box and copy it.'); document.getElementById('xfer').value = code; }
    } else if (act === 'ximport') {
      const raw = (document.getElementById('xfer').value || '').trim();
      let added = 0, ok = false;
      try {
        if (raw.slice(0, 4) === 'CP1.') {
          const o = JSON.parse(atob(raw.slice(4)));
          if (o && typeof o === 'object') {
            ok = true;
            for (const pid in o) {
              const m = cleanMark(o[pid]);
              if (!m || !where[pid]) continue;
              const have = marks[pid];
              if (have && String(have.at || '') >= String(m.at || '')) continue;   // keep the newer answer
              setMark(pid, m); added += 1;
            }
          }
        }
      } catch (err) { ok = false; }
      ui.xmsg = !ok ? 'That code did not work. Copy it again and paste the whole thing.'
        : added ? 'Imported ' + plural(added, 'answer') + '.' : 'Nothing new to import. This device is already up to date.';
      ui.xferOpen = true; render();
    } else if (act === 'nohint') {
      try { localStorage.setItem(LS + '.nohint', '1'); } catch (err) { /* ignore */ }
      hintOff = true; render();
    } else if (act === 'copy') {
      const done = msg => { ui.toast = msg; render(); };
      try {
        navigator.clipboard.writeText(reportText()).then(
          () => done('Copied. Paste it into a chat with Claude.'),
          () => done('Copying is blocked here.'));
      } catch (err) { done('Copying is blocked here.'); }
    }
  });

  function endTestIfDone(id) {
    const it = where[id].it;
    if (ui.test && ui.test.id === it.id && ui.test.phase === 'grade' && statusOf(it).done) { ui.test = null; saveLocal(); }
  }

  // The clock only touches its own text; the view re-renders once, when time runs out.
  setInterval(() => {
    if (!ui.test || ui.test.phase !== 'run') return;
    const left = ui.test.endsAt - Date.now();
    if (left <= 0) { ui.test.phase = 'grade'; ui.test.timeUp = true; saveLocal(); render(); return; }
    document.querySelectorAll('.js-left').forEach(el => { el.textContent = fmtLeft(left); });
  }, 500);

  window.addEventListener('hashchange', () => {
    ui.toast = ''; ui.rIdx = 0;
    for (const k in ui.open) { if (k.slice(0, 2) === 'r:') delete ui.open[k]; }
    render(); toTop();
  });

  function start(data) {
    if (data && data.open && typeof data.open === 'object') ui.open = data.open;
    if (data && data.step && typeof data.step === 'object') ui.step = data.step;
    loadLocal();
    render();
    connect();
  }
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ open: ui.open, step: ui.step }));
  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start);
  else start((window.claude && window.claude.hot && window.claude.hot.data) || {});
})();
