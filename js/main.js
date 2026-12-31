// Steven Widinata — site scripts
'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Language (EN/ID) ---------- */
let lang = 'en';
const t = (s) => (lang === 'id' && ID[s]) || s;

(() => {
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const EN_META = { title: document.title, description: $('meta[name="description"]').content };

  // 1. Elements whose inner markup is a key (e.g. headings with an <em>)
  const els = $$('body *').filter((el) => el.children.length && !el.closest('svg, script') && ID[norm(el.innerHTML)]);
  els.forEach((el) => { el.dataset.i18nEl = ''; el._en = norm(el.innerHTML); });

  // 2. Plain text nodes outside those elements
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const key = norm(n.nodeValue);
    if (key && ID[key] && !n.parentElement.closest('[data-i18n-el], script')) {
      const [, lead, trail] = n.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);
      texts.push({ n, key, lead, trail });
    }
  }

  // 3. Attributes
  const attrs = [];
  $$('[aria-label], img[alt]').forEach((el) => ['aria-label', 'alt'].forEach((a) => {
    const v = el.getAttribute(a);
    if (v && ID[v]) attrs.push({ el, a, key: v });
  }));

  const btn = $('.lang-toggle');
  const apply = (next) => {
    lang = next;
    const id = lang === 'id';
    document.documentElement.lang = lang;
    els.forEach((el) => { el.innerHTML = id ? ID[el._en] : el._en; });
    texts.forEach(({ n, key, lead, trail }) => { n.nodeValue = lead + (id ? ID[key] : key) + trail; });
    attrs.forEach(({ el, a, key }) => el.setAttribute(a, id ? ID[key] : key));
    const meta = id ? ID_META : EN_META;
    document.title = meta.title;
    $('meta[name="description"]').content = meta.description;
    btn.textContent = id ? 'ID' : 'EN';
    btn.setAttribute('aria-label', id ? 'Ganti bahasa ke English' : 'Switch language to Bahasa Indonesia');
    document.dispatchEvent(new Event('langchange'));
  };

  btn.addEventListener('click', () => {
    const next = lang === 'id' ? 'en' : 'id';
    localStorage.setItem('lang', next);
    apply(next);
  });
  apply(localStorage.getItem('lang') || (navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en'));
})();


/* ---------- Header: scrolled state, mobile menu, active link ---------- */
(() => {
  const header = $('.header');
  const nav = $('#nav');
  const toggle = $('.menu-toggle');

  // scrolled past 20px: watched with a 20px marker at the top of the page, so scrolling never reads layout
  const mark = Object.assign(document.createElement('div'), { ariaHidden: 'true' });
  mark.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:20px;pointer-events:none;visibility:hidden';
  document.body.prepend(mark);
  new IntersectionObserver(([e]) => header.classList.toggle('is-scrolled', !e.isIntersecting)).observe(mark);

  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', t(open ? 'Close menu' : 'Open menu'));
    document.body.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('.nav__link').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });

  // Highlight the link of the section currently in view
  const links = new Map($$('.nav__link').map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
      const a = links.get(en.target.id);
      if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => spy.observe(s));
})();


/* ---------- Journey: the path fills and stars light up as you scroll ---------- */
(() => {
  const line = $('.timeline');
  if (!line) return;
  const items = $$('.timeline__item', line);
  const stars = items.map((it) => $('.timeline__star', it));
  let ticking = false;

  const update = () => {
    ticking = false;
    // read every position first, then write, so the browser lays out once a frame
    const r = line.getBoundingClientRect();
    const tops = stars.map((s) => s.getBoundingClientRect().top);
    const mark = innerHeight * .6; // the "reading point" on screen
    const p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
    line.style.setProperty('--progress', p.toFixed(4));
    items.forEach((it, i) => it.classList.toggle('is-lit', tops[i] < mark));
  };
  // only measured while the path is near the screen; it is brought up to date the moment it comes near
  let near = false;
  const onScroll = () => { if (near && !ticking) { ticking = true; requestAnimationFrame(update); } };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; update(); }, { rootMargin: '150px 0px' }).observe(line);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
})();

/* ---------- Journey constellation: each chapter is a star on a path that climbs to the top right ---------- */
(() => {
  const sky = $('.sky'), line = $('.timeline');
  if (!sky || !line) return;
  const items = $$('.timeline__item', line);
  const n = items.length;
  if (n < 2) return;
  sky.hidden = false;
  const svg = $('.sky__lines', sky), label = $('.sky__label', sky);
  const NS = 'http://www.w3.org/2000/svg';

  // a rising path from bottom left to top right, nudged left and right so it reads as a constellation, not a ruler
  // (a gentle S-bend plus small nudges, tuned so neighbouring stars stay at least ~35px apart)
  const JX = [0, 2, -2, 1, -1, 2, -2, 1, -1, 2];
  const JY = [0, -1, 1, -1, 1, -1, 1, -1, 1, -1];
  const pts = items.map((_, i) => {
    const k = i / (n - 1);
    const edge = i === 0 || i === n - 1;
    return {
      x: 14 + k * 72 - 8 * Math.sin(k * Math.PI * 2) + (edge ? 0 : JX[i % JX.length]),
      y: 128 - k * 116 + (edge ? 0 : JY[i % JY.length]),
    };
  });

  // the thread between neighbouring stars: drawn in when the later star lights; the last one is dashed, it isn't finished
  const segs = pts.slice(1).map((p, i) => {
    const l = document.createElementNS(NS, 'line');
    const a = pts[i];
    l.setAttribute('x1', a.x); l.setAttribute('y1', a.y); l.setAttribute('x2', p.x); l.setAttribute('y2', p.y);
    l.setAttribute('pathLength', '1');
    l.setAttribute('class', `sky__seg${i === n - 2 && items[n - 1].querySelector('.timeline__star--next') ? ' sky__seg--next' : ''}`);
    svg.append(l);
    return l;
  });

  const nameOf = (it) => {
    const h = $('h3', it) || $('.timeline__chapter', it);
    const when = $('time', it);
    const name = h ? [...h.childNodes].filter((c) => c.nodeName !== 'TIME').map((c) => c.textContent).join('').replace(/→/g, '').trim() : '';
    return { name, when: when && when.closest('.timeline__meta, .timeline__chapter') ? when.textContent.trim() : '' };
  };

  const stars = items.map((it, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sky__star';
    if ($('.timeline__star--big', it)) b.classList.add('sky__star--big');
    if ($('.timeline__star--next', it)) b.classList.add('sky__star--next');
    b.style.left = `${pts[i].x}%`;
    b.style.top = `${(pts[i].y / 140) * 100}%`;
    b.addEventListener('click', () => it.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }));
    sky.append(b);
    return b;
  });

  const nameAll = () => stars.forEach((b, i) => {
    const { name, when } = nameOf(items[i]);
    b.setAttribute('aria-label', `${t('Go to')} ${name}${when ? `, ${when}` : ''}`);
  });

  let shown = -2;
  const render = () => {
    const lit = items.map((it) => it.classList.contains('is-lit'));
    const cur = lit.lastIndexOf(true);
    stars.forEach((b, i) => { b.classList.toggle('is-lit', lit[i]); b.classList.toggle('is-current', i === cur); });
    segs.forEach((s, i) => s.classList.toggle('is-drawn', lit[i + 1]));
    if (cur === shown) return;
    shown = cur;
    if (cur < 0) { label.classList.remove('is-on'); return; }
    const { name, when } = nameOf(items[cur]);
    label.innerHTML = `${when ? `<span>${when}</span>` : ''}${name}`;
    // the path climbs to the top right, so the earlier star is below left and the next above right:
    // the label sits in an empty corner, below right, or above left near the edge
    label.classList.toggle('is-left', pts[cur].x > 62);
    label.style.left = `${pts[cur].x}%`;
    label.style.top = `${(pts[cur].y / 140) * 100}%`;
    label.classList.remove('is-on');
    void label.offsetWidth; // restart the fade for the new chapter
    label.classList.add('is-on');
  };

  // follow the timeline's own lit stars rather than measuring the page again
  const mo = new MutationObserver(render);
  items.forEach((it) => mo.observe(it, { attributes: true, attributeFilter: ['class'] }));
  nameAll();
  render();
  // names follow the language switch
  const langBtn = $('.lang-toggle');
  if (langBtn) langBtn.addEventListener('click', () => setTimeout(() => { nameAll(); shown = -2; render(); }, 0));
})();


/* ---------- Toast + copy-to-clipboard (Discord has no profile URL) ---------- */
const toast = (() => {
  const el = $('.toast');
  let timer;
  return (msg) => {
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  };
})();

$$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(btn.dataset.copy);
    toast(`${t('Copied to clipboard')}: ${btn.dataset.copy}`);
  } catch {
    toast(`Discord: ${btn.dataset.copy}`);
  }
}));

$$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

/* ---------- Scroll reveal ---------- */
(() => {

  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    setTimeout(() => { en.target.style.transitionDelay = ''; }, 1200); // keep hover snappy afterwards
    io.unobserve(en.target);
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });

  // stagger siblings inside the same grid
  $$('.reveal').forEach((el) => {
    const i = [...el.parentElement.children].filter((c) => c.classList.contains('reveal')).indexOf(el);
    el.style.transitionDelay = `${Math.min(i, 4) * 80}ms`;
    io.observe(el);
  });
})();

/* ---------- Project doors: open the door, walk through, see the project ---------- */
const PROJECTS = {
  mewing: {
    name: 'Mewing Academy',
    kind: 'AI · Education',
    img: 'assets/covers/mewing-academy.webp',
    host: 'mewing-academy-beta.vercel.app',
    url: 'https://mewing-academy-beta.vercel.app',
    code: 'https://github.com/StevenWidinata/Mewing-Academy',
    desc: 'An accessible, AI-powered learning playground for kids. Students answer with their hands: on-device camera AI reads their gestures, so learning stays inclusive for every ability.',
    points: [
      'Students answer questions with hand gestures',
      'The gesture AI runs on the device with MediaPipe',
      'Built so kids of every ability can take part',
    ],
    tech: ['React', 'TypeScript', 'MediaPipe', 'Express'],
  },
  zero: {
    name: 'ZeroSignal',
    kind: 'Games · Full-stack',
    img: 'assets/covers/zerosignal.webp',
    host: 'zerosignal-three.vercel.app',
    url: 'https://zerosignal-three.vercel.app',
    code: 'https://github.com/StevenWidinata/ZeroSignal',
    desc: 'A collection of quick arcade games for killing boredom, with real leaderboards. Every score is checked by the server, so nobody can cheat their way to the top.',
    points: [
      'Fourteen games, from a full-physics slingshot game to Chess, Sudoku and Brick Breaker',
      'Play Chess, Checkers and Sonar online against a friend',
      'The server replays every move, so the leaderboard stays fair',
      'Play straight away, and sign up only to save scores',
    ],
    tech: ['React', 'TypeScript', 'matter-js', 'Rust', 'PostgreSQL'],
  },
  glitch: {
    name: 'Glitch Type',
    kind: 'Games · Typing',
    img: 'assets/covers/glitch-type.webp',
    host: 'glitch-type.vercel.app',
    url: 'https://glitch-type.vercel.app',
    code: 'https://github.com/StevenWidinata/glitch_type',
    desc: 'A neon typing trainer that plays like an arcade. Shoot down word asteroids from a black hole or repair a corrupted transmission before it breaks. No login: everything runs in the browser.',
    points: [
      'Pick a mode by grabbing a crate with a claw machine',
      'A daily challenge, plus stats with a weak-key heatmap',
      'Words in English and Bahasa Indonesia',
    ],
    tech: ['TypeScript', 'Vite', 'Canvas 2D', 'Web Audio', 'matter-js'],
  },
  sketchy: {
    name: 'Sketchy',
    kind: 'Games · Multiplayer',
    img: 'assets/covers/sketchy.webp',
    host: 'sketchy-swart.vercel.app',
    url: 'https://sketchy-swart.vercel.app',
    code: 'https://github.com/StevenWidinata/sketchy',
    desc: 'A realtime drawing and guessing game for 2 to 20 friends. One player draws a word, everyone else races to guess it in chat. Share a 5-letter code and play in any browser, no sign-up.',
    points: [
      '20 word categories, in English or Bahasa Indonesia',
      'Pen, fill bucket and undo, with mouse, finger or stylus',
      'Every drawing replays as a timelapse at the end',
      'Guessers never receive the word, so nobody can peek',
    ],
    tech: ['React', 'TypeScript', 'Supabase Realtime', 'Vercel Functions', 'Canvas 2D'],
  },
  xentinel: {
    name: 'Xentinel',
    kind: 'Games · Brain battles',
    img: 'assets/covers/xentinel.webp',
    host: 'xentinel-ten.vercel.app',
    url: 'https://xentinel-ten.vercel.app',
    code: 'https://github.com/StevenWidinata/xentinel',
    desc: 'Party brain games inspired by the Indonesian TV show Clash of Champions, hosted by Pip the penguin. Mental math, memory, logic and spatial battles to play alone or pass one device around a room. Fan-made and free.',
    points: [
      '22 games, each with its own rules in English and Bahasa Indonesia',
      'Difficulty reads as depth: Shallow, Mid and Deep',
      'Pass one device around with buzzer keys and a live scoreboard',
      'No account: settings and best scores stay in your browser',
    ],
    tech: ['React', 'TypeScript', 'React Router', 'Zustand', 'View Transitions API'],
  },
  reelo: {
    name: 'Reelo',
    kind: 'Android app · Habits',
    img: 'assets/covers/reelo.webp',
    host: 'stevenwidinata.github.io/reelo-site',
    url: 'https://stevenwidinata.github.io/reelo-site/',
    code: 'https://github.com/OneillAlim/reelo',
    cta: 'Get the app',
    desc: 'An Android app that keeps your TikTok streaks alive and counts the reels you watch on TikTok, YouTube Shorts and Instagram, with a pixel mascot that gets tired the more you scroll.',
    points: [
      'Sends your streak messages for you every night at 00.00',
      'Counts new reels, not swipes, so scrolling back never counts twice',
      'Four pixel mascots, one for each app, with five moods',
      'No internet permission: your data never leaves the phone',
    ],
    tech: ['Kotlin', 'Android', 'Accessibility Service', 'Home screen widgets'],
  },
  lyso: {
    name: 'Lysogenic',
    kind: 'Game · Being built',
    img: 'assets/covers/lysogenic.webp',
    host: 'lysogenic.vercel.app',
    url: 'https://lysogenic.vercel.app',
    code: 'https://github.com/StevenWidinata/Lysogenic',
    cta: 'See the game',
    desc: "A 3D exploration adventure where you play a germ inside a living body. Slip into cells, hide in them or burst them open, and spread from organ to organ before the body learns your shape. It's still being built, browser first.",
    points: [
      'Hide in a cell to spread quietly, or burst it into a swarm of copies',
      'The lungs breathe and the heart beats, and every level moves with them',
      'Antibodies learn your spike, so you mutate to lose them',
      'The bloodstream and the lungs are built so far',
    ],
    tech: ['Unity 6', 'C#', 'WebGL', 'Canvas 2D', 'GSAP'],
  },
  trasher: {
    name: 'Trasher',
    kind: 'AI · Recycling',
    img: 'assets/covers/trasher.webp',
    host: 'trasher-seven.vercel.app',
    url: 'https://trasher-seven.vercel.app',
    code: 'https://github.com/StevenWidinata/trasher',
    desc: 'A garbage sorting station that runs in your browser. Hold a piece of trash up to the camera and an on-device model works out what it is, throws it in the right truck and sends the truck off.',
    points: [
      'Seven trucks: organic, plastic, paper, glass, metal, e-waste and residual',
      'Camera frames never leave the device',
      'Trained on about 70,000 photos, most of them taken in real places',
      'Correct a wrong pick and the station learns from it',
    ],
    tech: ['React', 'TypeScript', 'ONNX Runtime Web', 'WebGPU', 'PyTorch'],
  },
};

/* ---------- The hall: doors on a curved wall; drag, swipe, arrows or keys turn the room ---------- */
const Hall = (() => {
  const hall = $('.hall'), row = $('.hall__row');
  if (!hall || !row) return { bring: async () => {} };
  const slots = $$('.slot', row);
  const prev = $('[data-turn="-1"]', hall), next = $('[data-turn="1"]', hall);
  const STEP = 0.36; // radians between neighbouring doors
  let cur = (slots.length - 1) / 2 | 0, target = cur, spacing = 260, radius = 600, anim = 0;

  const measure = () => {
    const dw = parseFloat(getComputedStyle(row).getPropertyValue('--door-w')) || 196;
    spacing = Math.max(dw * (row.clientWidth < 700 ? 1.5 : 1.15), Math.min(row.clientWidth * .24, dw * 1.45));
    radius = spacing / Math.sin(STEP);
  };

  const layout = () => {
    slots.forEach((el, i) => {
      const o = i - cur, far = Math.abs(o), a = o * STEP;
      const x = Math.sin(a) * radius, z = -(1 - Math.cos(a)) * radius;
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${a.toFixed(4)}rad)`;
      el.style.zIndex = String(100 - Math.round(far * 10));
      const show = far < 2.7;
      el.style.opacity = show ? String(Math.min(1, 2.9 - far)) : '0';
      el.style.visibility = show ? '' : 'hidden';
      el.style.filter = far > .05 ? `brightness(${(1 - Math.min(far, 2.5) * .14).toFixed(2)})` : '';
    });
    prev.disabled = target <= 0;
    next.disabled = target >= slots.length - 1;
  };

  // turn the room to a slot; resolves when it faces you
  const go = (to) => new Promise((done) => {
    target = Math.max(0, Math.min(slots.length - 1, Math.round(to)));
    cancelAnimationFrame(anim);
    const from = cur, dist = target - from;
    const settled = () => { done(); hall.dispatchEvent(new CustomEvent('settle', { detail: slots[target] })); };
    if (reduceMotion || Math.abs(dist) < .001) { cur = target; layout(); settled(); return; }
    const dur = Math.min(900, 380 + Math.abs(dist) * 160), t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      cur = from + dist * (1 - Math.pow(1 - k, 3));
      layout();
      if (k < 1) anim = requestAnimationFrame(tick); else settled();
    };
    anim = requestAnimationFrame(tick);
  });

  const indexOf = (el) => slots.indexOf(el.closest('.slot'));
  const bring = (el) => (indexOf(el) === Math.round(cur) && Math.abs(cur - Math.round(cur)) < .01 ? Promise.resolve() : go(indexOf(el)));

  prev.addEventListener('click', () => go(target - 1));
  next.addEventListener('click', () => go(target + 1));
  hall.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(target + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  // tabbing to a door or mascot turns the room to it
  row.addEventListener('focusin', (e) => { const i = indexOf(e.target); if (i >= 0 && i !== target) go(i); });

  // drag / swipe: only becomes a drag after a few pixels, so clicks still work
  let drag = null, justDragged = false;
  row.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: cur, on: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
  });
  row.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      drag.on = true;
      row.setPointerCapture(e.pointerId);
      row.classList.add('is-dragging');
      cancelAnimationFrame(anim);
    }
    const dt = Math.max(1, e.timeStamp - drag.lt);
    drag.v = (e.clientX - drag.lx) / dt;
    drag.lx = e.clientX; drag.lt = e.timeStamp;
    cur = Math.max(-.4, Math.min(slots.length - .6, drag.from - dx / spacing));
    target = Math.round(cur);
    layout();
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.on) {
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 0);
      row.classList.remove('is-dragging');
      go(cur - drag.v * 160 / spacing);
    }
    drag = null;
  };
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);
  // a drag that ends over a button shouldn't also click it
  row.addEventListener('click', (e) => { if (justDragged) { e.stopPropagation(); e.preventDefault(); } }, true);

  addEventListener('resize', () => { measure(); layout(); });
  measure();
  layout();
  // the mascots' endless idle loops rest while the hall is well out of sight
  new IntersectionObserver(([e]) => hall.classList.toggle('is-away', !e.isIntersecting), { rootMargin: '200px 0px' }).observe(hall);
  // the covers behind each door load only once the hall is close, so the intro and hero load first
  const covers = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    covers.disconnect();
    $$('.door__inside[data-cover]', hall).forEach((el) => { el.style.backgroundImage = `url("${el.dataset.cover}")`; });
  }, { rootMargin: '300px 0px' });
  covers.observe(hall);
  return { bring };
})();

/* ---------- The cast: who waits by which door, their sprite frames, lines and hover tells ----------
   Frame numbers refer to the sprite sheets in assets/mascots (rendered from each project's own drawing code).
   look: how they follow the cursor. flip = turn to face it, swing = lean from where they hang,
   nudge = shift a pixel towards it, eyes = move the pupils (drawn mascots). */
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const CAST = {
  mewy: { blink: 1, trick: [2, 3, 2, 2, 3, 2], fps: 6, end: 2, tell: [3, 3, 3, 3, 3], tellFps: 8, look: 'flip', line: 'Mew! Press start.' },
  ping: { blink: 1, trick: range(16, 27), fps: 12, end: 0, tell: range(2, 15), tellFps: 14, look: 'swing', line: "Hi, I'm Ping. Pick a game, any game." },
  shift: { blink: 1, trick: [...range(3, 10), ...range(3, 10), 2, 2, 2, 2], fps: 12, end: 2, tell: [3, 3, 3, 3, 2, 2], tellFps: 8, look: 'flip', line: 'Ready? Type fast.' },
  reelo: { blink: 1, trick: [2, 2, 2, 2, 2, 2, 2, 2, 2], fps: 10, end: 2, tell: [2, 2, 2, 2, 2], tellFps: 8, look: 'nudge', line: 'Roll it!' },
  raccoon: { look: 'eyes', pupils: '.rc-pupils', reach: 4.5, line: "Draw badly. I'll judge." },
  pip: { blink: 'eyes', look: 'eyes', pupils: '.pip-eyes', reach: 3, line: "I'm Pip. I keep score." },
  lyso: { blink: 'eyes', look: 'eyes', pupils: '.ly-pupil', reach: 4.5, line: "Shh. The body hasn't noticed me yet." },
  whiff: { blink: 'eyes', look: 'eyes', pupils: '.wf-pupils', reach: 4, line: "Hold it up. I'll sniff it out." },
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const spriteFrame = (el, f) => { const s = $('.mascot__sprite', el); if (s) s.style.setProperty('--f', f); };
// play a list of frames once; resolves when done (instantly with reduced motion)
const playFrames = (el, frames, fps, end) => new Promise((done) => {
  if (!frames || reduceMotion || !$('.mascot__sprite', el)) { if (end != null) spriteFrame(el, end); done(); return; }
  let i = 0;
  const id = setInterval(() => {
    spriteFrame(el, frames[i++]);
    if (i >= frames.length) { clearInterval(id); if (end != null) spriteFrame(el, end); done(); }
  }, 1000 / fps);
});
const castOf = (mascot) => (mascot ? CAST[mascot.dataset.mascot] : null);

/* ---------- Entrances: every door opens its own way ----------
   short: clicking the door (about 1.2 s). long: clicking its mascot (2 to 2.5 s), and the mascot leads you in.
   Each entrance gets a ctx { id, door, mascot, cast, ... } and resolves when the doorway may grow to fill the screen.
   It can also give `portal(ctx)` (keyframes for that growth) and `portalEase`. Everything an entrance adds
   through the helpers below is undone on the way back out. */
const greetFirst = async ({ mascot, cast }) => {
  if (!mascot || !cast) return;
  $('.bubble', mascot).textContent = t(cast.line);
  mascot.classList.add('is-trick', 'is-talking');
  await Promise.all([playFrames(mascot, cast.trick, cast.fps, cast.end), wait(1400)]);
  mascot.classList.remove('is-trick');
};
const swingOpen = async ({ door }) => { door.classList.add('is-open'); await wait(420); };
const ENTRANCE_DEFAULT = {
  short: swingOpen,
  long: async (ctx) => { await greetFirst(ctx); await swingOpen(ctx); },
};

// helpers the entrances share
const fxEl = (ctx, cls, parent) => {
  const e = document.createElement('span');
  e.className = cls;
  e.setAttribute('aria-hidden', 'true');
  parent.append(e);
  ctx.fx.push(e);
  return e;
};
const addCls = (ctx, el, cls) => { el.classList.add(cls); ctx.classes.push([el, cls]); };
const mAnim = (ctx, kf, opts) => { const a = ctx.mascot.animate(kf, { fill: 'forwards', ...opts }); a.persist(); ctx.anims.push(a); return a; };
const loopFrames = (ctx, frames, fps) => {
  if (!ctx.mascot) return () => {};
  let i = 0;
  const id = setInterval(() => spriteFrame(ctx.mascot, frames[i++ % frames.length]), 1000 / fps);
  const stop = () => clearInterval(id);
  ctx.stops.push(stop);
  return stop;
};
const centre = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
const frameRect = (ctx) => ($('.booth__window', ctx.door) || $('.door__frame', ctx.door)).getBoundingClientRect();
const say = (ctx) => { if (!ctx.mascot) return; $('.bubble', ctx.mascot).textContent = t(ctx.cast.line); ctx.mascot.classList.add('is-talking'); };
const hush = (ctx) => ctx.mascot && ctx.mascot.classList.remove('is-talking');
// move the mascot by (dx, dy) on screen from wherever it already is, optionally in a hop
const move = (ctx, dx, dy, ms, { lift = 0, scale = 1, easing = 'cubic-bezier(.45,0,.3,1)' } = {}) => {
  if (!ctx.mascot) return Promise.resolve();
  return mAnim(ctx, [
    { transform: 'translate(0px, 0px)' },
    ...(lift ? [{ transform: `translate(${dx * .5}px, ${Math.min(0, dy) - lift}px) scale(${1 - (1 - scale) * .3})`, offset: .45 }] : []),
    { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
  ], { duration: ms, easing, composite: 'add' }).finished;
};
// the mascot goes through the doorway first, getting smaller as it goes in
const walkIn = async (ctx, ms = 380, lift = 16) => {
  if (!ctx.mascot) return;
  hush(ctx);
  addCls(ctx, ctx.mascot, 'is-out');
  const m = centre(ctx.mascot), f = frameRect(ctx);
  mAnim(ctx, [{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: ms });
  await move(ctx, f.left + f.width / 2 - m.x, f.top + f.height * .68 - m.y, ms, { lift, scale: .35, easing: 'cubic-bezier(.5,0,.75,.3)' });
};

// a door's artwork as a picture, for effects that cut it into pieces (decoded once, ahead of time)
const ART = new Map();
const artImage = (door) => {
  if (!ART.has(door)) {
    const svg = $('.door__art', door);
    const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    const img = new Image();
    img.src = src;
    ART.set(door, img.decode().catch(() => {}).then(() => `url("${src}")`));
  }
  return ART.get(door);
};

// Mewing: the door breaks into 8-bit blocks that drop away, starting from where it was hit
const pixelBreak = async (ctx, hit) => {
  const frame = $('.door__frame', ctx.door), img = await artImage(ctx.door);
  const w = frame.offsetWidth, h = frame.offsetHeight, cols = 8, size = w / cols, rows = Math.ceil(h / size);
  const fr = frame.getBoundingClientRect(), ox = (hit.x - fr.left) * (w / fr.width), oy = (hit.y - fr.top) * (h / fr.height);
  const box = fxEl(ctx, 'fx', frame);
  const tiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = document.createElement('span');
      tile.className = 'fx-tile';
      Object.assign(tile.style, {
        left: `${c * size}px`, top: `${r * size}px`, width: `${size + .6}px`, height: `${size + .6}px`,
        backgroundImage: img, backgroundSize: `${w}px ${h}px`, backgroundPosition: `${-c * size}px ${-r * size}px`,
      });
      box.append(tile);
      tiles.push([tile, Math.hypot(c * size + size / 2 - ox, r * size + size / 2 - oy)]);
    }
  }
  addCls(ctx, ctx.door, 'is-gone');
  fxEl(ctx, 'fx-flash', frame).animate([{ opacity: 0 }, { opacity: .85, offset: .2 }, { opacity: 0 }], { duration: 300 });
  tiles.forEach(([tile, d]) => tile.animate([
    { transform: 'none', opacity: 1 },
    { opacity: 1, offset: .65 },
    { transform: `translate(${((Math.random() - .5) * size).toFixed(1)}px, ${(h * (.5 + Math.random() * .35)).toFixed(1)}px)`, opacity: 0 },
  ], { duration: 560, delay: d * .8 + Math.random() * 60, easing: 'steps(7, end)', fill: 'both' }));
};

// ZeroSignal: sonar rings in the hero's three stripe colours; the door is erased as they pass
const sonar = (ctx, from, { gap = 260, ms = 700 } = {}) => {
  const slot = ctx.door.closest('.slot'), leaf = $('.door__leaf', ctx.door);
  const sr = slot.getBoundingClientRect(), fr = frameRect(ctx);
  ['#FFD23F', '#3DCB7A', '#3D8BFF'].forEach((c, i) => {
    const ring = fxEl(ctx, 'sonar-ring', slot);
    Object.assign(ring.style, { left: `${from.x - sr.left}px`, top: `${from.y - sr.top}px` });
    ring.style.setProperty('--c', c);
    ring.animate([{ transform: 'scale(.04)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: ms, delay: i * gap, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' });
  });
  const x = from.x - fr.left, y = from.y - fr.top;
  const far = Math.max(...[[0, 0], [fr.width, 0], [0, fr.height], [fr.width, fr.height]].map(([a, b]) => Math.hypot(a - x, b - y)));
  leaf.style.setProperty('--sx', `${x}px`);
  leaf.style.setProperty('--sy', `${y}px`);
  addCls(ctx, ctx.door, 'is-sonar');
  const total = gap * 2 + ms * .6;
  leaf.animate([{ '--sr': '0px' }, { '--sr': `${far + 2}px` }], { duration: total, easing: 'cubic-bezier(.3,.5,.4,1)', fill: 'forwards' });
  return wait(total);
};
// the room grows out of the doorway as a circle, like the last ping
const circlePortal = (ctx) => {
  const f = frameRect(ctx), x = f.left + f.width / 2, y = f.top + f.height * .6;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const box = { left: '0px', top: '0px', width: `${innerWidth}px`, height: `${innerHeight}px`, borderRadius: '0px' };
  return [
    { ...box, clipPath: `circle(${(f.width * .25).toFixed(1)}px at ${x}px ${y}px)`, filter: 'brightness(.6)' },
    { ...box, clipPath: `circle(${R.toFixed(1)}px at ${x}px ${y}px)`, filter: 'brightness(1)' },
  ];
};

// Glitch Type: the marquee is typed letter by letter, then the cabinet glitches apart in RGB-split slices
const typePlate = (ctx, perKey) => {
  const keys = $$('.gt-key', ctx.door).filter((k) => !k.classList.contains('is-hit'));
  keys.forEach((k, i) => setTimeout(() => addCls(ctx, k, 'is-hit'), i * perKey));
  return wait(keys.length * perKey);
};
const sliceApart = (ctx, n = 9) => {
  const frame = $('.door__frame', ctx.door), leaf = $('.door__leaf', ctx.door), box = fxEl(ctx, 'fx', frame);
  for (let i = 0; i < n; i++) {
    const s = leaf.cloneNode(true);
    s.classList.add('fx-slice');
    s.style.clipPath = `inset(${(i * 100 / n).toFixed(2)}% 0 ${(100 - (i + 1) * 100 / n).toFixed(2)}% 0)`;
    box.append(s);
    const dir = i % 2 ? 1 : -1, jit = (3 + Math.random() * 6) * dir;
    s.animate([
      { transform: 'none', filter: 'none' },
      { transform: `translateX(${jit.toFixed(1)}px)`, filter: 'drop-shadow(2px 0 #FF3FD2) drop-shadow(-2px 0 #2EE6F5)', offset: .3 },
      { transform: `translateX(${(-jit * .5).toFixed(1)}px)`, filter: 'drop-shadow(-2px 0 #FF3FD2) drop-shadow(2px 0 #2EE6F5)', offset: .45 },
      { transform: `translateX(${dir * 115}%)`, filter: 'drop-shadow(4px 0 #FF3FD2) drop-shadow(-4px 0 #2EE6F5)', opacity: .5 },
    ], { duration: 520, delay: Math.random() * 110, easing: 'steps(6, end)', fill: 'both' });
  }
  addCls(ctx, ctx.door, 'is-gone');
};

// the doorway's (or the booth window's) box on screen, and the full screen, as keyframes
const archFrames = ({ door }) => {
  const win = $('.booth__window', door);
  const r = (win || $('.door__frame', door)).getBoundingClientRect();
  const radius = win ? '6px' : `${r.width / 2}px ${r.width / 2}px 2px 2px`;
  return [
    { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: radius, filter: 'brightness(.6)' },
    { left: '0px', top: '0px', width: `${innerWidth}px`, height: `${innerHeight}px`, borderRadius: '0px', filter: 'brightness(1)' },
  ];
};
const ENTRANCES = {
  // Mewy stomps the PRESS START plate and the door breaks into pixels
  mewing: {
    short: async (ctx) => {
      const plate = $('.door__plate', ctx.door);
      if (ctx.mascot) spriteFrame(ctx.mascot, 3);
      addCls(ctx, plate, 'is-pressed');
      await wait(120);
      await pixelBreak(ctx, centre(plate));
      await walkIn(ctx, 340, 28);
    },
    long: async (ctx) => {
      const plate = $('.door__plate', ctx.door), m = centre(ctx.mascot), p = centre(plate);
      say(ctx);
      spriteFrame(ctx.mascot, 2);
      await move(ctx, p.x - m.x, p.r.top - m.r.bottom + 3, 480, { lift: 34 });
      for (let i = 0; i < 2; i++) {
        spriteFrame(ctx.mascot, 3);
        await mAnim(ctx, [{ transform: 'translate(0px, 0px)' }, { transform: 'translate(0px, -14px)', offset: .45 }, { transform: 'translate(0px, 0px)' }], { duration: 240, easing: 'ease-in-out', composite: 'add' }).finished;
        plate.classList.add('is-pressed');
        spriteFrame(ctx.mascot, 2);
        await wait(60);
        if (i === 0) plate.classList.remove('is-pressed');
      }
      addCls(ctx, plate, 'is-pressed');
      hush(ctx);
      await pixelBreak(ctx, p);
      await wait(150);
      await walkIn(ctx, 360, 6);
    },
  },

  // Ping lets out three sonar pings that erase the door, then flies in
  zero: {
    short: async (ctx) => {
      const from = ctx.mascot ? centre(ctx.mascot) : centre($('.door__frame', ctx.door));
      loopFrames(ctx, range(2, 15), 16);
      sonar(ctx, from, { gap: 110, ms: 520 });
      await wait(240);
      await walkIn(ctx, 340);
    },
    long: async (ctx) => {
      const m = centre(ctx.mascot), f = frameRect(ctx);
      say(ctx);
      loopFrames(ctx, range(2, 15), 14);
      await move(ctx, f.left + f.width / 2 - m.x, f.top + f.height * .26 - m.y, 560, { lift: 24 });
      await wait(100);
      hush(ctx);
      await sonar(ctx, centre(ctx.mascot), { gap: 200, ms: 600 });
      await walkIn(ctx, 360, 0);
    },
    portal: circlePortal,
  },

  // Shift rolls across the doorstep, the marquee types itself, the cabinet glitches apart
  glitch: {
    short: async (ctx) => {
      if (ctx.mascot && !ctx.typed) {
        const m = centre(ctx.mascot), f = frameRect(ctx);
        loopFrames(ctx, range(3, 10), 18);
        move(ctx, f.left + f.width / 2 - m.x, 0, 420);
      }
      if (!ctx.typed) await typePlate(ctx, 22);
      sliceApart(ctx);
      await wait(180);
      await walkIn(ctx, 300, 10);
    },
    long: async (ctx) => {
      const m = centre(ctx.mascot), f = frameRect(ctx);
      say(ctx);
      const stop = loopFrames(ctx, range(3, 10), 16);
      await move(ctx, f.left + f.width / 2 - m.x, 0, 600, { easing: 'cubic-bezier(.3,0,.3,1)' });
      stop();
      spriteFrame(ctx.mascot, 2);
      await typePlate(ctx, 50);
      hush(ctx);
      sliceApart(ctx);
      await wait(220);
      loopFrames(ctx, range(3, 10), 18);
      await walkIn(ctx, 340, 10);
    },
    portalEase: 'steps(6, end)',
  },
};

// any extra animation an entrance starts on the mascot's insides; undone once the room is open
const track = (ctx, a) => { a.persist(); ctx.anims.push(a); return a; };

// Sketchy: the raccoon scribbles the door out in pen (drawn onto the leaf, so it tears with it)
const ink = (ctx, d, ms, cls = '') => {
  const leaf = $('.door__leaf', ctx.door);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', `fx-ink ${cls}`);
  svg.setAttribute('viewBox', '0 0 100 180');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  path.setAttribute('pathLength', '1');
  svg.append(path);
  leaf.append(svg);
  ctx.fx.push(svg);
  return path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished;
};
const SCRIBBLE = 'M16 40 84 30 15 62 85 52 17 88 86 78 14 114 84 104 18 140 83 132 16 164 80 160';
const NEW_DOOR = 'M22 172V74C22 54 34 42 50 42S78 54 78 74v98M22 172h56';
// the paper tears down the middle along a jagged line, and both halves fall away
const tearPaper = (ctx) => {
  const frame = $('.door__frame', ctx.door), leaf = $('.door__leaf', ctx.door), box = fxEl(ctx, 'fx', frame);
  const edge = [];
  for (let y = 0, i = 0; y <= 100; y += 7, i++) edge.push([50 + (i % 2 ? 4 : -4) + (Math.random() - .5) * 3, Math.min(y, 100)]);
  const pts = (list) => list.map(([x, y]) => `${x.toFixed(1)}% ${y}%`).join(',');
  [[-1, `polygon(0 0,${pts(edge)},0 100%)`], [1, `polygon(100% 0,${pts(edge)},100% 100%)`]].forEach(([dir, clip]) => {
    const half = leaf.cloneNode(true);
    half.classList.add('fx-slice');
    half.style.clipPath = clip;
    half.style.transformOrigin = dir < 0 ? '0 100%' : '100% 100%';
    box.append(half);
    half.animate([
      { transform: 'none' },
      { transform: `rotate(${dir * 4}deg)`, offset: .25 },
      { transform: `translate(${dir * 46}%, 18%) rotate(${dir * 24}deg)`, opacity: 0 },
    ], { duration: 520, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
  });
  addCls(ctx, ctx.door, 'is-gone');
};

// Xentinel: Pip slides on his belly into the door, and you dive Shallow -> Mid -> Deep
const pipSlide = (ctx, ms) => {
  const body = $('.pip-body', ctx.mascot), svg = $('svg', ctx.mascot);
  const k = 200 / svg.getBoundingClientRect().width;  // screen px -> Pip's drawing units
  const b = centre(body), f = frameRect(ctx);
  const ux = (f.left + f.width / 2 - b.x) * k, uy = (f.top + f.height * .8 - b.r.bottom) * k;
  return track(ctx, body.animate([
    { transform: 'none', opacity: 1 },
    { transform: 'translate(0px, 0px) rotate(-78deg)', offset: .28 },
    { transform: `translate(${(ux * .55).toFixed(1)}px, ${(uy * .55).toFixed(1)}px) rotate(-82deg)`, opacity: 1, offset: .7 },
    { transform: `translate(${ux.toFixed(1)}px, ${uy.toFixed(1)}px) rotate(-84deg) scale(.45)`, opacity: 0 },
  ], { duration: ms, easing: 'cubic-bezier(.4,0,.7,.6)', fill: 'forwards' })).finished;
};
const splash = (ctx) => {
  const slot = ctx.door.closest('.slot'), sr = slot.getBoundingClientRect(), f = frameRect(ctx);
  const ring = fxEl(ctx, 'ripple', slot);
  Object.assign(ring.style, { left: `${f.left + f.width / 2 - sr.left}px`, top: `${f.top + f.height * .8 - sr.top}px` });
  ring.animate([{ transform: 'scale(.2, .08)', opacity: .9 }, { transform: 'scale(1, .3)', opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' });
};
// the doorway grows to fill the screen while the water deepens
const divePortal = (ctx) => {
  const [a, z] = archFrames(ctx);
  const mid = {};
  ['left', 'top', 'width', 'height'].forEach((p) => { mid[p] = `${(parseFloat(a[p]) + parseFloat(z[p])) / 2}px`; });
  const tint = (c) => `inset 0 0 0 200vmax ${c}`;
  return [
    { ...a, boxShadow: tint('rgba(29, 132, 149, .45)') },
    { ...mid, borderRadius: '24px', filter: 'brightness(.8)', boxShadow: tint('rgba(11, 61, 102, .7)') },
    { ...z, boxShadow: tint('rgba(4, 22, 42, .88)') },
  ];
};
// a depth gauge down the left edge and bubbles rising past
const diveGauge = (ctx, portal, ms) => {
  const g = document.createElement('div');
  g.className = 'gauge';
  g.setAttribute('aria-hidden', 'true');
  const marks = ['Shallow', 'Mid', 'Deep'].map((s) => Object.assign(document.createElement('span'), { className: 'gauge__mark', textContent: t(s) }));
  const pin = Object.assign(document.createElement('i'), { className: 'gauge__pin' });
  g.append(...marks, pin);
  portal.append(g);
  pin.animate([{ top: '8%' }, { top: '92%' }], { duration: ms, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'forwards' });
  marks.forEach((m, i) => setTimeout(() => m.classList.add('is-on'), (ms * i) / 2.4));
  for (let i = 0; i < 14; i++) {
    const b = Object.assign(document.createElement('i'), { className: 'rise' });
    const size = 4 + Math.random() * 10;
    Object.assign(b.style, { left: `${8 + Math.random() * 84}%`, width: `${size}px`, height: `${size}px` });
    portal.append(b);
    b.animate([{ transform: 'translateY(0)', opacity: 0 }, { opacity: .8, offset: .2 }, { transform: `translateY(-${50 + Math.random() * 40}vh)`, opacity: 0 }], { duration: ms * (.6 + Math.random() * .4), delay: Math.random() * ms * .4, easing: 'ease-out', fill: 'both' });
  }
};

// Reelo: the ticket is torn at its perforation, then a film-leader countdown fills the screen
const tearTicket = (door) => {
  const stub = $('.ticket__stub', door), main = $('.ticket__main', door);
  if (!stub || stub.classList.contains('is-torn')) return;
  stub.classList.add('is-torn');
  if (reduceMotion) return;
  stub.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(2px, 3px) rotate(8deg)', offset: .2 }, { transform: 'translate(10px, 54px) rotate(42deg)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.4,0,.8,.5)', fill: 'forwards' });
  main.animate([{ transform: 'none' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
};
const filmPortal = (ctx) => {
  const [a, z] = archFrames(ctx), n = 7, frames = [];
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), f = {};
    ['left', 'top', 'width', 'height'].forEach((p) => { f[p] = `${parseFloat(a[p]) + (parseFloat(z[p]) - parseFloat(a[p])) * k}px`; });
    f.borderRadius = i === n - 1 ? '0px' : '6px';
    f.filter = `sepia(.35) brightness(${i === n - 1 ? 1 : [.6, .9, .7, .95, .75, .9][i]})`;
    frames.push(f);
  }
  return frames;
};
const leader = (ctx, portal, ms) => {
  const l = document.createElement('div');
  l.className = 'leader';
  l.setAttribute('aria-hidden', 'true');
  const num = Object.assign(document.createElement('span'), { className: 'leader__num', textContent: '3' });
  const hand = Object.assign(document.createElement('i'), { className: 'leader__hand' });
  l.append(hand, num);
  portal.append(l);
  hand.animate([{ transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }], { duration: ms / 3, iterations: 3 });
  setTimeout(() => { num.textContent = '2'; }, ms / 3);
  setTimeout(() => { num.textContent = '1'; }, (ms * 2) / 3);
  l.animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
};

Object.assign(ENTRANCES, {
  // the raccoon scribbles the door out, draws a new one, and the paper tears open
  sketchy: {
    short: async (ctx) => {
      if (ctx.mascot) addCls(ctx, ctx.mascot, 'is-drawing');
      await ink(ctx, SCRIBBLE, 220);
      tearPaper(ctx);
      await wait(160);
      await walkIn(ctx, 280, 20);
    },
    long: async (ctx) => {
      say(ctx);
      await move(ctx, 34, -6, 220, { easing: 'ease-out' });
      addCls(ctx, ctx.mascot, 'is-out');
      const m = centre(ctx.mascot), f = frameRect(ctx);
      await move(ctx, f.left + f.width * .62 - m.x, f.top + f.height * .55 - m.y, 380, { lift: 30 });
      hush(ctx);
      addCls(ctx, ctx.mascot, 'is-drawing');
      await ink(ctx, SCRIBBLE, 320);
      await ink(ctx, NEW_DOOR, 280, 'fx-ink--door');
      ctx.mascot.classList.remove('is-drawing');
      tearPaper(ctx);
      await wait(200);
      await walkIn(ctx, 300, 14);
    },
  },

  // Pip belly-slides into the door and the screen dives Shallow, Mid, Deep
  xentinel: {
    short: async (ctx) => {
      if (ctx.mascot) { hush(ctx); await pipSlide(ctx, 440); }
      splash(ctx);
    },
    long: async (ctx) => {
      const body = $('.pip-body', ctx.mascot), b = centre(body), f = frameRect(ctx);
      const k = 200 / $('svg', ctx.mascot).getBoundingClientRect().width, ux = (f.left + f.width * .72 - b.x) * k;
      say(ctx);
      // waddle towards the door, rocking side to side
      await track(ctx, body.animate([
        { transform: 'translate(0px, 0px) rotate(0deg)' },
        { transform: `translate(${(ux * .25).toFixed(1)}px, -6px) rotate(9deg)` },
        { transform: `translate(${(ux * .5).toFixed(1)}px, 0px) rotate(-9deg)` },
        { transform: `translate(${(ux * .75).toFixed(1)}px, -6px) rotate(9deg)` },
        { transform: `translate(${ux.toFixed(1)}px, 0px) rotate(0deg)` },
      ], { duration: 720, easing: 'linear', fill: 'forwards' })).finished;
      hush(ctx);
      await wait(120);
      await pipSlide(ctx, 420);
      splash(ctx);
    },
    portal: divePortal,
    portalMs: { short: 760, long: 1050 },
    onPortal: (ctx, portal, ms) => diveGauge(ctx, portal, ms),
  },

  // Reelo rolls along the counter onto the ticket, tears it, and the countdown rolls
  reelo: {
    short: async (ctx) => {
      if (!ctx.torn) tearTicket(ctx.door);
      addCls(ctx, ctx.door, 'is-open');
      await wait(260);
      await walkIn(ctx, 320, 18);
    },
    long: async (ctx) => {
      const stub = $('.ticket__stub', ctx.door), m = centre(ctx.mascot), s = centre(stub);
      say(ctx);
      addCls(ctx, ctx.mascot, 'is-trick');
      const stop = loopFrames(ctx, [2, 2, 1, 2], 8);
      await move(ctx, s.x - m.x, 0, 560, { easing: 'cubic-bezier(.3,0,.3,1)' });
      ctx.mascot.classList.remove('is-trick');
      await move(ctx, 0, s.r.top - m.r.bottom + 4, 300, { lift: 22, easing: 'ease-in' });
      stop();
      tearTicket(ctx.door);
      hush(ctx);
      addCls(ctx, ctx.door, 'is-open');
      await wait(280);
      await walkIn(ctx, 360, 30);
    },
    portal: filmPortal,
    portalEase: 'linear',
    portalMs: { short: 780, long: 1050 },
    onPortal: (ctx, portal, ms) => leader(ctx, portal, ms),
  },
});

// Lysogenic: Lyso hops onto the door, a mint scan ring fills like on the game site's host cells,
// the door turns mint (infected) and bursts into a swarm of copies; the room grows out as a cell membrane
const px = (n) => `${n.toFixed(1)}px`;
// Lyso hops from its spot by the door to a point on screen, squashing on take-off and stretching in the air
const lysoHop = (ctx, to, ms, lift = 70) => {
  const svg = $('.lyso-svg', ctx.mascot), b = centre(svg), dx = to.x - b.x, dy = to.y - b.y;
  return track(ctx, svg.animate([
    { transform: 'translate(0px, 0px) scale(1, 1)' },
    { transform: 'translate(0px, 4px) scale(1.12, .86)', offset: .14 },
    { transform: `translate(${px(dx * .5)}, ${px(dy * .5 - lift)}) scale(.94, 1.08)`, offset: .55 },
    { transform: `translate(${px(dx)}, ${px(dy)}) scale(1.06, .94)`, offset: .9 },
    { transform: `translate(${px(dx)}, ${px(dy)}) scale(1, 1)` },
  ], { duration: ms, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'forwards' })).finished;
};
// ...and slips inside whatever it landed on
const lysoSlipIn = (ctx, ms) => {
  const svg = $('.lyso-svg', ctx.mascot);
  track(ctx, svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }));
  return track(ctx, svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(.2)' }], { duration: ms, easing: 'ease-in', fill: 'forwards', composite: 'add' })).finished;
};
const lysoSpot = (ctx) => { const f = frameRect(ctx); return { x: f.left + f.width / 2, y: f.top + f.height * .55, w: f.width }; };
const inSlot = (ctx, cls, at, size) => {
  const slot = ctx.door.closest('.slot'), sr = slot.getBoundingClientRect();
  const e = fxEl(ctx, cls, slot);
  Object.assign(e.style, { left: px(at.x - sr.left), top: px(at.y - sr.top), width: px(size), height: px(size), margin: px(-size / 2) });
  return e;
};
// a progress ring that fills clockwise from the top, as the site draws a cell being scanned
const scanRing = (ctx, at, r, ms) => {
  const box = inSlot(ctx, 'fx-scan', at, r * 2 + 8);
  box.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="1" transform="rotate(-90 50 50)"/></svg>';
  $('circle', box).animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, easing: 'cubic-bezier(.3,0,.5,1)', fill: 'forwards' });
  return wait(ms);
};
const infect = (ctx) => {
  addCls(ctx, ctx.door, 'is-infected');
  $('.door__leaf', ctx.door).animate([
    { transform: 'none' }, { transform: 'scale(1.03, .97)' }, { transform: 'scale(.98, 1.02)' }, { transform: 'none' },
  ], { duration: 360, easing: 'ease-in-out' });
};
const COPY = '<svg viewBox="-74 -96 148 180"><g class="lyso" transform="translate(0 0) rotate(0)"><g class="ly-legs-back"><path d="M -6 64 Q -15 67 -7 79" fill="none" stroke="#24122e" stroke-width="13.38" stroke-linecap="round"/><path d="M -6 64 Q -15 67 -7 79" fill="none" stroke="#2f9c74" stroke-width="6.38" stroke-linecap="round"/><ellipse cx="-9" cy="79" rx="6.8" ry="4.25" fill="#ffd23f" stroke="#24122e" stroke-width="2.98"/><path d="M 6 64 Q 15 67 7 79" fill="none" stroke="#24122e" stroke-width="13.38" stroke-linecap="round"/><path d="M 6 64 Q 15 67 7 79" fill="none" stroke="#2f9c74" stroke-width="6.38" stroke-linecap="round"/><ellipse cx="9" cy="79" rx="6.8" ry="4.25" fill="#ffd23f" stroke="#24122e" stroke-width="2.98"/></g><rect x="-9" y="39" width="18" height="22" rx="4" fill="#4fcf9d" stroke="#24122e" stroke-width="3.5"/><line x1="-7.25" y1="46.5" x2="7.25" y2="46.5" stroke="#24122e" stroke-width="2.45"/><line x1="-7.25" y1="54" x2="7.25" y2="54" stroke="#24122e" stroke-width="2.45"/><rect x="-18" y="59" width="36" height="9" rx="4.5" fill="#ffd23f" stroke="#24122e" stroke-width="3.5"/><g class="ly-spikes"><line x1="0" y1="-41" x2="0" y2="-51" stroke="#24122e" stroke-width="12" stroke-linecap="round"/><line x1="0" y1="-41" x2="0" y2="-51" stroke="#4fcf9d" stroke-width="5" stroke-linecap="round"/><g transform="translate(0 -51) rotate(0)"><circle r="8.5" fill="#ffd23f" stroke="#24122e" stroke-width="3.5" stroke-linejoin="round"/><circle cx="-2.97" cy="-2.97" r="2.38" fill="#fff" opacity="0.8"/></g><line x1="-30.47" y1="-27.43" x2="-37.9" y2="-34.13" stroke="#24122e" stroke-width="12" stroke-linecap="round"/><line x1="-30.47" y1="-27.43" x2="-37.9" y2="-34.13" stroke="#4fcf9d" stroke-width="5" stroke-linecap="round"/><g transform="translate(-37.9 -34.13) rotate(-48)"><path d="M -1.02 -8.76 Q 0 -10.62 1.02 -8.76 L 8.33 4.51 Q 9.35 6.38 7.23 6.38 L -7.23 6.38 Q -9.35 6.38 -8.33 4.51 Z" fill="#ff6b5b" stroke="#24122e" stroke-width="3.5" stroke-linejoin="round"/></g><line x1="30.47" y1="-27.43" x2="37.9" y2="-34.13" stroke="#24122e" stroke-width="12" stroke-linecap="round"/><line x1="30.47" y1="-27.43" x2="37.9" y2="-34.13" stroke="#4fcf9d" stroke-width="5" stroke-linecap="round"/><g transform="translate(37.9 -34.13) rotate(48)"><path d="M -8.93 1.7 A 8.93 8.93 0 1 1 8.93 1.7 L 3.83 1.7 A 3.83 3.83 0 1 0 -3.82 1.7 Z" fill="#4cc3ff" stroke="#24122e" stroke-width="3.5" stroke-linejoin="round"/></g></g><path d="M -13.31 -38.08 Q 0 -45 13.31 -38.08 L 29.99 -29.42 Q 43.3 -22.5 43.3 -7.5 L 43.3 7.5 Q 43.3 22.5 29.99 29.42 L 13.31 38.08 Q 0 45 -13.31 38.08 L -29.99 29.42 Q -43.3 22.5 -43.3 7.5 L -43.3 -7.5 Q -43.3 -22.5 -29.99 -29.42 Z" fill="#8cf2c7" stroke="#24122e" stroke-width="4.02" stroke-linejoin="round"/><clipPath id="lyso-body"><path d="M -13.31 -38.08 Q 0 -45 13.31 -38.08 L 29.99 -29.42 Q 43.3 -22.5 43.3 -7.5 L 43.3 7.5 Q 43.3 22.5 29.99 29.42 L 13.31 38.08 Q 0 45 -13.31 38.08 L -29.99 29.42 Q -43.3 22.5 -43.3 7.5 L -43.3 -7.5 Q -43.3 -22.5 -29.99 -29.42 Z"/></clipPath><g clip-path="url(#lyso-body)"><path d="M -43.3 -22.5 L 0 -95 L 43.3 -22.5 L 12.5 -13 L -12.5 -13 Z" fill="#d2fbe9" opacity="0.75"/><path d="M 93.3 -22.5 L 43.3 22.5 L 0 95 L 5 27.5 Z" fill="#4fcf9d" opacity="0.55"/></g><path d="M -13.31 -38.08 Q 0 -45 13.31 -38.08 L 29.99 -29.42 Q 43.3 -22.5 43.3 -7.5 L 43.3 7.5 Q 43.3 22.5 29.99 29.42 L 13.31 38.08 Q 0 45 -13.31 38.08 L -29.99 29.42 Q -43.3 22.5 -43.3 7.5 L -43.3 -7.5 Q -43.3 -22.5 -29.99 -29.42 Z" fill="none" stroke="#24122e" stroke-width="4.02" stroke-linejoin="round"/><ellipse cx="-22.5" cy="-25" rx="6.5" ry="3.5" transform="rotate(-35 -22.5 -25)" fill="#fff" opacity="0.9"/><g class="ly-face"><g class="ly-eye"><ellipse cx="-15" cy="4" rx="10" ry="13" fill="#ffffff" stroke="#24122e" stroke-width="2.75"/><g class="ly-pupil" data-rx="4.5" data-ry="5.2"><circle cx="-15" cy="4" r="5.5" fill="#24122e"/><circle cx="-16.92" cy="1.8" r="1.92" fill="#fff"/></g></g><g class="ly-eye"><ellipse cx="15" cy="4" rx="10" ry="13" fill="#ffffff" stroke="#24122e" stroke-width="2.75"/><g class="ly-pupil" data-rx="4.5" data-ry="5.2"><circle cx="15" cy="4" r="5.5" fill="#24122e"/><circle cx="13.08" cy="1.8" r="1.92" fill="#fff"/></g></g><ellipse cx="-27.5" cy="18" rx="5.5" ry="3" fill="#ff8a7a" opacity="0.55"/><ellipse cx="27.5" cy="18" rx="5.5" ry="3" fill="#ff8a7a" opacity="0.55"/><path d="M -5 21.5 Q 0 27 5 21.5" fill="none" stroke="#24122e" stroke-width="2.75" stroke-linecap="round"/></g><g class="ly-legs-front"><path d="M -12 64 Q -23 67 -14 79" fill="none" stroke="#24122e" stroke-width="14.5" stroke-linecap="round"/><path d="M -12 64 Q -23 67 -14 79" fill="none" stroke="#4fcf9d" stroke-width="7.5" stroke-linecap="round"/><ellipse cx="-16" cy="79" rx="8" ry="5" fill="#ffd23f" stroke="#24122e" stroke-width="2.98"/><path d="M 12 64 Q 23 67 14 79" fill="none" stroke="#24122e" stroke-width="14.5" stroke-linecap="round"/><path d="M 12 64 Q 23 67 14 79" fill="none" stroke="#4fcf9d" stroke-width="7.5" stroke-linecap="round"/><ellipse cx="16" cy="79" rx="8" ry="5" fill="#ffd23f" stroke="#24122e" stroke-width="2.98"/></g></g></svg>';
// the lytic burst: the door pops and tiny copies of Lyso spray out
const lyticBurst = (ctx, at, n) => {
  inSlot(ctx, 'fx-pop', at, at.w * 1.6).animate([{ transform: 'scale(.15)', opacity: .9 }, { transform: 'scale(1)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' });
  fxEl(ctx, 'fx-flash fx-flash--mint', $('.door__frame', ctx.door)).animate([{ opacity: 0 }, { opacity: .7, offset: .2 }, { opacity: 0 }], { duration: 320 });
  addCls(ctx, ctx.door, 'is-gone');
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * .4, dist = at.w * (.45 + Math.random() * .55);
    const c = inSlot(ctx, 'fx-copy', at, 16 + Math.random() * 8);
    c.innerHTML = COPY;
    const end = `translate(${px(Math.cos(a) * dist)}, ${px(Math.sin(a) * dist)}) rotate(${a.toFixed(2)}rad)`;
    c.animate([
      { transform: `translate(0px, 0px) rotate(${a.toFixed(2)}rad) scale(.3)`, opacity: 0 },
      { opacity: 1, offset: .12 },
      { opacity: 1, offset: .6 },
      { transform: `${end} scale(1)`, opacity: 0 },
    ], { duration: 600 + Math.random() * 220, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
  }
};
// the doorway grows into the room as a wobbly membrane, mint at first, then clear
const membranePortal = (ctx) => {
  const [a, z] = archFrames(ctx), mid = {};
  ['left', 'top', 'width', 'height'].forEach((p) => { mid[p] = `${(parseFloat(a[p]) + parseFloat(z[p])) / 2}px`; });
  const tint = (c) => `inset 0 0 0 200vmax ${c}`;
  return [
    { ...a, borderRadius: '50% 50% 46% 54% / 44% 48% 52% 56%', boxShadow: tint('rgba(140, 242, 199, .42)') },
    { ...mid, borderRadius: '46% 54% 52% 48% / 52% 46% 54% 48%', filter: 'brightness(.85)', boxShadow: tint('rgba(34, 16, 27, .5)') },
    { ...z, borderRadius: '0% 0% 0% 0% / 0% 0% 0% 0%', boxShadow: tint('rgba(34, 16, 27, 0)') },
  ];
};
ENTRANCES.lyso = {
  short: async (ctx) => {
    const at = lysoSpot(ctx);
    if (ctx.mascot) {
      await lysoHop(ctx, at, 420, 40);
      lysoSlipIn(ctx, 160);
    }
    infect(ctx);
    await scanRing(ctx, at, at.w * .34, 300);
    lyticBurst(ctx, at, 12);
    await wait(180);
  },
  long: async (ctx) => {
    const at = lysoSpot(ctx);
    say(ctx);
    await wait(700);
    hush(ctx);
    await lysoHop(ctx, at, 640, 90);
    // docked: the scan ring fills around it, then the cell is its
    await scanRing(ctx, at, at.w * .26, 700);
    infect(ctx);
    await lysoSlipIn(ctx, 240);
    await wait(140);
    lyticBurst(ctx, at, 18);
    await wait(240);
  },
  portal: membranePortal,
  portalMs: { short: 640, long: 900 },
};

// Trasher: the door gets sorted like anything else held up to the station. It is scanned, the board
// runs down its seven signs and stops at METAL, then the door crumples up and leaves in the metal truck
const TRUCK = '<svg viewBox="0 0 200 104"><path d="M20 14H128V76H8V30Z" fill="#2f4a6b"/><path d="M8 30 20 14h6L14 30v46H8ZM122 14h6v62h-6Z" fill="#253b56"/><rect x="26" y="8" width="40" height="7" rx="1.5" fill="#101011"/><rect x="24" y="6" width="44" height="3" rx="1.5" fill="#2a2a2c"/><rect x="30" y="28" width="88" height="34" rx="3" fill="#b9c1ca"/><text x="74" y="52" text-anchor="middle" fill="#14171a">METAL</text><path d="M132 32h30q8 0 12 9l10 19v20h-52Z" fill="#2f4a6b"/><path d="M150 38h11q5 0 8 6l6 12h-25Z" fill="#1c262d"/><rect x="180" y="62" width="5" height="5" rx="1" fill="#e9e3c9"/><rect x="6" y="76" width="182" height="8" rx="2" fill="#1b1b1c"/><rect x="182" y="76" width="8" height="9" rx="2" fill="#2b2b2d"/>' + [38, 66, 154].map((x) => `<g class="tr-wheel"><circle cx="${x}" cy="88" r="12" fill="#111112"/><circle cx="${x}" cy="88" r="6.5" fill="#6f7277"/><path d="M${x} 82v12M${x - 6} 88h12" stroke="#3a3c40" stroke-width="2"/></g>`).join('') + '</svg>';
const CORNERS = '<i></i><i></i><i></i><i></i>';
// the scan square closes in on the door while the board looks for the right truck
const scanDoor = async (ctx, ms) => {
  const frame = $('.door__frame', ctx.door), signs = $$('.tr-sign', ctx.door), board = $('.tr-signs', ctx.door);
  const box = fxEl(ctx, 'fx-reticle', frame);
  box.innerHTML = `${CORNERS}<b></b>`;
  box.animate([{ transform: 'scale(1.25)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: ms * .4, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
  addCls(ctx, board, 'is-reading');
  for (let i = 0; i < 5; i++) {
    signs.forEach((s) => s.classList.remove('is-on'));
    addCls(ctx, signs[i], 'is-on');
    await wait(ms / 5);
  }
  addCls(ctx, box, 'is-sure');
  $('b', box).textContent = `${t('Metal')} 98%`;
};
const driveTruck = (ctx) => {
  const slot = ctx.door.closest('.slot'), frame = $('.door__frame', ctx.door), w = frame.offsetWidth * .92;
  const el = fxEl(ctx, 'fx-truck', slot);
  el.innerHTML = TRUCK;
  Object.assign(el.style, { width: px(w), left: px(frame.offsetWidth * .04), top: px(ctx.door.offsetTop + frame.offsetHeight - w * .5 + 6) });
  const go = (from, to, ms, easing, opacity) => {
    $$('.tr-wheel', el).forEach((g) => g.animate([{ transform: 'none' }, { transform: `rotate(${Math.round((to - from) / 100 * w / 12 * 57)}deg)` }], { duration: ms, easing, fill: 'forwards' }));
    return el.animate([{ transform: `translateX(${from}%)`, opacity: opacity[0] }, { opacity: 1, offset: opacity[2] }, { transform: `translateX(${to}%)`, opacity: opacity[1] }], { duration: ms, easing, fill: 'both' }).finished;
  };
  return {
    arrive: (ms) => go(-90, 0, ms, 'cubic-bezier(.2,.6,.3,1)', [0, 1, .4]),
    load: () => $('svg', el).animate([{ transform: 'none' }, { transform: 'translateY(4px)' }, { transform: 'translateY(-1px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }),
    leave: (ms) => go(0, 130, ms, 'cubic-bezier(.6,0,.9,.5)', [1, 0, .6]),
  };
};
// the steel folds in on itself: every corner of the sheet moves in by its own amount, and creases catch the light
const crumple = (ctx, ms) => {
  const frame = $('.door__frame', ctx.door), leaf = $('.door__leaf', ctx.door), slot = ctx.door.closest('.slot');
  const w = frame.offsetWidth, h = frame.offsetHeight, ball = fxEl(ctx, 'fx-ball door--trasher', slot);
  Object.assign(ball.style, { width: px(w), height: px(h), top: px(ctx.door.offsetTop) });
  const sheet = leaf.cloneNode(true);
  sheet.classList.add('fx-slice');
  $('.peek', sheet)?.remove();
  const folds = document.createElement('span');
  folds.className = 'fx-folds';
  folds.innerHTML = '<svg viewBox="0 0 100 180" preserveAspectRatio="none"><path fill="#6F7277" fill-opacity=".5" d="M0 0H100V180H0Z"/><path fill="#DDE1E6" fill-opacity=".5" d="M20 30 52 62 14 92ZM60 20 88 66 52 62ZM52 62 78 104 40 110ZM14 128 40 110 46 156ZM78 104 90 140 62 150Z"/><path fill="#232427" fill-opacity=".55" d="M20 30 60 20 52 62ZM88 66 78 104 52 62ZM14 92 52 62 40 110ZM14 92 40 110 14 128ZM40 110 78 104 62 150ZM46 156 40 110 62 150Z"/></svg>';
  sheet.append(folds);
  ball.append(sheet);
  addCls(ctx, ctx.door, 'is-gone');
  $('.fx-reticle', ctx.door)?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
  // 16 points round the arch, then pulled in unevenly
  const edge = [[0, 28], [4, 17], [15, 8], [32, 2], [50, 0], [68, 2], [85, 8], [96, 17], [100, 28], [100, 55], [100, 78], [100, 100], [66, 100], [33, 100], [0, 100], [0, 62]];
  const shape = (k) => `polygon(${edge.map(([x, y], i) => { const d = k * (i % 2 ? 1 : .55); return `${(x + (50 - x) * d).toFixed(1)}% ${(y + (50 - y) * d).toFixed(1)}%`; }).join(',')})`;
  folds.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms * .5, easing: 'steps(3, end)', fill: 'forwards' });
  sheet.animate([
    { clipPath: shape(0), transform: 'none' },
    { clipPath: shape(.16), transform: 'scale(.86, .74) rotate(-3deg)', offset: .3 },
    { clipPath: shape(.26), transform: 'scale(.6, .4) rotate(5deg)', offset: .62 },
    { clipPath: shape(.3), transform: 'scale(.34, .19) rotate(-4deg)' },
  ], { duration: ms, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' });
  return wait(ms).then(() => ({
    // up in an arc and down into the hopper, at the back of the truck
    toss: (ms2) => {
      const dx = -w * .24, dy = h * .5 - w * .46;
      return ball.animate([
        { transform: 'none', easing: 'cubic-bezier(.2,.6,.5,1)' },
        { transform: `translate(${px(dx * .5)}, ${px(-h * .2)}) rotate(-120deg) scale(.9)`, offset: .42, easing: 'cubic-bezier(.5,0,.8,.5)' },
        { transform: `translate(${px(dx)}, ${px(dy)}) rotate(-250deg) scale(.55)` },
      ], { duration: ms2, fill: 'forwards' }).finished.then(() => { ball.style.visibility = 'hidden'; });
    },
  }));
};
// the room opens through the station's scan square
const scanPortal = (ctx, portal, ms) => {
  const box = document.createElement('div');
  box.className = 'portal__reticle';
  box.innerHTML = CORNERS;
  portal.append(box);
  box.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
};
ENTRANCES.trasher = {
  short: async (ctx) => {
    if (ctx.mascot) addCls(ctx, ctx.mascot, 'is-pointing');
    const truck = driveTruck(ctx);
    await scanDoor(ctx, 340);
    truck.arrive(360);
    await wait(140);
    const ball = await crumple(ctx, 280);
    await ball.toss(280);
    truck.load();
    truck.leave(460);
    if (ctx.mascot) ctx.mascot.classList.remove('is-pointing');
    await walkIn(ctx, 300, 14);
  },
  long: async (ctx) => {
    say(ctx);
    addCls(ctx, ctx.mascot, 'is-sniffing');
    await scanDoor(ctx, 900);
    ctx.mascot.classList.remove('is-sniffing');
    addCls(ctx, ctx.mascot, 'is-pointing');
    await wait(260);
    hush(ctx);
    const truck = driveTruck(ctx);
    truck.arrive(460);
    await wait(160);
    const ball = await crumple(ctx, 420);
    await ball.toss(400);
    truck.load();
    await wait(140);
    truck.leave(560);
    await wait(120);
    ctx.mascot.classList.remove('is-pointing');
    await walkIn(ctx, 380, 16);
  },
  onPortal: scanPortal,
  portalMs: { short: 600, long: 760 },
};

/* ---------- Each room's own fonts ----------
   Their styles are added once, when the hall first comes into view and the browser is idle
   (adding a stylesheet mid-animation would restyle the whole page); a room's font files are
   fetched when you point at its door or start walking in. */
const ROOM_FONTS = {
  mewing: ['"Press Start 2P"', '"Atkinson Hyperlegible"', '700 1em "Atkinson Hyperlegible"'],
  zero: ['"Press Start 2P"', '"Space Grotesk"', '500 1em "Space Grotesk"'],
  glitch: ['900 1em "Orbitron"', '700 1em "Orbitron"', '"Space Grotesk"'],
  sketchy: ['600 1em "DynaPuff"', '"Bricolage Grotesque"', '600 1em "Caveat"'],
  xentinel: ['700 1em "Bricolage Grotesque"', '"Figtree"', '600 1em "Figtree"'],
  reelo: ['"Jersey 15"', '"Rubik"', '500 1em "Rubik"'],
  lyso: ['600 1em "Fraunces"', '"Atkinson Hyperlegible Next"', '700 1em "Atkinson Hyperlegible Next"', '"Atkinson Hyperlegible Mono"'],
  trasher: ['800 1em "Big Shoulders Display"', '"IBM Plex Sans"', '500 1em "IBM Plex Sans"', '"IBM Plex Mono"'],
};
const ROOM_FONT_CSS = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Big+Shoulders+Display:wght@800&family=IBM+Plex+Mono&family=IBM+Plex+Sans:wght@400;500&family=Atkinson+Hyperlegible+Mono&family=Atkinson+Hyperlegible+Next:wght@400;500;700&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..700&family=Caveat:wght@600&family=DynaPuff:wght@600&family=Figtree:wght@400;500;600&family=Fraunces:opsz,wght,SOFT,WONK@9..144,600..700,100,1&family=Jersey+15&family=Orbitron:wght@700;900&family=Press+Start+2P&family=Rubik:wght@400;500&family=Space+Grotesk:wght@400;500;600&display=swap';
let roomFontCss = null;
const addRoomFontCss = () => {
  if (!roomFontCss) {
    roomFontCss = new Promise((done) => {
      const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: ROOM_FONT_CSS });
      link.addEventListener('load', done);
      link.addEventListener('error', done);
      document.head.append(link);
    });
  }
  return roomFontCss;
};
const loadRoomFonts = (id) => {
  if (!ROOM_FONTS[id]) return;
  addRoomFontCss().then(() => ROOM_FONTS[id].forEach((f) => document.fonts.load(f.includes('1em') ? f : `1em ${f}`).catch(() => {})));
};
(() => {
  const hall = $('.hall');
  if (!hall) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    (window.requestIdleCallback || setTimeout)(addRoomFontCss);
  }, { rootMargin: '300px 0px' });
  io.observe(hall);
  $$('.slot', hall).forEach((slot) => {
    const id = $('.door[data-project]', slot)?.dataset.project;
    if (id) slot.addEventListener('pointerenter', () => loadRoomFonts(id), { once: true });
  });
})();

const Room = (() => {
  const room = $('#room');
  if (!room) return { open: async () => {}, busy: () => false };
  const field = (k) => $(`[data-room="${k}"]`, room);
  let current = null, portal = null, busy = false;

  // the mascot on the frame says one key point at a time; click it for the next
  const sayBox = field('say');
  let said = 0;
  const sayPoint = (i, heard) => {
    const items = $$('li', field('points'));
    if (!items.length) return;
    said = (i + items.length) % items.length;
    items.forEach((li, k) => li.classList.toggle('is-said', k === said));
    $('span', sayBox).textContent = items[said].textContent;
    $('small', sayBox).textContent = t(matchMedia('(hover: none)').matches ? 'Tap me for the next one.' : 'Click me for the next one.');
    sayBox.classList.toggle('is-heard', Boolean(heard));
    sayBox.classList.remove('is-new');
    void sayBox.offsetWidth;
    sayBox.classList.add('is-new');
  };
  const placeMascot = (id) => {
    const box = field('mascot'), from = $(`.door[data-project="${id}"]`)?.closest('.slot')?.querySelector('.mascot');
    box.replaceChildren();
    if (!from) return;
    const m = from.cloneNode(true);
    m.classList.remove('is-talking', 'is-trick', 'is-tell', 'is-out', 'is-drawing', 'is-blink', 'is-sniffing', 'is-pointing');
    [m, ...$$('[style]', m)].forEach((el) => el.removeAttribute('style'));
    $('.bubble', m)?.remove();
    m.setAttribute('aria-label', t('Hear the next key point'));
    m.addEventListener('click', () => {
      sayPoint(said + 1, true);
      const c = CAST[m.dataset.mascot];
      if (reduceMotion || m.classList.contains('is-tell')) return;
      m.classList.add('is-tell');
      Promise.all([playFrames(m, c.tell, c.tellFps, 0), wait(800)]).then(() => m.classList.remove('is-tell'));
    });
    box.append(m);
  };

  const fill = (id) => {
    const p = PROJECTS[id];
    field('kind').textContent = t(p.kind);
    field('host').textContent = p.host;
    field('img').src = p.img;
    field('img').alt = `${t('Home page of')} ${p.name}`;
    field('name').textContent = p.name;
    field('desc').textContent = t(p.desc);
    field('points').replaceChildren(...p.points.map((s) => Object.assign(document.createElement('li'), { textContent: t(s) })));
    field('tech').replaceChildren(...p.tech.map((s) => Object.assign(document.createElement('li'), { textContent: s })));
    field('url').href = p.url;
    $('span', field('url')).textContent = t(p.cta || 'Visit the live site');
    field('code').href = p.code;
    room.dataset.theme = id;
    loadRoomFonts(id);
    placeMascot(id);
    // a language switch keeps the point it was on; a fresh visit starts at the first
    sayPoint(room.open ? said : 0, room.open && sayBox.classList.contains('is-heard'));
  };



  // mode: 'short' (the door was clicked) or 'long' (its mascot was clicked); extra is passed on to the entrance
  const open = async (door, mode = 'short', extra = {}) => {
    if (busy) return;
    busy = true;
    const slot = door.closest('.slot'), mascot = slot && $('.mascot', slot);
    const id = door.dataset.project, custom = Boolean(ENTRANCES[id]), entrance = { ...ENTRANCE_DEFAULT, ...ENTRANCES[id] };
    current = { id, door, mascot, cast: castOf(mascot), entrance, mode, custom, fx: [], classes: [], anims: [], stops: [], ...extra };
    if (slot) slot.classList.add('is-entering');
    $('.hall')?.dispatchEvent(new CustomEvent('enter', { detail: { id, mode } }));
    loadRoomFonts(id);
    if (mascot) ['--flip', '--lean', '--lx', '--ly'].forEach((v) => mascot.style.removeProperty(v));
    fill(id);
    if (reduceMotion || !Element.prototype.animate) {
      door.classList.add('is-open');
    } else {
      if (custom) door.classList.add('is-fx');
      await (entrance[mode] || entrance.short)(current);
      const f = (entrance.portal || archFrames)(current);
      portal = document.createElement('div');
      portal.className = 'portal';
      portal.style.backgroundImage = `url("${PROJECTS[id].img}")`;
      Object.assign(portal.style, f[0]);
      document.body.append(portal);
      const duration = (entrance.portalMs && entrance.portalMs[mode]) || (!custom ? 850 : mode === 'long' ? 720 : 560);
      if (entrance.onPortal) entrance.onPortal(current, portal, duration);
      await portal.animate(f, { duration, easing: entrance.portalEase || 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished;
    }
    document.documentElement.classList.add('room-open');
    room.showModal();
    room.scrollTop = 0;
    $('.room__back', room).focus({ preventScroll: true });
    if (portal) portal.replaceChildren();
    // behind the room, the mascot goes back to its post
    current.stops.forEach((stop) => stop());
    current.anims.forEach((a) => a.cancel());
    if (mascot) { mascot.classList.remove('is-talking', 'is-trick', 'is-out', 'is-drawing', 'is-sniffing', 'is-pointing'); spriteFrame(mascot, 0); }
    busy = false;
  };

  // put the door back as it was: hidden for a moment, effects cleared, then the leaf fades back in
  const restore = async (ctx) => {
    const { door } = ctx;
    door.classList.add('is-gone');
    door.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    ctx.fx.forEach((el) => el.remove());
    ctx.classes.forEach(([el, cls]) => { if (cls !== 'is-gone') el.classList.remove(cls); });
    $$('.is-hit, .is-torn', door).forEach((k) => k.classList.remove('is-hit', 'is-torn'));
    door.classList.remove('is-open');
    void door.offsetWidth;
    door.classList.remove('is-gone');
    if (ctx.custom) { await wait(320); door.classList.remove('is-fx'); }
  };

  const close = async () => {
    if (busy || !room.open) return;
    busy = true;
    room.classList.add('is-closing');
    await wait(reduceMotion ? 0 : 280);
    room.close();
    room.classList.remove('is-closing');
    document.documentElement.classList.remove('room-open');
    if (portal) {
      await portal.animate([...(current.entrance.portal || archFrames)(current)].reverse(), { duration: current.custom ? 520 : 700, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished;
      portal.remove();
      portal = null;
    }
    const back = current;
    restore(back).then(() => back.door.closest('.slot')?.classList.remove('is-entering'));
    back.door.focus({ preventScroll: true });
    busy = false;
    $('.hall')?.dispatchEvent(new CustomEvent('leave', { detail: { id: back.id } }));
  };

  $('.room__back', room).addEventListener('click', close);
  room.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  document.addEventListener('langchange', () => { if (room.open && current) fill(current.id); });
  return { open, busy: () => busy };
})();

// decode the Mewing door's artwork early, so its pixel break never has to wait for it
(window.requestIdleCallback || setTimeout)(() => $$('.door--mewing').forEach(artImage));

// clicking a door plays its short entrance; clicking the mascot plays the long one
$$('.hall .slot').forEach((slot) => {
  const door = $('.door[data-project]', slot), mascot = $('.mascot', slot);
  if (!door) return;
  const enter = (mode) => { if (!Room.busy()) Hall.bring(door).then(() => Room.open(door, mode)); };
  door.addEventListener('click', () => enter('short'));
  mascot && mascot.addEventListener('click', () => enter('long'));
});

/* ---------- Glitch Type: the marquee is a row of keys; type "glitch" with the door focused and it opens ---------- */
(() => {
  const door = $('.door--glitch'), plate = door && $('.door__plate', door);
  if (!plate) return;
  plate.replaceChildren(...[...plate.textContent.trim()].map((ch) => Object.assign(document.createElement('span'), { className: 'gt-key', textContent: ch })));
  const word = 'glitch', keys = $$('.gt-key', plate);
  let typed = 0;
  const clear = () => { typed = 0; keys.forEach((k) => k.classList.remove('is-hit')); };
  door.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || Room.busy()) return;
    const k = e.key.toLowerCase();
    if (k === word[typed]) { keys[typed].classList.add('is-hit'); typed++; }
    else { clear(); if (k === word[0]) { keys[0].classList.add('is-hit'); typed = 1; } }
    if (typed === word.length) { typed = 0; Hall.bring(door).then(() => Room.open(door, 'short', { typed: true })); }
  });
  door.addEventListener('blur', () => { if (!Room.busy()) clear(); });
  // keyboard users get the hint from Shift
  const shift = $('.mascot--shift');
  let hintTimer;
  door.addEventListener('focus', () => {
    if (!shift || !door.matches(':focus-visible')) return;
    $('.bubble', shift).textContent = t('Psst: type glitch.');
    shift.classList.add('is-talking');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { if (!Room.busy()) shift.classList.remove('is-talking'); }, 2600);
  });
})();

/* ---------- Reelo: pull the ticket's stub down to tear it, and the booth opens ---------- */
(() => {
  const door = $('.door--booth'), stub = door && $('.ticket__stub', door);
  if (!stub) return;
  let start = null, tore = false;
  stub.addEventListener('pointerdown', (e) => {
    if (Room.busy() || e.button !== 0) return;
    e.stopPropagation(); // not a drag of the hall
    start = { id: e.pointerId, y: e.clientY };
    stub.setPointerCapture(e.pointerId);
  });
  stub.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dy = e.clientY - start.y;
    stub.style.transform = `rotate(${(Math.max(0, Math.min(dy, 28)) * .9).toFixed(1)}deg)`;
    if (dy > 26) {
      start = null;
      stub.style.transform = '';
      tore = true;
      setTimeout(() => { tore = false; }, 500);
      tearTicket(door);
      Hall.bring(door).then(() => Room.open(door, 'short', { torn: true }));
    }
  });
  const end = () => { start = null; stub.style.transform = ''; };
  stub.addEventListener('pointerup', end);
  stub.addEventListener('pointercancel', end);
  // the tear's own pointerup must not also click the booth
  door.addEventListener('click', (e) => { if (tore) { tore = false; e.stopImmediatePropagation(); } }, true);
})();

/* ---------- Mascots waiting by their doors: blinks, a small tell on hover, eyes on the cursor ---------- */
(() => {
  const mascots = $$('.mascot');
  if (!mascots.length || reduceMotion) return;
  const hall = $('.hall');
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(hall);
  const idle = (m) => !Room.busy() && !m.closest('.is-entering') && !m.classList.contains('is-trick') && !m.classList.contains('is-arriving');

  // now and then someone blinks
  const blink = () => {
    const pick = mascots.filter((m) => CAST[m.dataset.mascot].blink != null && idle(m) && !m.classList.contains('is-tell'));
    const m = pick[Math.floor(Math.random() * pick.length)];
    const b = m && CAST[m.dataset.mascot].blink;
    // sprite mascots swap to a blink frame; drawn ones (Pip) close their eyes with a class
    if (inView && m) {
      if (b === 'eyes') { m.classList.add('is-blink'); setTimeout(() => m.classList.remove('is-blink'), 140); }
      else { spriteFrame(m, b); setTimeout(() => { if (!m.classList.contains('is-tell')) spriteFrame(m, 0); }, 140); }
    }
    setTimeout(blink, 1200 + Math.random() * 2600);
  };
  setTimeout(blink, 1500);

  // the tell: one small move when you come near their door, then a rest before it can play again
  const tell = async (m) => {
    if (!m || !idle(m) || m.classList.contains('is-tell') || m._rest) return;
    const c = CAST[m.dataset.mascot];
    m.classList.add('is-tell');
    await Promise.all([playFrames(m, c.tell, c.tellFps, 0), wait(900)]);
    m.classList.remove('is-tell');
    m._rest = true;
    setTimeout(() => { m._rest = false; }, 1200);
  };
  $$('.hall .slot').forEach((slot) => {
    const m = $('.mascot', slot);
    if (!m) return;
    slot.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') tell(m); });
    slot.addEventListener('focusin', () => tell(m));
  });
  // on touch screens there is no hover, so the mascot facing you does it when the hall stops turning
  if (matchMedia('(hover: none)').matches) {
    hall.addEventListener('settle', (e) => tell($('.mascot', e.detail)));
  }

  // eyes on the cursor (mouse and pen only), at most once a frame
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let px = 0, py = 0, queued = false;
  const clamp = (v) => Math.max(-1, Math.min(1, v));

  const look = () => {
    queued = false;
    // measure all of them before moving any, so the browser lays out once instead of once per mascot
    const rects = mascots.map((m) => (idle(m) ? m.getBoundingClientRect() : null));
    mascots.forEach((m, i) => {
      const c = CAST[m.dataset.mascot];
      const r = rects[i];
      if (!r) { m.style.removeProperty('--flip'); m.style.removeProperty('--lean'); m.style.removeProperty('--lx'); m.style.removeProperty('--ly'); return; }
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      if (c.look === 'flip') {
        m.style.setProperty('--flip', dx < -r.width * .25 ? -1 : 1);
        m.style.setProperty('--ly', Math.abs(dy) > 120 ? Math.sign(dy) : 0);
      } else if (c.look === 'swing') {
        m.style.setProperty('--lean', (clamp(dx / 420) * -9).toFixed(2));
      } else if (c.look === 'nudge') {
        m.style.setProperty('--lx', Math.abs(dx) > 60 ? Math.sign(dx) : 0);
        m.style.setProperty('--ly', Math.abs(dy) > 60 ? Math.sign(dy) : 0);
      } else if (c.look === 'eyes') {
        const k = Math.min(1, d / 160) * c.reach;
        const to = `${(dx / d * k).toFixed(2)}px ${(dy / d * k).toFixed(2)}px`;
        $$(c.pupils, m).forEach((p) => { p.style.translate = to; });
      }
    });
  };
  addEventListener('pointermove', (e) => {
    if (!inView || e.pointerType === 'touch') return;
    px = e.clientX; py = e.clientY;
    if (!queued) { queued = true; requestAnimationFrame(look); }
  }, { passive: true });
})();

/* ---------- Competition badges: lanyards you can swing, fling and turn over ----------
   Each badge is a pendulum hanging from its hook. Drag to swing it, fling it hard
   and it loops right round and knocks its neighbours; click to turn it over.
   The loop only runs while something moves. */
(() => {
  const list = $('.lanyards');
  if (!list) return;
  const K = 16;                                     // gravity over length (rad/s²)
  const damp = (w) => (Math.abs(w) > 5 ? .6 : 1.8);  // light while it spins, firm once it only swings
  const MAX_W = 28;                                 // fastest fling (rad/s)
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const stacked = matchMedia('(max-width: 840px)');

  const S = $$('.lanyard', list).map((el) => ({
    el, swing: $('.lanyard__swing', el), badge: $('.badge', el), shadow: $('.lanyard__shadow', el),
    th: 0, w: 0, y: 0, vy: 0, drag: null, hitAt: 0, onFront: null,
  }));
  // the badge, its shadow on the wall (lit from the upper left), and the sleeve's shine, which slides with the angle
  const paint = (s) => {
    const y = s.y.toFixed(1), a = s.th.toFixed(4);
    s.swing.style.transform = `translateY(${y}px) rotate(${a}rad)`;
    if (s.shadow) s.shadow.style.transform = `translate(10px, ${(s.y + 14).toFixed(1)}px) rotate(${a}rad)`;
    s.badge.style.setProperty('--sh', Math.sin(s.th).toFixed(3));
  };

  // how far a badge can swing before it touches the next one (row layout only)
  let reach = 1;
  const measure = () => {
    if (stacked.matches || S.length < 2) { reach = Infinity; return; }
    const a = S[0].el.getBoundingClientRect(), b = S[1].el.getBoundingClientRect();
    const gap = (b.left + b.width / 2) - (a.left + a.width / 2) - S[0].badge.offsetWidth;
    reach = Math.asin(Math.min(1, Math.max(.05, (gap + 6) / (S[0].badge.offsetTop + S[0].badge.offsetHeight * .85))));
  };

  const bump = (s, i, now) => {
    if (!isFinite(reach) || now - s.hitAt < 220) return;
    const dir = s.th < -reach && s.w < 0 ? 1 : s.th > reach && s.w > 0 ? -1 : 0; // bottom swings right → right neighbour
    const n = S[i + dir];
    if (!dir || !n || n.el.offsetTop !== s.el.offsetTop) return; // only a neighbour on the same rail
    n.w += s.w * (Math.abs(s.w) > 9 ? .35 : .6);
    if (!s.drag) s.w *= Math.abs(s.w) > 9 ? .85 : -.3; // a hard toss rides over its neighbour, a soft swing bounces off
    s.hitAt = n.hitAt = now;
  };

  let raf = 0, last = 0;
  const tick = (now) => {
    const dt = Math.min(.033, (now - last) / 1000 || .016);
    last = now;
    let moving = false;
    S.forEach((s, i) => {
      if (s.drag) { moving = true; bump(s, i, now); return; }
      if (s.y || s.vy) { // dropping in on the strap
        s.vy += (-s.y * 120 - s.vy * 13) * dt;
        s.y += s.vy * dt;
        if (Math.abs(s.y) < .3 && Math.abs(s.vy) < 4) { s.y = 0; s.vy = 0; } else moving = true;
      }
      s.w = Math.max(-MAX_W, Math.min(MAX_W, s.w + (-K * Math.sin(s.th) - damp(s.w) * s.w) * dt));
      s.th = wrap(s.th + s.w * dt);
      if (Math.abs(s.w) > .003 || Math.abs(s.th) > .003) moving = true; else { s.w = 0; s.th = 0; }
      bump(s, i, now);
      paint(s);
    });
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf && !reduceMotion) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const push = (s, w) => { if (reduceMotion) return; s.w += w; wake(); };

  // turning a badge over
  const flip = (s, on, byKey) => {
    on = on ?? !s.badge.classList.contains('is-flipped');
    s.badge.classList.toggle('is-flipped', on);
    const [front, back] = $$('.badge__face', s.badge);
    front.inert = on;
    back.inert = !on;
    if (byKey) (on ? $('.badge__turn', back) : front).focus({ preventScroll: true });
    push(s, on ? -1.4 : 1.4);
    if (!on) s.onFront?.();
  };

  S.forEach((s, i) => {
    const front = $('.badge__front', s.badge);
    const angleAt = (e) => {
      const r = s.el.getBoundingClientRect();
      return Math.atan2(-(e.clientX - (r.left + r.width / 2)), e.clientY - r.top);
    };

    s.badge.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.no-drag, input, a, textarea')) return;
      measure();
      s.drag = { id: e.pointerId, a0: angleAt(e), th0: s.th, x: e.clientX, y: e.clientY, moved: false, hist: [[e.timeStamp, s.th]] };
      s.badge.setPointerCapture(e.pointerId);
      S.forEach((o) => o.el.classList.toggle('is-front', o === s));
    });
    s.badge.addEventListener('pointermove', (e) => {
      const d = s.drag;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
      if (!d.moved) { d.moved = true; s.el.classList.add('is-dragging'); s.y = 0; s.vy = 0; }
      s.th = d.th0 + wrap(angleAt(e) - d.a0);
      d.hist.push([e.timeStamp, s.th]);
      while (d.hist.length > 2 && e.timeStamp - d.hist[0][0] > 90) d.hist.shift();
      const [t0, a0] = d.hist[0];
      s.w = e.timeStamp > t0 ? wrap(s.th - a0) / ((e.timeStamp - t0) / 1000) : 0;
      paint(s);
      wake();
    });
    const release = (e) => {
      const d = s.drag;
      if (!d || d.id !== e.pointerId) return;
      s.drag = null;
      s.el.classList.remove('is-dragging');
      if (d.moved) {
        if (reduceMotion) { s.th = 0; s.w = 0; paint(s); return; }
        const held = e.timeStamp - d.hist[d.hist.length - 1][0] > 80; // stopped before letting go
        s.w = held ? 0 : Math.abs(s.w) > 4 ? s.w * 1.5 : s.w;         // a flick throws a bit harder
        s.w = Math.max(-MAX_W, Math.min(MAX_W, s.w));
        wake();
      } else if (e.type === 'pointerup') {
        flip(s);
      }
    };
    s.badge.addEventListener('pointerup', release);
    s.badge.addEventListener('pointercancel', release);

    // keyboard: Enter/Space turns it over (detail 0 = not a pointer click), arrows give it a push
    front.addEventListener('click', (e) => { if (e.detail === 0) flip(s, true, true); });
    front.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); measure(); push(s, e.key === 'ArrowLeft' ? 4 : -4); }
    });
    $$('.badge__turn', s.badge).forEach((b) => b.addEventListener('click', (e) => flip(s, false, e.detail === 0)));
  });

  // they drop in on their straps once, the first time you reach them
  if (!reduceMotion && 'IntersectionObserver' in window) {
    S.forEach((s) => s.el.classList.add('is-waiting'));
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      measure();
      S.forEach((s, i) => setTimeout(() => {
        s.el.classList.remove('is-waiting');
        s.y = -150; s.vy = 0; s.th = [.2, -.16, .24][i % 3];
        wake();
        if (s.el.dataset.badge === 'stack') setTimeout(() => aimBeam(true), 700);
      }, i * 140));
    }, { threshold: .35 });
    io.observe(list);
  }
  stacked.addEventListener?.('change', measure);

  /* --- toys on the backs --- */
  const byId = (id) => S.find((s) => s.el.dataset.badge === id);

  // DSCO: a made-up student's risk over the first 4 weeks
  const RISK = [18, 34, 57, 72];
  const range = $('#toy-week');
  const renderWeek = () => {
    const wk = +range.value, r = RISK[wk - 1];
    const status = r < 30 ? 'on track' : r < 55 ? 'keep an eye on them' : 'reach out now';
    const toy = range.closest('.toy');
    toy.style.setProperty('--fill', r / 100);
    toy.style.setProperty('--risk', r < 30 ? '#6FC48F' : r < 55 ? '#F2B35E' : '#E07A5F');
    $('.toy__out', toy).textContent = `${t('Week')} ${wk} · ${t('risk')} ${r}% · ${t(status)}`;
  };
  range?.addEventListener('input', renderWeek);

  // Rumpun Day: a tiny word-based sentiment guess (the real model was trained on reviews)
  const POS = new Set('good great love loved tasty delicious fresh clean friendly recycle recycled recyclable reusable eco green sustainable organic local nice amazing best healthy enak bagus mantap ramah bersih segar suka lezat hijau organik lokal sehat'.split(' '));
  const NEG = new Set('bad dirty plastic waste wasteful rude slow expensive cold stale worst awful terrible trash smelly mahal kotor lambat buruk jelek basi sampah kecewa plastik boros bau'.split(' '));
  const NOT = new Set("not no never dont don't isnt isn't wasnt wasn't without tidak gak nggak ga bukan kurang tanpa".split(' '));
  const review = $('#toy-review');
  const renderReview = () => {
    let score = 0, neg = 0;
    (review.value.toLowerCase().match(/[a-z']+/g) || []).forEach((w) => {
      if (NOT.has(w)) { neg = 2; return; }
      const v = POS.has(w) ? 1 : NEG.has(w) ? -1 : 0;
      if (v) { score += neg ? -v : v; neg = 0; } else if (neg) neg--;
    });
    const toy = review.closest('.toy');
    toy.style.setProperty('--mood', .5 + Math.max(-2, Math.min(2, score)) * .25);
    $('.toy__out', toy).textContent = t(score > 0 ? 'Positive' : score < 0 ? 'Negative' : 'Neutral');
    review.placeholder = t('Fresh food, no plastic');
  };
  review?.addEventListener('input', renderReview);

  // GBECC: stamp the proposal, and the thunk shakes the badge
  const stampBtn = $('.toy__stamp');
  stampBtn?.addEventListener('click', () => {
    const s = byId('gbecc');
    s.badge.classList.remove('is-stamped');
    void s.badge.offsetWidth;
    s.badge.style.setProperty('--tilt', `${(Math.random() * 14 - 10).toFixed(1)}deg`);
    const stamp = $('.stamp', s.badge), pad = stamp.parentElement;
    s.badge.style.setProperty('--bleed-y', `${pad.offsetTop + stamp.offsetTop + stamp.offsetHeight / 2}px`);
    s.badge.classList.add('is-stamped');
    stampBtn.textContent = t('Stamp again');
    setTimeout(() => push(s, Math.random() < .5 ? 2.6 : -2.6), 180);
  });

  // STACK: Mercusoar's loop. A PC sends a Flare, and the assistant helps the oldest one first
  const seatGrids = $$('.stack__seats');
  seatGrids.forEach((g) => { g.innerHTML = '<i></i>'.repeat(40); });
  const flareBtn = $('.toy__flare'), helpBtn = $('.toy__help');
  const frontSeats = seatGrids[0] ? $$('i', seatGrids[0]) : [];
  const toySeats = seatGrids[1] ? $$('i', seatGrids[1]) : [];
  const queue = [];
  const chart = $('.stack__chart'), beam = $('.stack__beam');
  // the front shows the queue (PC 14 asking when it's empty); the beam lands on the oldest Flare.
  // Offsets, not bounding boxes, so a swinging badge doesn't skew the maths.
  const aimAt = (i) => {
    const seat = frontSeats[i];
    const lx = chart.offsetWidth - 15, ly = 13;
    const dx = seat.offsetLeft + seat.offsetWidth / 2 - lx, dy = seat.offsetTop + seat.offsetHeight / 2 - ly;
    let ang = Math.atan2(dy, dx) * 180 / Math.PI;
    if (ang < 0) ang += 360; // keep left-pointing angles continuous (no jump across 180)
    chart.style.setProperty('--lx', `${lx}px`);
    chart.style.setProperty('--ly', `${ly}px`);
    chart.style.setProperty('--ang', `${ang.toFixed(1)}deg`);
    chart.style.setProperty('--len', `${(Math.hypot(dx, dy) + 8).toFixed(1)}px`);
  };
  function aimBeam(sweep) {
    if (!chart || !frontSeats.length) return;
    const lit = queue.length ? queue : [13];
    frontSeats.forEach((el, i) => el.classList.toggle('is-lit', lit.includes(i)));
    if (sweep && !reduceMotion) {
      beam.style.transition = 'none';
      aimAt(0); // start from the far corner of the lab, then sweep across to the Flare
      void beam.offsetWidth;
      beam.style.transition = '';
    }
    aimAt(lit[0]);
  }
  aimBeam(false);
  const stackBadge = byId('stack');
  if (stackBadge) stackBadge.onFront = () => setTimeout(() => aimBeam(true), 350);
  const renderFlares = () => {
    toySeats.forEach((el, i) => {
      el.classList.toggle('is-lit', queue.includes(i));
      el.classList.toggle('is-next', queue[0] === i);
    });
    helpBtn.disabled = !queue.length;
    flareBtn.disabled = queue.length === toySeats.length;
    $('.toy__out', flareBtn.closest('.toy')).textContent = queue.length
      ? `PC ${queue[0] + 1} ${t('is next')} · ${queue.length} ${t(queue.length === 1 ? 'Flare' : 'Flares')}`
      : t('No Flares yet');
  };
  flareBtn?.addEventListener('click', () => {
    const free = toySeats.map((_, i) => i).filter((i) => !queue.includes(i));
    if (!free.length) return;
    queue.push(free[Math.floor(Math.random() * free.length)]);
    renderFlares();
  });
  helpBtn?.addEventListener('click', () => {
    queue.shift();
    renderFlares();
    push(byId('stack'), Math.random() < .5 ? 1.2 : -1.2);
  });

  // keep the toys' own text in the chosen language
  $('.lang-toggle')?.addEventListener('click', () => setTimeout(() => {
    if (range) renderWeek();
    if (review) renderReview();
    if (flareBtn) renderFlares();
    if (stampBtn && byId('gbecc').badge.classList.contains('is-stamped')) stampBtn.textContent = t('Stamp again');
  }));
})();

/* ---------- Easter egg: click the logo 5 times quickly for a meteor shower ---------- */
(() => {
  const logo = $('.brand');
  let clicks = 0, timer;
  const shower = () => {
    const colors = ['var(--accent)', 'var(--accent-2)', 'var(--brass-hi)', 'rgb(var(--star))', 'rgb(var(--star-warm))'];
    for (let i = 0; i < 28; i++) {
      const m = document.createElement('span');
      m.className = 'meteor';
      m.style.left = `${Math.random() * 110 - 5}vw`;
      m.style.top = `${Math.random() * 40 - 20}vh`;
      m.style.setProperty('--c', colors[i % colors.length]);
      m.style.animationDelay = `${Math.random() * 1.2}s`;
      m.style.animationDuration = `${.9 + Math.random() * .8}s`;
      document.body.append(m);
      m.addEventListener('animationend', () => m.remove());
    }
    toast(t('You found the meteor shower! Make a wish.'));
  };
  logo.addEventListener('click', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { clicks = 0; }, 1500);
    if (++clicks === 5) { clicks = 0; if (!reduceMotion) shower(); else toast(t('You found the meteor shower! Make a wish.')); }
  });
})();

/* ---------- More work: a small screenshot of the site follows the cursor down the rows (mouse only) ---------- */
(() => {
  const list = $('.more__list');
  if (!list || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const rows = $$('li[data-peek]', list);
  if (!rows.length) return;

  const peek = document.createElement('div');
  peek.className = 'more-peek';
  peek.setAttribute('aria-hidden', 'true');
  peek.innerHTML = '<img alt="" width="640" height="400" decoding="async">';
  document.body.append(peek);
  const img = $('img', peek);
  const W = 280, H = 175, GAP = 28;

  let loaded = false, on = false, raf = 0;
  const pos = { x: 0, y: 0, r: 0 }, aim = { x: 0, y: 0, r: 0 };

  const draw = () => { peek.style.transform = `translate3d(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px,0) rotate(${pos.r.toFixed(2)}deg)`; };
  const tick = () => {
    const k = .2;
    pos.x += (aim.x - pos.x) * k;
    pos.y += (aim.y - pos.y) * k;
    pos.r += (aim.r - pos.r) * k;
    draw();
    // rest once it has caught up, so nothing runs while the cursor is still
    raf = Math.abs(aim.x - pos.x) + Math.abs(aim.y - pos.y) + Math.abs(aim.r - pos.r) > .3 ? requestAnimationFrame(tick) : 0;
  };

  const place = (e, jump) => {
    const right = e.clientX + GAP + W < innerWidth - 16;
    const x = right ? e.clientX + GAP : e.clientX - GAP - W;
    const y = Math.max(72, Math.min(innerHeight - H - 16, e.clientY - H / 2));
    // a slight tilt that leans with the side it sits on and with how fast the cursor moves
    const lean = reduceMotion ? 0 : Math.max(-5, Math.min(5, (right ? -2 : 2) + (x - aim.x) * .15));
    aim.x = x; aim.y = y; aim.r = lean;
    if (jump || reduceMotion) { pos.x = x; pos.y = y; pos.r = lean; draw(); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const hide = () => { on = false; peek.classList.remove('is-on'); };

  list.addEventListener('pointerenter', () => {
    if (loaded) return;
    loaded = true;
    rows.forEach((r) => { const i = new Image(); i.src = r.dataset.peek; });
  });
  list.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const row = e.target.closest('li[data-peek]');
    if (!row) { hide(); return; }
    if (!img.src.endsWith(row.dataset.peek)) img.src = row.dataset.peek;
    place(e, !on);
    if (!on) { on = true; peek.classList.add('is-on'); }
  });
  list.addEventListener('pointerleave', hide);
  addEventListener('scroll', hide, { passive: true });
})();

/* ---------- Peephole previews: a porthole on each door plays a short silent clip of the site ---------- */
(() => {
  const hall = $('.hall');
  if (!hall) return;
  const peeks = $$('.peek[data-peek]', hall);
  if (!peeks.length) return;
  const touch = matchMedia('(hover: none)').matches;
  // reduced motion or a data saver: the porthole shows a still frame instead of the clip
  const still = reduceMotion || (navigator.connection && navigator.connection.saveData);
  const doorOf = (pk) => pk.closest('.door');

  // the clip is only made the first time its door is hovered or centred
  const fill = (pk) => {
    if (pk.firstChild) return pk.firstChild;
    const base = `assets/peeks/${pk.dataset.peek}`;
    let el;
    if (still) {
      el = new Image();
      el.alt = '';
      el.src = `${base}.webp`;
    } else {
      el = document.createElement('video');
      el.muted = true;
      el.playsInline = true;
      el.loop = !touch;
      el.preload = 'auto';
      el.poster = `${base}.webp`;
      el.disablePictureInPicture = true;
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<source src="${base}.webm" type="video/webm"><source src="${base}.mp4" type="video/mp4">`;
      if (touch) el.addEventListener('ended', () => stop(pk));
    }
    pk.append(el);
    return el;
  };

  const start = (pk) => {
    const door = doorOf(pk);
    if (!door || door.classList.contains('is-open')) return;
    const el = fill(pk);
    door.classList.add('is-peeking');
    if (el.play) { el.currentTime = 0; el.play().catch(() => {}); }
  };
  const stop = (pk) => {
    const door = doorOf(pk);
    if (door) door.classList.remove('is-peeking');
    const el = pk.firstChild;
    if (el && el.pause) setTimeout(() => { if (!door.classList.contains('is-peeking')) el.pause(); }, 300);
  };

  if (!touch) {
    // mouse: plays while you hover the door (or tab to it), and stops when you leave
    peeks.forEach((pk) => {
      const door = doorOf(pk);
      door.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') start(pk); });
      door.addEventListener('pointerleave', () => stop(pk));
      door.addEventListener('focus', () => { if (door.matches(':focus-visible')) start(pk); });
      door.addEventListener('blur', () => stop(pk));
      door.addEventListener('click', () => stop(pk));
    });
    return;
  }

  // touch: the door that has rested in the middle of the hall for a second plays its clip once
  let timer = 0, live = null, inView = false;
  const halt = () => { clearTimeout(timer); if (live) { stop(live); live = null; } };
  hall.addEventListener('settle', (e) => {
    halt();
    const pk = e.detail && $('.peek[data-peek]', e.detail);
    if (!pk || !inView) return;
    timer = setTimeout(() => { live = pk; start(pk); }, 1000);
  });
  // turning the hall or opening a door stops it
  hall.addEventListener('pointerdown', halt);
  hall.addEventListener('click', halt, true);
  new IntersectionObserver(([en]) => {
    const was = inView;
    inView = en.intersectionRatio > .5;
    if (!inView) { halt(); return; }
    if (was) return;
    // coming into view: the door facing you (the one drawn on top) gets its turn
    const front = $$('.slot', hall).sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0];
    const pk = front && $('.peek[data-peek]', front);
    if (pk) { clearTimeout(timer); timer = setTimeout(() => { live = pk; start(pk); }, 1000); }
  }, { threshold: [0, .5, 1] }).observe(hall);
})();

/* ---------- Roll call: the first time the hall comes into view, the mascots arrive at their posts one after another ---------- */
(() => {
  const html = document.documentElement, hall = $('.hall');
  if (!hall || !html.classList.contains('rollcall')) return;
  const mascots = $$('.mascot', hall);
  const waiting = new Set(mascots);
  const DUR = 700, GAP = 300;

  // how each one gets there; keyframes use translate/rotate/scale, so they stack on top of the mascots' own transforms
  const ARRIVE = {
    // drops onto the arch and bounces, in 8-bit steps
    mewy: { ms: DUR, frames: [
      { translate: '0 -150px', opacity: 0, easing: 'steps(1)' },
      { translate: '0 -150px', opacity: 1, offset: .04, easing: 'steps(7, end)' },
      { translate: '0 0', offset: .55, easing: 'steps(3, end)' },
      { translate: '0 -16px', offset: .75, easing: 'steps(3, end)' },
      { translate: '0 0', opacity: 1 },
    ] },
    // flaps in from the upper right and hooks on
    ping: { ms: DUR + 100, play: (m) => playFrames(m, CAST.ping.tell, CAST.ping.tellFps, 0), frames: [
      { translate: '150px -110px', rotate: '-24deg', opacity: 0, easing: 'cubic-bezier(.3, .7, .4, 1)' },
      { opacity: 1, offset: .2 },
      { translate: '-8px 10px', rotate: '8deg', offset: .75 },
      { translate: '0 0', rotate: '0deg', opacity: 1 },
    ] },
    // rolls in curled up along the floor, then uncurls
    shift: { ms: DUR + 150, play: (m) => playFrames(m, range(3, 10), 12, 0), frames: [
      { translate: '-180px 0', opacity: 0, easing: 'cubic-bezier(.25, .8, .35, 1)' },
      { opacity: 1, offset: .15 },
      { translate: '0 0', opacity: 1 },
    ] },
    // slides out from behind its door
    raccoon: { ms: DUR, frames: [
      { translate: '-56px 6px', opacity: 0, easing: 'cubic-bezier(.3, 1.4, .5, 1)' },
      { opacity: 1, offset: .25 },
      { translate: '0 0', opacity: 1 },
    ] },
    // belly-slides in from the right, then stands up
    pip: { ms: DUR + 150, frames: [
      { translate: '170px 22px', rotate: '78deg', opacity: 0, easing: 'cubic-bezier(.2, .7, .4, 1)' },
      { opacity: 1, offset: .12 },
      { translate: '0 22px', rotate: '78deg', offset: .62, easing: 'cubic-bezier(.3, 1.5, .5, 1)' },
      { translate: '0 0', rotate: '0deg', opacity: 1 },
    ] },
    // rolls onto the counter like a wheel
    reelo: { ms: DUR, frames: [
      { translate: '-120px 0', rotate: '-540deg', opacity: 0, easing: 'cubic-bezier(.2, .75, .35, 1)' },
      { opacity: 1, offset: .15 },
      { translate: '0 0', rotate: '0deg', opacity: 1 },
    ] },
    // swims up into its dish and wobbles to a stop
    lyso: { ms: DUR + 100, frames: [
      { translate: '0 54px', scale: '.3', opacity: 0, easing: 'cubic-bezier(.3, .8, .4, 1)' },
      { opacity: 1, offset: .3 },
      { translate: '0 -8px', scale: '1.08 .94', offset: .7 },
      { translate: '0 0', scale: '1', opacity: 1 },
    ] },
    // waddles in from the right, rocking from foot to foot
    whiff: { ms: DUR + 200, frames: [
      { translate: '130px 0', rotate: '0deg', opacity: 0 },
      { translate: '98px -4px', rotate: '7deg', opacity: 1, offset: .25 },
      { translate: '65px 0', rotate: '-6deg', offset: .5 },
      { translate: '30px -4px', rotate: '6deg', offset: .75 },
      { translate: '0 0', rotate: '0deg', opacity: 1 },
    ] },
  };

  const arrive = (m, delay = 0) => {
    if (!waiting.has(m)) return;
    waiting.delete(m);
    const a = ARRIVE[m.dataset.mascot];
    m.classList.add('is-arrived', 'is-arriving');
    if (!a || !m.animate) { m.classList.remove('is-arriving'); return; }
    const run = m.animate(a.frames, { duration: a.ms, delay, fill: 'backwards' });
    if (a.play) setTimeout(() => a.play(m), delay);
    const done = () => m.classList.remove('is-arriving');
    run.finished.then(done, done);
    m._arrival = run;
  };
  // skip straight to the end (someone clicked before it got there)
  const land = (m) => { arrive(m); if (m._arrival) m._arrival.finish(); };

  // a mascot is "in view" when its door is shown in the hall and its middle is on screen
  const inView = (m) => {
    const slot = m.closest('.slot');
    if (!slot || slot.style.visibility === 'hidden' || parseFloat(slot.style.opacity || '1') < .5) return false;
    const r = m.getBoundingClientRect(), x = r.left + r.width / 2;
    return x > 0 && x < innerWidth;
  };
  const callVisible = (gap) => {
    const now = [...waiting].filter(inView).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    now.forEach((m, i) => arrive(m, i * gap));
    return now.length;
  };

  let started = false, seen = false;
  const begin = () => {
    if (started || !seen || html.classList.contains('intro-on')) return;
    started = true;
    try { sessionStorage.setItem('rollCalled', '1'); } catch (e) { /* private mode */ }
    callVisible(GAP);
  };
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio >= .4; begin(); }, { threshold: [0, .4, .7] }).observe(hall);
  // wait for the intro to finish if it is playing
  new MutationObserver(begin).observe(html, { attributes: true, attributeFilter: ['class'] });

  // the ones out of view arrive the first time you turn the hall to them
  hall.addEventListener('settle', () => { if (started) callVisible(200); });
  // clicking a door or a mascot before its mascot got there: it is there at once
  hall.addEventListener('click', (e) => {
    const slot = e.target.closest('.slot');
    const m = slot && $('.mascot', slot);
    if (m && waiting.has(m)) land(m);
  }, true);
})();

/* ---------- Door sounds: off by default; each door plays its own short sound as it opens (made with Web Audio) ---------- */
(() => {
  const hall = $('.hall'), btn = $('.hall__sound');
  if (!hall || !btn) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { btn.hidden = true; return; }
  let on = false, ctx = null, master = null;
  try { on = localStorage.getItem('doorSound') === '1'; } catch (e) { /* private mode */ }

  // the context is made on the first click, as browsers require
  const audio = () => {
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = .22; // quiet
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  // small building blocks
  const env = (g, t, peak, attack, decay) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + attack + decay);
  };
  const tone = (type, freq, t, { peak = .5, attack = .005, decay = .2, to = null, glide = .1, out = master } = {}) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
    env(g, t, peak, attack, decay);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + attack + decay + .05);
  };
  let noiseBuf = null;
  const noise = (t, dur, { type = 'bandpass', freq = 2000, q = 1, to = null, peak = .5, attack = .005, decay = dur } = {}) => {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf;
    src.loop = true;
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    f.Q.value = q;
    env(g, t, peak, attack, decay);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + attack + decay + .05);
    return g;
  };

  const SOUNDS = {
    // Mewing Academy: an 8-bit "press start" chime
    mewing: (t) => {
      [523.25, 659.25, 783.99].forEach((f, i) => tone('square', f, t + i * .075, { peak: .22, decay: .09 }));
      tone('square', 1046.5, t + .225, { peak: .22, decay: .45 });
    },
    // ZeroSignal: a sonar ping and its echo
    zero: (t) => {
      tone('sine', 1250, t, { peak: .6, attack: .004, decay: 1.1, to: 1150, glide: .4 });
      tone('sine', 1250, t + .38, { peak: .18, attack: .004, decay: .8, to: 1150, glide: .4 });
    },
    // Glitch Type: a quick burst of key clacks
    glitch: (t) => {
      [0, .085, .16, .27, .34, .45].forEach((d, i) => {
        noise(t + d, .03, { freq: 2600 + (i % 3) * 600, q: 3, peak: .7, attack: .001, decay: .035 });
        tone('triangle', 180 + (i % 2) * 40, t + d, { peak: .25, attack: .001, decay: .03 });
      });
    },
    // Sketchy: three strokes of a pen across paper
    sketchy: (t) => {
      [[0, 2600, 3400], [.22, 3200, 2400], [.44, 2800, 3600]].forEach(([d, a, b]) => noise(t + d, .17, { freq: a, to: b, q: 2.5, peak: .4, attack: .03, decay: .15 }));
    },
    // Xentinel: a splash, then a few bubbles
    xentinel: (t) => {
      noise(t, .6, { type: 'lowpass', freq: 3200, to: 380, q: .7, peak: .7, attack: .01, decay: .6 });
      [.25, .38, .5, .66].forEach((d, i) => tone('sine', 520 + i * 90, t + d, { peak: .22, attack: .005, decay: .07, to: 900 + i * 120, glide: .06 }));
    },
    // Reelo: a film projector whirring up
    reelo: (t) => {
      tone('sine', 110, t, { peak: .2, attack: .15, decay: 1.1 });
      for (let i = 0; i < 20; i++) noise(t + i * .055, .02, { freq: 1500, q: 4, peak: .35 * Math.min(1, (i + 3) / 8) * (i > 14 ? (20 - i) / 6 : 1), attack: .001, decay: .02 });
    },
    // Lysogenic: a squishy pop
    lyso: (t) => {
      tone('sine', 480, t, { peak: .6, attack: .005, decay: .16, to: 110, glide: .14 });
      noise(t + .17, .04, { freq: 1800, q: 1.5, peak: .5, attack: .001, decay: .05 });
      tone('sine', 950, t + .17, { peak: .4, attack: .002, decay: .14, to: 300, glide: .12 });
    },
    // Trasher: the scanner's two beeps, steel crumpling, and the thud of it landing in the truck
    trasher: (t) => {
      tone('sine', 880, t, { peak: .3, decay: .07 });
      tone('sine', 1320, t + .3, { peak: .3, decay: .1 });
      [.4, .45, .52, .57, .64].forEach((d, i) => noise(t + d, .05, { freq: 1500 + (i % 3) * 900, q: 1.8, peak: .45, attack: .002, decay: .05 }));
      tone('triangle', 150, t + .98, { peak: .7, attack: .003, decay: .22, to: 60, glide: .14 });
    },
  };

  const render = () => {
    btn.setAttribute('aria-pressed', String(on));
    btn.title = t(on ? 'Sound on' : 'Sound off');
  };
  btn.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem('doorSound', on ? '1' : '0'); } catch (e) { /* private mode */ }
    render();
    // a soft two-note blip to say it is on
    if (on) { audio(); const n = ctx.currentTime + .02; master.gain.setValueAtTime(.22, n); tone('sine', 660, n, { peak: .25, decay: .08 }); tone('sine', 990, n + .08, { peak: .25, decay: .12 }); }
  });
  // evens them out: each one peaks at about the same (quiet) level
  const LEVEL = { mewing: 3.2, zero: 1.2, glitch: 1.7, sketchy: 3, xentinel: 1.3, reelo: 3, lyso: 1.2, trasher: 1.5 };
  hall.addEventListener('enter', (e) => {
    const play = on && SOUNDS[e.detail.id];
    if (!play) return;
    audio();
    const at = ctx.currentTime + .02;
    master.gain.setValueAtTime(.22 * (LEVEL[e.detail.id] || 1), at);
    play(at);
  });
  render();
  // the tooltip follows the language switch
  const langBtn = $('.lang-toggle');
  if (langBtn) langBtn.addEventListener('click', () => setTimeout(render, 0));
})();

/* ---------- Pocket companion: after you leave a room, its mascot keeps you company in the corner ---------- */
(() => {
  const hall = $('.hall');
  if (!hall) return;
  const store = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } };
  const read = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  if (read('buddyGone') === '1') return;

  const box = document.createElement('div');
  box.className = 'buddy is-away';
  box.hidden = true;
  box.innerHTML = '<button class="buddy__pal" type="button"><span class="buddy__body"></span></button><button class="buddy__close" type="button"><span aria-hidden="true">×</span></button>';
  document.body.append(box);
  const pal = $('.buddy__pal', box), body = $('.buddy__body', box), closeBtn = $('.buddy__close', box);
  const small = matchMedia('(max-width: 700px)');
  let id = null, mascot = null, gone = false, hallNear = false, footNear = false;

  const nameOf = () => (mascot ? mascot.getAttribute('aria-label').split(/[,.]/)[0].trim() : '');
  const label = () => {
    pal.setAttribute('aria-label', `${nameOf()}: ${t('back to its door')}`);
    closeBtn.setAttribute('aria-label', `${t('Dismiss')} ${nameOf()}`);
  };

  // a copy of the mascot, sized for the corner: sprite sheets keep their frames, drawn ones are cloned with fresh ids
  const dress = () => {
    const h = small.matches ? 40 : 56;
    const sprite = $('.mascot__sprite', mascot);
    if (sprite) {
      const cs = getComputedStyle(mascot), s = document.createElement('span');
      s.className = 'mascot__sprite';
      // (--sheet is used inside css/style.css, so its url stays relative to that file)
      ['--fw', '--fh', '--n', '--sheet'].forEach((v) => s.style.setProperty(v, cs.getPropertyValue(v).trim()));
      s.style.setProperty('--s', (h / parseFloat(cs.getPropertyValue('--fh'))).toFixed(3));
      body.replaceChildren(s);
    } else {
      const svg = $('svg', mascot);
      let html = svg ? svg.outerHTML : '';
      [...html.matchAll(/id="([^"]+)"/g)].forEach(([, x]) => { html = html.split(`id="${x}"`).join(`id="${x}-pal"`).split(`#${x})`).join(`#${x}-pal)`); });
      body.innerHTML = html;
    }
    label();
  };

  const show = () => {
    const away = gone || !id || hallNear;
    box.classList.toggle('is-away', away);
  };

  const hopIn = () => {
    if (reduceMotion || !body.animate) return;
    body.animate([
      { translate: '-70px 0', opacity: 0 },
      { translate: '-30px -26px', opacity: 1, offset: .45 },
      { translate: '0 0', offset: .8 },
      { translate: '0 -6px', offset: .9 },
      { translate: '0 0' },
    ], { duration: 650, easing: 'cubic-bezier(.3, .7, .4, 1)' });
  };

  const join = (newId) => {
    const m = $(`.door[data-project="${newId}"]`, hall)?.closest('.slot')?.querySelector('.mascot');
    if (!m || gone) return;
    const fresh = newId !== id;
    id = newId; mascot = m;
    store('buddy', id);
    if (fresh) dress();
    box.hidden = false;
    requestAnimationFrame(() => { show(); if (fresh && !hallNear) hopIn(); });
  };

  // the room closes with the hall on screen, so it hops in as soon as you scroll away
  hall.addEventListener('leave', (e) => join(e.detail.id));
  new IntersectionObserver(([e]) => {
    const was = hallNear;
    hallNear = e.intersectionRatio > .25;
    show();
    if (was && !hallNear && id && !gone) hopIn();
  }, { threshold: [0, .25, .5] }).observe(hall);
  // at the bottom of the page it rises above the footer instead of sitting on its text
  const foot = $('.footer');
  if (foot) {
    let queued = false;
    const lift = () => { queued = false; box.style.setProperty('--lift', `${Math.max(0, innerHeight - foot.getBoundingClientRect().top).toFixed(0)}px`); };
    const onScroll = () => { if (footNear && !queued) { queued = true; requestAnimationFrame(lift); } };
    new IntersectionObserver(([e]) => { footNear = e.isIntersecting; lift(); }).observe(foot);
    addEventListener('scroll', onScroll, { passive: true });
  }

  // a glance toward the section that comes into view, then one small move; it rests between moves
  let resting = false, pending = null;
  const move = async (kind) => {
    if (reduceMotion || box.classList.contains('is-away')) return;
    // a section reached while it rests gets its move once the rest is over, if you are still there
    if (resting) { pending = kind; return; }
    resting = true;
    box.classList.add('is-glancing');
    const c = CAST[mascot.dataset.mascot] || {};
    const pupils = c.pupils ? $$(c.pupils, body) : [];
    pupils.forEach((p) => { p.style.translate = `${(c.reach || 3) * .7}px ${-(c.reach || 3) * .7}px`; });
    await wait(500);
    if (kind === 'wave') {
      await body.animate([{ rotate: '0deg' }, { rotate: '12deg' }, { rotate: '-10deg' }, { rotate: '10deg' }, { rotate: '0deg' }], { duration: 900, easing: 'ease-in-out' }).finished;
    } else if (kind === 'hop' || !$('.mascot__sprite', body)) {
      await body.animate([{ translate: '0 0' }, { translate: '0 -12px', offset: .4 }, { translate: '0 0', offset: .75 }, { translate: '0 -3px', offset: .88 }, { translate: '0 0' }], { duration: 600, easing: 'ease-out' }).finished;
    } else {
      await playFrames(body, c.tell, c.tellFps, 0);
    }
    await wait(400);
    box.classList.remove('is-glancing');
    pupils.forEach((p) => { p.style.translate = ''; });
    setTimeout(() => {
      resting = false;
      const k = pending;
      pending = null;
      if (k && MOVES[lastSection] === k) move(k);
    }, 2500);
  };
  const MOVES = { top: 'glance', about: 'move', journey: 'hop', possibilities: 'move', contact: 'wave' };
  let lastSection = null;
  const watch = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting || !id || gone) return;
    const sec = en.target.id;
    if (sec === lastSection) return;
    lastSection = sec;
    const kind = MOVES[sec];
    if (kind === 'glance') { box.classList.add('is-glancing'); setTimeout(() => box.classList.remove('is-glancing'), 1200); }
    else if (kind) move(kind);
  }), { rootMargin: '-45% 0px -45% 0px' });
  Object.keys(MOVES).forEach((s) => { const el = document.getElementById(s); if (el) watch.observe(el); });

  // clicking it takes you back to its door
  pal.addEventListener('click', () => {
    const door = $(`.door[data-project="${id}"]`, hall);
    if (!door) return;
    hall.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    Hall.bring(door).then(() => door.focus({ preventScroll: true }));
  });
  // the ×: it waves bye and leaves for the rest of the visit
  closeBtn.addEventListener('click', async () => {
    gone = true;
    store('buddyGone', '1');
    store('buddy', null);
    if (!reduceMotion && body.animate) await body.animate([{ rotate: '0deg' }, { rotate: '14deg' }, { rotate: '-12deg' }, { rotate: '0deg' }], { duration: 600 }).finished;
    show();
    setTimeout(() => { box.hidden = true; }, 500);
  });

  small.addEventListener('change', () => { if (mascot) dress(); });
  document.addEventListener('langchange', label);
  // still with you after a reload in the same visit
  const kept = read('buddy');
  if (kept) join(kept);
})();
