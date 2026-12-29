(() => {
  'use strict';

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const TAU = Math.PI * 2;
  const FONT = '"Space Mono", ui-monospace, "Courier New", monospace';
  const CFONT = '"Space Mono", "Courier New", monospace';
  const F_DISP = '"Shrikhand", "Fraunces", Georgia, serif';
  const F_SERIF = '"Fraunces", Georgia, serif';
  const F_HAND = '"Caveat", cursive';
  const PALETTE = ['#F3B42E', '#E8502E', '#FBF3E2', '#1F8F7F', '#F18AA6', '#3D6FD6'];
  const INK = '#231A14', CREAM = '#FFF6E6';
  const TAGS = { CONFESS: '#E8502E', DARE: '#F3B42E', 'WOULD YOU RATHER': '#3D6FD6', CUSTOM: '#1F8F7F' };
  const DARK_TAG = { 'WOULD YOU RATHER': 1, CUSTOM: 1 };
  const tagColor = t => TAGS[t] || '#E8502E';
  const tagInk = t => (DARK_TAG[t] ? CREAM : INK);
  const PAPER = ['#FFF7E6', '#FBD5DC', '#D7EDE2', '#D9E5FA', '#FBEAB0', '#F8DFC8'];
  const TAPES = ['rgba(243,180,46,.86)', 'rgba(241,138,166,.8)', 'rgba(61,111,214,.72)', 'rgba(31,143,127,.72)'];
  const AV_COLORS = ['#F3B42E', '#E8502E', '#1F8F7F', '#3D6FD6', '#F18AA6', '#9BC16B'];
  const AV_DARK = { '#E8502E': 1, '#1F8F7F': 1, '#3D6FD6': 1 };
  const WHEEL_COLORS = ['#F3B42E', '#E8502E', '#FBF3E2', '#1F8F7F', '#F18AA6', '#3D6FD6'];
  function segInk(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 0.48 ? CREAM : INK;
  }
  function monogramOf(alias) {
    const parts = String(alias || '').split(' ');
    return ((parts[1] || parts[0] || '?').charAt(0) || '?').toUpperCase();
  }
  const pick = a => a[(Math.random() * a.length) | 0];
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ---------- data ----------
  const DECIDE_PACKS = [
    { key: 'food', label: 'Food', items: ['Pizza', 'Sushi', 'Tacos', 'Burgers', 'Ramen', 'Salad'] },
    { key: 'watch', label: 'Movie night', items: ['Movie', 'Series', 'Book', 'Game', 'Podcast', 'Early night'] },
    { key: 'weekend', label: 'Weekend', items: ['Beach', 'Hike', 'Café', 'Shop', 'Museum', 'Bed rot'] }
  ];

  const SPILL_SOURCES = {
    confess: [
      { short: '🤫 Secret', text: 'Confess something you have never told anyone.' },
      { short: '😬 Lie', text: 'What is the lie you tell most often?' },
      { short: '👀 Crush', text: 'Who is your secret crush, and what is one thing they do that gets you every time?' },
      { short: '💸 Regret', text: 'What is the most money you have spent on something pointless?' },
      { short: '📱 Stalk', text: 'Whose profile do you check way too often?' },
      { short: '🎭 Fake', text: 'What is something you pretend to like just to fit in?' },
      { short: '😭 Cry', text: 'What is the last thing that made you cry?' },
      { short: '🙈 Embarrass', text: 'Share the most embarrassing thing saved on your phone.' },
      { short: '🤔 Unpopular', text: 'What is an opinion you have that would start a fight?' },
      { short: '🍟 Weird', text: 'What is the weirdest thing you have ever eaten? Be honest.' }
    ].map(x => ({ ...x, tag: 'CONFESS' })),
    dare: [
      { short: '🔥 Ex text', text: 'Text your ex “I miss your playlist” and post the reply.' },
      { short: '📸 Photo', text: 'Post the last photo in your camera roll, no caption, no context.' },
      { short: '🎤 Voice', text: 'Send a voice note singing the chorus of the last song you played.' },
      { short: '🕺 Moves', text: 'Show the world your best 5-second dance move on video.' },
      { short: '💬 Confess DM', text: 'DM someone you have not talked to in a year and ask how they are.' },
      { short: '🙃 Compliment', text: 'Give a genuinely nice compliment to the next person who texts you.' },
      { short: '📝 Rant', text: 'Rant for 30 seconds about something that annoys you way too much.' },
      { short: '🎭 Accent', text: 'Tell your day in a fake accent and post the voice note.' },
      { short: '🧊 Ice', text: 'Share your most controversial food take.' }
    ].map(x => ({ ...x, tag: 'DARE' })),
    wyr: [
      { short: '💰 Money', text: 'Would you rather be rich but always 10 minutes late, or poor but always early?' },
      { short: '👻 Ghost', text: 'Would you rather read minds for a day, or be invisible for a day?' },
      { short: '📱 No phone', text: 'Would you rather have no phone for a month or no friends for a month? (Ouch.)' },
      { short: '🎵 Forever', text: 'Would you rather listen to one song forever or never hear music again?' },
      { short: '🍽️ Food', text: 'Would you rather only eat your favorite food forever, or never eat it again?' },
      { short: '✈️ Travel', text: 'Would you rather travel 10 years into the future or 100 years?' },
      { short: '💔 Truth', text: 'Would you rather know when you will die or how you will die?' }
    ].map(x => ({ ...x, tag: 'WOULD YOU RATHER' }))
  };
  Object.keys(SPILL_SOURCES).forEach(k => SPILL_SOURCES[k].forEach(it => {
    it.short = it.short.replace(/^[^\w]+/, '').toUpperCase();
  }));
  const SPILL_PACKS = [
    { key: 'confess', label: 'Confess' },
    { key: 'dare', label: 'Dares' },
    { key: 'wyr', label: 'Would you rather' },
    { key: 'mix', label: 'Mix' }
  ];
  function buildDecidePack(key) {
    const p = DECIDE_PACKS.find(x => x.key === key);
    return p ? p.items.map(t => ({ text: t, short: t })) : [];
  }
  function buildSpillPack(key) {
    const C = SPILL_SOURCES.confess, D = SPILL_SOURCES.dare, W = SPILL_SOURCES.wyr;
    let src;
    if (key === 'confess') src = C;
    else if (key === 'dare') src = D;
    else if (key === 'wyr') src = W;
    else src = [...C.slice(0, 4), ...D.slice(0, 4), ...W.slice(0, 4)];
    return src.map(it => ({ text: it.text, short: it.short, tag: it.tag }));
  }

  const SEED = [
    { alias: 'Velvet Otter #27', emoji: '🦦', hue: 330, tag: 'CONFESS', prompt: 'Confess something you have never told anyone.', answer: 'I still sleep with the teddy bear I got when I was six. He has a name. He has opinions.', hearts: 14, mins: 38 },
    { alias: 'Mystery Moth #41', emoji: '🦋', hue: 265, tag: 'WOULD YOU RATHER', prompt: 'Would you rather read minds for a day, or be invisible for a day?', answer: 'Invisible. I do not want to know what my group chat says about me.', hearts: 9, mins: 126 },
    { alias: 'Feral Raccoon #08', emoji: '🦝', hue: 205, tag: 'DARE', prompt: 'Text your ex “I miss your playlist” and post the reply.', answer: 'He replied with a Spotify link. We are not okay.', hearts: 23, mins: 310 },
    { alias: 'Lunar Frog #63', emoji: '🐸', hue: 150, tag: 'CONFESS', prompt: 'Whose profile do you check way too often?', answer: 'My old boss. She said I would never make it. I am doing fine, Carol.', hearts: 31, mins: 540 },
    { alias: 'Cozy Axolotl #19', emoji: '🦎', hue: 32, tag: 'DARE', prompt: 'Post the last photo in your camera roll, no caption, no context.', answer: 'It is a blurry photo of a pigeon wearing a tiny cone. I have no memory of taking it.', hearts: 17, mins: 1500 },
    { alias: 'Spicy Hamster #55', emoji: '🐹', hue: 18, tag: 'WOULD YOU RATHER', prompt: 'Would you rather be rich but always 10 minutes late, or poor but always early?', answer: 'Rich and late. My excuses are already prepared.', hearts: 6, mins: 1700 }
  ];
  function seedWall() {
    const now = Date.now();
    return SEED.map((s, i) => ({ ...s, id: 'seed-' + (i + 1), ts: now - s.mins * 60000 }));
  }

  // ---------- aliases ----------
  const ADJ = ['Velvet', 'Cosmic', 'Cozy', 'Midnight', 'Feral', 'Golden', 'Quiet', 'Spicy', 'Sleepy', 'Shiny', 'Mystery', 'Chaotic', 'Peachy', 'Lunar', 'Electric'];
  const ANIMALS = [['Otter', '🦦'], ['Moth', '🦋'], ['Fox', '🦊'], ['Panda', '🐼'], ['Raccoon', '🦝'], ['Frog', '🐸'], ['Owl', '🦉'], ['Duck', '🦆'], ['Cat', '🐈'], ['Ghost', '👻'], ['Axolotl', '🦎'], ['Bumblebee', '🐝'], ['Turtle', '🐢'], ['Penguin', '🐧'], ['Octopus', '🐙']];
  function randomAlias() {
    const a = pick(ANIMALS);
    return { alias: pick(ADJ) + ' ' + a[0] + ' #' + (10 + ((Math.random() * 90) | 0)), emoji: a[1], hue: (Math.random() * 360) | 0 };
  }
  function shortFromText(text) {
    const words = text.replace(/\s+/g, ' ').trim().split(' ');
    let s = words.slice(0, 2).join(' ');
    if (s.length > 12) s = s.slice(0, 11) + '…';
    return s;
  }

  // ---------- state ----------
  const KEY = 'wheel-of-feels-v1';
  const state = { mode: 'decide', decide: null, spill: null, removeWinner: false, sound: true, wall: [], liked: [] };

  function validItem(it) { return it && typeof it.text === 'string' && it.text.trim().length > 0; }
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (saved && typeof saved === 'object') {
      if (saved.mode === 'spill' || saved.mode === 'decide') state.mode = saved.mode;
      if (Array.isArray(saved.decide) && saved.decide.length) {
        state.decide = saved.decide.filter(validItem).slice(0, 14).map(it => ({ text: String(it.text).slice(0, 60), short: String(it.text).slice(0, 60) }));
      }
      if (Array.isArray(saved.spill) && saved.spill.length) {
        state.spill = saved.spill.filter(validItem).slice(0, 14).map(it => ({
          text: String(it.text).slice(0, 160),
          short: typeof it.short === 'string' && it.short ? String(it.short).slice(0, 24) : shortFromText(String(it.text)),
          tag: TAGS[it.tag] ? it.tag : 'CONFESS'
        }));
      }
      state.removeWinner = !!saved.removeWinner;
      state.sound = saved.sound !== false;
      if (Array.isArray(saved.wall) && saved.wall.length) {
        state.wall = saved.wall.filter(n => n && typeof n.answer === 'string' && typeof n.prompt === 'string' && typeof n.alias === 'string').map(n => ({
          id: String(n.id || ('c' + Math.random().toString(36).slice(2))), alias: String(n.alias), emoji: typeof n.emoji === 'string' ? n.emoji : '👻',
          hue: Number.isFinite(n.hue) ? n.hue : 280, prompt: String(n.prompt), tag: TAGS[n.tag] ? n.tag : 'CONFESS',
          answer: String(n.answer), ts: Number.isFinite(n.ts) ? n.ts : Date.now(), hearts: Math.max(0, Number(n.hearts) | 0)
        }));
      }
      if (Array.isArray(saved.liked)) state.liked = saved.liked.filter(x => typeof x === 'string');
    }
    if (!state.decide) state.decide = buildDecidePack('food');
    if (!state.spill) state.spill = buildSpillPack('mix');
    if (!state.wall.length) state.wall = seedWall();
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        mode: state.mode, decide: state.decide, spill: state.spill, removeWinner: state.removeWinner,
        sound: state.sound, wall: state.wall, liked: state.liked
      }));
    } catch (e) {}
  }

  // ---------- DOM ----------
  const canvas = $('#wheel'), ctx = canvas.getContext('2d');
  const wheelWrap = $('#wheelWrap'), hub = $('#hub'), pointer = $('#pointer');
  const spinBtn = $('#spinBtn'), banner = $('#banner'), bannerLabel = $('#bannerLabel'), bannerText = $('#bannerText');
  const modeSwitch = $('#modeSwitch'), modeTagline = $('#modeTagline');
  const panelTitle = $('#panelTitle'), panelHint = $('#panelHint'), addForm = $('#addForm'), addInput = $('#addInput');
  const itemList = $('#itemList'), listCount = $('#listCount'), shuffleBtn = $('#shuffleBtn'), presetsEl = $('#presets');
  const soundToggle = $('#soundToggle'), removeToggle = $('#removeToggle');
  const wallGrid = $('#wallGrid'), wallCount = $('#wallCount');
  const spillModal = $('#spillModal'), shareModal = $('#shareModal');
  const spillTag = $('#spillTag'), spillPrompt = $('#spillPrompt'), spillAvatar = $('#spillAvatar'), spillAlias = $('#spillAlias');
  const spillAnswer = $('#spillAnswer'), spillCounter = $('#spillCounter'), rerollAlias = $('#rerollAlias'), postBtn = $('#postBtn');
  const shareCanvas = $('#shareCanvas'), shareTitle = $('#shareTitle'), downloadShare = $('#downloadShare'), copyShare = $('#copyShare'), nativeShareBtn = $('#nativeShare');
  const toastEl = $('#toast'), fx = $('#fx'), fxCtx = fx.getContext('2d');

  // ---------- wheel ----------
  let size = 400, dpr = 1, rotation = 0, spinning = false, highlight = -1, lastTickIdx = -1, lastTickAt = 0, lastWin = null;
  let currentSpill = null, currentShare = null, spillAliasData = null;

  function currentItems() { return state.mode === 'decide' ? state.decide : state.spill; }

  function measure() {
    const w = wheelWrap.clientWidth || 400;
    size = Math.max(240, Math.min(w, 520));
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    draw();
  }

  function fitText(text, maxW, font) {
    ctx.font = font;
    if (ctx.measureText(text).width <= maxW) return text;
    let s = text;
    while (s.length > 2 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s.trimEnd() + '…';
  }

  let dotPattern = null;
  function getDotPattern() {
    if (dotPattern) return dotPattern;
    const p = document.createElement('canvas');
    p.width = p.height = 10;
    const pg = p.getContext('2d');
    pg.fillStyle = 'rgba(35,26,20,.6)';
    pg.beginPath(); pg.arc(2, 2, 1.05, 0, TAU); pg.fill();
    dotPattern = ctx.createPattern(p, 'repeat');
    return dotPattern;
  }

  function draw() {
    const items = currentItems();
    const n = items.length;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2, cy = size / 2, R = size / 2 - 30;

    // printed offset shadow
    ctx.fillStyle = 'rgba(35,26,20,.34)';
    ctx.beginPath(); ctx.arc(cx + 7, cy + 8, R + 17, 0, TAU); ctx.fill();
    // cream rim
    ctx.fillStyle = '#FBF3E2';
    ctx.beginPath(); ctx.arc(cx, cy, R + 17, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    // pegs on the rim (they turn with the wheel)
    const pegR = Math.max(2.6, size * 0.0072);
    const pegs = Math.max(16, Math.min(28, n * 3));
    for (let i = 0; i < pegs; i++) {
      const a = rotation + i * TAU / pegs;
      const px = cx + Math.cos(a) * (R + 8.5), py = cy + Math.sin(a) * (R + 8.5);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(px, py, pegR, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,246,230,.65)';
      ctx.beginPath(); ctx.arc(px - pegR * 0.3, py - pegR * 0.3, pegR * 0.32, 0, TAU); ctx.fill();
    }

    if (n === 0) {
      ctx.save();
      ctx.setLineDash([10, 10]);
      ctx.strokeStyle = 'rgba(35,26,20,.45)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(35,26,20,.6)';
      ctx.font = '600 ' + Math.max(22, size * 0.058) + 'px ' + F_HAND;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('add options →', cx, cy);
      return;
    }

    const seg = TAU / n;
    for (let i = 0; i < n; i++) {
      const a0 = rotation + i * seg, a1 = a0 + seg, col = WHEEL_COLORS[i % WHEEL_COLORS.length];
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      if (i === highlight) { ctx.fillStyle = 'rgba(255,247,230,.45)'; ctx.fill(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    }
    const pat = getDotPattern();
    if (pat) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = pat; ctx.fill();
      ctx.restore();
    }
    if (highlight >= 0 && highlight < n) {
      const a0 = rotation + highlight * seg, a1 = a0 + seg;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath();
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,246,230,.9)'; ctx.lineWidth = 2; ctx.stroke();
    }

    const base = size * 0.033 * (n > 10 ? 0.8 : n > 8 ? 0.88 : 1);
    const fs = Math.max(9.5, Math.min(17, base));
    const font = '700 ' + fs + 'px ' + FONT;
    const hubEdge = size * 0.145 + 14;
    const startX = R - 18;
    const maxW = Math.max(36, startX - hubEdge);
    for (let i = 0; i < n; i++) {
      const mid = rotation + (i + 0.5) * seg;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid);
      ctx.font = font; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillStyle = segInk(WHEEL_COLORS[i % WHEEL_COLORS.length]);
      ctx.fillText(fitText(String(items[i].short || items[i].text).toUpperCase(), maxW, font), startX, 0);
      ctx.restore();
    }

    // hub mount (sits under the round spin button)
    ctx.fillStyle = '#FBF3E2';
    ctx.beginPath(); ctx.arc(cx, cy, size * 0.145, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  }

  // ---------- sound ----------
  let ac = null;
  function ensureAudio() {
    if (!state.sound) return;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ac = new AC(); } catch (e) { return; }
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }
  function tone(freq, dur, type, vol, delay) {
    if (!state.sound || !ac) return;
    const t = ac.currentTime + (delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'triangle';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.08));
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + (dur || 0.08) + 0.03);
  }
  function tick(now) {
    if (now - lastTickAt < 48) return;
    lastTickAt = now;
    tone(560, 0.03, 'square', 0.02);
  }
  function winSound() {
    if (!state.sound) return;
    ensureAudio();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, i * 0.09));
    tone(1567.98, 0.5, 'sine', 0.05, 0.36);
  }

  // ---------- confetti ----------
  let fxParts = [], fxRaf = 0;
  function sizeFx() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    fx.width = Math.floor(innerWidth * d);
    fx.height = Math.floor(innerHeight * d);
    fxCtx.setTransform(d, 0, 0, d, 0, 0);
  }
  function confetti(x, y) {
    sizeFx();
    const ox = x == null ? innerWidth / 2 : x;
    const oy = y == null ? innerHeight * 0.42 : y;
    for (let i = 0; i < 150; i++) {
      const a = Math.random() * TAU, sp = 4 + Math.random() * 11;
      fxParts.push({
        x: ox + (Math.random() - .5) * 60, y: oy + (Math.random() - .5) * 30,
        vx: Math.cos(a) * sp * (0.7 + Math.random() * .6), vy: Math.sin(a) * sp - 6,
        g: 0.36, w: 6 + Math.random() * 7, h: 3 + Math.random() * 5,
        rot: Math.random() * TAU, vr: (Math.random() - .5) * .65,
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        life: 0, ttl: 110 + Math.random() * 60, shape: 'rect'
      });
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(fxTick);
  }
  function fxTick() {
    fxCtx.clearRect(0, 0, innerWidth, innerHeight);
    fxParts = fxParts.filter(p => p.life < p.ttl && p.y < innerHeight + 60);
    for (const p of fxParts) {
      p.life++; p.vy += p.g; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      fxCtx.save();
      fxCtx.translate(p.x, p.y); fxCtx.rotate(p.rot);
      fxCtx.globalAlpha = Math.max(0, Math.min(1, (p.ttl - p.life) / 30));
      fxCtx.fillStyle = p.color;
      if (p.shape === 'circle') { fxCtx.beginPath(); fxCtx.arc(0, 0, p.w / 2, 0, TAU); fxCtx.fill(); }
      else { fxCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      fxCtx.restore();
    }
    if (fxParts.length) fxRaf = requestAnimationFrame(fxTick);
    else { fxRaf = 0; fxCtx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  // ---------- toast & banner ----------
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }
  function resetBanner() {
    banner.classList.remove('show');
    banner.classList.add('placeholder');
    banner.removeAttribute('data-mode');
    bannerLabel.textContent = 'Ready when you are';
    bannerText.textContent = 'Spin to see your fate';
  }
  function showBanner(label, text) {
    banner.classList.remove('placeholder');
    banner.classList.add('show');
    banner.dataset.mode = state.mode;
    bannerLabel.textContent = label;
    bannerText.textContent = text;
  }

  // ---------- spin ----------
  function indexAt(rot, n) {
    const seg = TAU / n;
    const a = (((-Math.PI / 2 - rot) % TAU) + TAU) % TAU;
    return Math.floor(a / seg) % n;
  }
  function spin() {
    if (spinning) return;
    const items = currentItems();
    if (items.length < 2) { toast('Add at least 2 options first ✍️'); addInput.focus(); return; }
    ensureAudio();
    spinning = true;
    highlight = -1; lastTickIdx = -1; lastWin = null;
    spinBtn.disabled = true;
    spinBtn.textContent = 'Spinning…';
    banner.classList.remove('show');
    banner.classList.add('placeholder');
    bannerLabel.textContent = 'Drumroll…';
    bannerText.textContent = 'Click-clack-click…';
    const n = items.length;
    const start = rotation;
    const extra = (5 + Math.random() * 3) * TAU + Math.random() * TAU;
    const target = start + extra;
    const dur = 4200 + Math.random() * 1300;
    const t0 = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 4);
      rotation = start + (target - start) * e;
      const idx = indexAt(rotation, n);
      if (idx !== lastTickIdx) {
        lastTickIdx = idx;
        tick(now);
        pointer.classList.remove('kick');
        void pointer.offsetWidth;
        pointer.classList.add('kick');
      }
      draw();
      if (t < 1) requestAnimationFrame(frame);
      else finish();
    }
    requestAnimationFrame(frame);
  }
  function finish() {
    const items = currentItems();
    const n = items.length;
    spinning = false;
    const idx = n ? indexAt(rotation, n) : -1;
    highlight = idx;
    draw();
    winSound();
    confetti();
    spinBtn.disabled = false;
    spinBtn.textContent = 'Spin again';
    const win = idx >= 0 ? items[idx] : null;
    if (!win) return;
    lastWin = win;
    if (state.mode === 'decide') {
      showBanner('The wheel says', win.text);
      toast('★ ' + win.text + ' it is!');
      if (state.removeWinner && items.length > 2) {
        items.splice(idx, 1);
        highlight = -1;
        save(); renderEditor(); draw();
      }
    } else {
      showBanner('The wheel says', win.short || win.text);
      openSpill(win);
    }
  }

  // ---------- modals & spill flow ----------
  function openModal(m) {
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(m) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.open')) document.body.style.overflow = '';
  }
  function setAlias(a) {
    spillAliasData = a;
    spillAlias.textContent = a.alias;
    spillAvatar.textContent = monogramOf(a.alias);
    const col = AV_COLORS[Math.abs(Number(a.hue) || 0) % AV_COLORS.length];
    spillAvatar.style.setProperty('--av', col);
    spillAvatar.style.setProperty('--avink', AV_DARK[col] ? CREAM : INK);
  }
  function updateCounter() {
    spillCounter.textContent = spillAnswer.value.length + ' / 280';
  }
  function openSpill(item) {
    currentSpill = item;
    spillTag.textContent = item.tag || 'CONFESS';
    spillTag.style.setProperty('--tag', tagColor(item.tag));
    spillPrompt.textContent = item.text;
    setAlias(randomAlias());
    spillAnswer.value = '';
    updateCounter();
    openModal(spillModal);
    setTimeout(() => { if (spillModal.classList.contains('open')) spillAnswer.focus(); }, 280);
  }
  function postSpill() {
    const answer = spillAnswer.value.trim();
    if (answer.length < 2) { toast('Write a little something first ✍️'); spillAnswer.focus(); return; }
    const entry = {
      id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      alias: spillAliasData.alias, emoji: spillAliasData.emoji, hue: spillAliasData.hue,
      prompt: (currentSpill && currentSpill.text) || 'Anonymous spill',
      tag: (currentSpill && currentSpill.tag) || 'CONFESS',
      answer: answer.slice(0, 280), ts: Date.now(), hearts: 0
    };
    state.wall.unshift(entry);
    save();
    closeModal(spillModal);
    renderWall(entry.id);
    winSound();
    toast('★ Pinned to the board, anonymously');
    setTimeout(() => {
      const node = wallGrid.querySelector('[data-id="' + entry.id + '"]');
      if (node) node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 320);
  }

  // ---------- editor ----------
  function sameItems(a, b) {
    return a.length === b.length && a.every((it, i) => it.text === b[i].text);
  }
  function applyPack(mode, key) {
    if (spinning) return;
    if (mode === 'decide') state.decide = buildDecidePack(key);
    else state.spill = buildSpillPack(key);
    highlight = -1; lastWin = null;
    resetBanner();
    save(); renderEditor(); draw();
    toast(mode === 'decide' ? 'Pack loaded. Spin away' : 'Spill wheel loaded. Give it a spin');
  }
  function addItem(raw) {
    if (spinning) { toast('Wait for the wheel to stop'); return; }
    const text = raw.trim().replace(/\s+/g, ' ');
    if (!text) {     toast('Type something first'); addInput.focus(); return; }
    const items = currentItems();
    if (items.length >= 14) { toast('14 options is plenty — the wheel needs room to breathe 😅'); return; }
    if (state.mode === 'decide') {
      const t = text.slice(0, 40);
      items.push({ text: t, short: t });
    } else {
      const full = text.slice(0, 120);
      items.push({ text: full, short: shortFromText(full), tag: 'CUSTOM' });
    }
    highlight = -1;
    save(); renderEditor(); draw();
    addInput.value = '';
    addInput.focus();
    toast(state.mode === 'decide' ? 'Added to the wheel' : 'Prompt added. Spin to land on it');
  }
  function removeItem(i) {
    if (spinning) { toast('Wait for the wheel to stop'); return; }
    const items = currentItems();
    items.splice(i, 1);
    highlight = -1;
    save(); renderEditor(); draw();
  }
  function shuffleItems() {
    if (spinning) { toast('Wait for the wheel to stop'); return; }
    const items = currentItems();
    for (let i = items.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [items[i], items[j]] = [items[j], items[i]];
    }
    highlight = -1;
    save(); renderEditor(); draw();
    toast('Shuffled');
  }
  function renderEditor() {
    const items = currentItems();
    const spill = state.mode === 'spill';
    panelTitle.textContent = spill ? 'Spill Wheel' : 'Decide Wheel';
    panelHint.textContent = spill ? 'Land on a prompt, then spill the tea under a fake name.' : 'Add your options. The wheel makes the call.';
    addInput.placeholder = spill ? 'Write your own prompt or dare…' : 'Add an option… e.g. Movie night';
    listCount.textContent = items.length + (items.length === 1 ? ' option' : ' options');
    itemList.innerHTML = '';
    if (!items.length) {
      itemList.appendChild(el('li', 'empty', spill ? 'No prompts yet. Pick a pack below or write your own.' : 'No options yet. Add one above or pick a pack below.'));
    }
    items.forEach((it, i) => {
      const li = el('li', 'item');
      const dot = el('span', 'dot');
      dot.style.background = PALETTE[i % PALETTE.length];
      li.appendChild(dot);
      li.appendChild(el('span', 'item-text', it.text));
      if (spill && it.tag) {
        const tg = el('span', 'tag', it.tag);
        tg.style.setProperty('--tag', tagColor(it.tag));
        tg.style.setProperty('--tagink', tagInk(it.tag));
        li.appendChild(tg);
      }
      const x = el('button', 'remove', '✕');
      x.type = 'button'; x.title = 'Remove';
      x.setAttribute('aria-label', 'Remove ' + it.text);
      x.addEventListener('click', () => removeItem(i));
      li.appendChild(x);
      itemList.appendChild(li);
    });
    presetsEl.innerHTML = '';
    if (spill) {
      SPILL_PACKS.forEach(p => {
        const b = el('button', 'chip' + (sameItems(items, buildSpillPack(p.key)) ? ' active' : ''), p.label);
        b.type = 'button';
        b.addEventListener('click', () => applyPack('spill', p.key));
        presetsEl.appendChild(b);
      });
    } else {
      DECIDE_PACKS.forEach(p => {
        const b = el('button', 'chip' + (sameItems(items, buildDecidePack(p.key)) ? ' active' : ''), p.label);
        b.type = 'button';
        b.addEventListener('click', () => applyPack('decide', p.key));
        presetsEl.appendChild(b);
      });
    }
  }
  function syncModeUI() {
    [...modeSwitch.querySelectorAll('button')].forEach(b => {
      const on = b.dataset.mode === state.mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    modeTagline.textContent = state.mode === 'spill'
      ? 'Land on a prompt. Sign it with a fake name. Pin it to the board.'
      : 'Can’t choose? Let the wheel take the fall.';
    spinBtn.textContent = 'Spin the wheel';
  }
  function setMode(mode) {
    if (spinning || state.mode === mode) return;
    state.mode = mode;
    highlight = -1; lastWin = null;
    resetBanner();
    syncModeUI(); renderEditor(); draw(); save();
  }

  // ---------- wall ----------
  function timeAgo(ts) {
    const m = Math.max(0, Math.floor((Date.now() - ts) / 60000));
    if (m < 1) return 'just now';
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    return Math.floor(h / 24) + 'd ago';
  }
  function renderWall(freshId) {
    const n = state.wall.length;
    wallCount.textContent = n + (n === 1 ? ' secret spilled' : ' secrets spilled');
    wallGrid.innerHTML = '';
    const frag = document.createDocumentFragment();
    state.wall.forEach(e => frag.appendChild(buildNote(e, e.id === freshId)));
    wallGrid.appendChild(frag);
  }
  function buildNote(e, fresh) {
    const liked = state.liked.includes(e.id);
    const hue = Math.abs(Number(e.hue) || 0);
    const paper = PAPER[hue % PAPER.length];
    const tape = TAPES[(hue >> 2) % TAPES.length];
    const rot = (((hue % 7) - 3) * 0.55).toFixed(2) + 'deg';
    const tapeRot = ((((hue >> 1) % 5) - 2) * 1.7).toFixed(1) + 'deg';
    const avCol = AV_COLORS[hue % AV_COLORS.length];

    const art = el('article', 'note' + (fresh ? ' fresh' : ''));
    art.dataset.id = e.id;
    art.style.setProperty('--note', paper);
    art.style.setProperty('--tape', tape);
    art.style.setProperty('--rot', rot);
    art.style.setProperty('--tape-rot', tapeRot);

    const top = el('div', 'note-top');
    const av = el('div', 'avatar', monogramOf(e.alias));
    av.style.setProperty('--av', avCol);
    av.style.setProperty('--avink', AV_DARK[avCol] ? CREAM : INK);
    const who = el('div', 'who');
    who.appendChild(el('div', 'alias', e.alias));
    who.appendChild(el('div', 'time', timeAgo(e.ts)));
    top.appendChild(av); top.appendChild(who);

    const prompt = el('p', 'note-prompt');
    const tag = el('span', 'tag', e.tag || 'CONFESS');
    tag.style.setProperty('--tag', tagColor(e.tag));
    tag.style.setProperty('--tagink', tagInk(e.tag));
    prompt.appendChild(tag);
    prompt.appendChild(document.createTextNode(e.prompt));

    const ans = el('p', 'note-answer', e.answer);

    const foot = el('div', 'note-foot');
    const like = el('button', 'like' + (liked ? ' liked' : ''));
    like.type = 'button';
    like.setAttribute('aria-label', liked ? 'Remove your heart' : 'Heart this secret');
    like.appendChild(document.createTextNode((liked ? '♥ ' : '♡ ') + (e.hearts || 0)));
    like.addEventListener('click', () => toggleLike(e.id));
    const share = el('button', 'share', 'Cut out ✂');
    share.type = 'button';
    share.addEventListener('click', () => openShare(e));
    foot.appendChild(like); foot.appendChild(share);

    art.appendChild(top); art.appendChild(prompt); art.appendChild(ans); art.appendChild(foot);
    return art;
  }
  function toggleLike(id) {
    const entry = state.wall.find(e => e.id === id);
    if (!entry) return;
    const at = state.liked.indexOf(id);
    if (at >= 0) { state.liked.splice(at, 1); entry.hearts = Math.max(0, (entry.hearts || 0) - 1); }
    else { state.liked.push(id); entry.hearts = (entry.hearts || 0) + 1; }
    save(); renderWall();
  }

  // ---------- share card ----------
  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function wrapLines(g, text, maxW, maxLines) {
    const words = String(text).split(/\s+/).filter(Boolean);
    let lines = [], cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (g.measureText(t).width <= maxW || !cur) cur = t;
      else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      let last = lines[maxLines - 1];
      while (last.length > 1 && g.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      lines[maxLines - 1] = last.trimEnd() + '…';
    }
    return lines;
  }
  function drawShare(e) {
    const c = shareCanvas, g = c.getContext('2d'), W = c.width, H = c.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    // cream paper + halftone dots
    g.fillStyle = '#F4E8D2'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(35,26,20,.10)';
    for (let y = 12; y < H; y += 14) {
      for (let x = ((y / 14) % 2 ? 12 : 5); x < W; x += 14) {
        g.beginPath(); g.arc(x, y, 1.15, 0, TAU); g.fill();
      }
    }
    // masthead
    g.fillStyle = INK; g.fillRect(0, 0, W, 92);
    g.fillStyle = CREAM; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.font = '400 44px ' + F_DISP; g.fillText('Wheel of Feels', 52, 66);
    g.textAlign = 'right'; g.fillStyle = 'rgba(255,246,230,.85)'; g.font = '700 23px ' + CFONT;
    g.fillText('CONFESSION CARD', W - 52, 62);
    // ticker strip
    g.fillStyle = '#E8502E'; g.fillRect(0, 92, W, 40);
    g.fillStyle = INK; g.textAlign = 'center'; g.font = '700 20px ' + CFONT;
    g.fillText('★ SPIN IT ★ SPILL IT ★ SHARE IT ★ SPIN IT ★ SPILL IT ★ SHARE IT ★ SPIN IT ★ SPILL IT ★ SHARE IT', W / 2, 120);

    // corner discs
    g.save();
    g.fillStyle = '#F3B42E'; g.beginPath(); g.arc(96, 198, 86, 0, TAU); g.fill();
    g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#3D6FD6'; g.beginPath(); g.arc(W - 84, 182, 76, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = CREAM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '60px ' + F_DISP;
    g.fillText('★', W - 84, 190);
    g.restore();

    // tag sticker
    const tag = e.tag || 'CONFESS';
    g.save();
    g.translate(72, 172); g.rotate(-0.06);
    g.font = '700 26px ' + CFONT;
    const tw = g.measureText(tag).width + 46;
    g.fillStyle = INK; rr(g, 6, 7, tw, 58, 10); g.fill();
    g.fillStyle = tagColor(tag); rr(g, 0, 0, tw, 58, 10); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = tagInk(tag); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(tag, tw / 2, 30);
    g.restore();

    // prompt
    const promptX = 76, maxW = W - promptX * 2;
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(35,26,20,.86)';
    g.font = '700 37px ' + F_SERIF;
    const plines = wrapLines(g, e.prompt, maxW, 4);
    let y = 326;
    plines.forEach(l => { g.fillText(l, promptX, y); y += 48; });

    // answer with tomato quote bar
    const barX = promptX - 12, textX = promptX + 36;
    const barTop = y + 26;
    const avail = 1070 - barTop;
    const quote = '“' + e.answer + '”';
    let fs = 86, lines, lh;
    while (true) {
      g.font = '900 ' + fs + 'px ' + F_SERIF;
      lines = wrapLines(g, quote, W - textX - 74, 60);
      lh = Math.round(fs * 1.17);
      if (lines.length * lh <= avail || fs <= 42) break;
      fs -= 4;
    }
    const blockH = lines.length * lh;
    g.fillStyle = INK; g.textBaseline = 'top';
    let ty = barTop;
    lines.forEach(l => { g.fillText(l, textX, ty + (lh - fs * 0.96) / 2); ty += lh; });
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#E8502E'; rr(g, barX, barTop + 6, 15, Math.max(24, blockH - 12), 4); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.stroke();

    // dashed rule
    g.save();
    g.strokeStyle = 'rgba(35,26,20,.55)'; g.lineWidth = 4; g.setLineDash([4, 14]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(76, 1118); g.lineTo(W - 76, 1118); g.stroke();
    g.restore();

    // alias + monogram
    const hue = Math.abs(Number(e.hue) || 0);
    const avCol = AV_COLORS[hue % AV_COLORS.length];
    const by = 1200;
    g.save();
    g.translate(136, by); g.rotate(-0.07);
    g.fillStyle = avCol; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = AV_DARK[avCol] ? CREAM : INK; g.font = '700 38px ' + CFONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(monogramOf(e.alias), 0, 3);
    g.restore();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = INK;
    g.font = '700 35px ' + CFONT;
    g.fillText(String(e.alias).toUpperCase(), 198, by - 4, 600);
    g.fillStyle = 'rgba(35,26,20,.62)'; g.font = '400 22px ' + CFONT;
    g.fillText('POSTED ANONYMOUSLY ★ WHEEL OF FEELS', 198, by + 34, 620);

    // rubber stamp
    g.save();
    g.translate(W - 152, by - 6); g.rotate(-0.2);
    g.strokeStyle = '#E8502E';
    g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 82, 0, TAU); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 68, 0, TAU); g.stroke();
    g.fillStyle = '#E8502E'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 23px ' + CFONT; g.fillText('ANONYMOUS', 0, 0);
    g.font = '700 14px ' + CFONT; g.fillText('★ NO NAMES ★', 0, 25);
    g.restore();

    // bottom bar
    g.fillStyle = INK; g.fillRect(0, H - 74, W, 74);
    g.fillStyle = CREAM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 24px ' + CFONT;
    g.fillText('SPIN YOUR OWN ★ WHEEL OF FEELS', W / 2, H - 35);
  }
  function shareText(e) {
    return '“' + e.answer + '”\n— ' + e.alias + ', anonymously\n★ Wheel of Feels';
  }
  function openShare(entry) {
    currentShare = entry;
    shareTitle.textContent = 'A confession from ' + entry.alias;
    drawShare(entry);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (currentShare === entry) drawShare(entry); });
    }
    nativeShareBtn.hidden = true;
    nativeShareBtn.onclick = null;
    if (navigator.canShare && shareCanvas.toBlob) {
      shareCanvas.toBlob(blob => {
        if (!blob) return;
        try {
          const file = new File([blob], 'wheel-of-feels.png', { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            nativeShareBtn.hidden = false;
            nativeShareBtn.onclick = () => navigator.share({ files: [file], text: shareText(entry), title: 'Wheel of Feels' }).catch(() => {});
          }
        } catch (err) {}
      }, 'image/png');
    }
    openModal(shareModal);
  }
  async function copyShareText() {
    if (!currentShare) return;
    const text = shareText(currentShare);
    try { await navigator.clipboard.writeText(text); toast('Copied ★ paste it anywhere'); return; } catch (err) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      toast(ok ? 'Copied! Paste it anywhere 💌' : 'Copy did not work here.');
    } catch (err) { toast('Copy did not work here.'); }
  }
  function saveShareImage() {
    if (!currentShare) return;
    shareCanvas.toBlob(blob => {
      if (!blob) { toast('Could not make the image here.'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'wheel-of-feels-' + String(currentShare.alias).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      toast('Card saved ★ go flex it');
    }, 'image/png');
  }

  // ---------- events ----------
  modeSwitch.addEventListener('click', e => {
    const b = e.target.closest('button[data-mode]');
    if (b) setMode(b.dataset.mode);
  });
  addForm.addEventListener('submit', e => { e.preventDefault(); addItem(addInput.value); });
  shuffleBtn.addEventListener('click', shuffleItems);
  spinBtn.addEventListener('click', spin);
  hub.addEventListener('click', e => { e.stopPropagation(); spin(); });
  wheelWrap.addEventListener('click', spin);
  banner.addEventListener('click', () => {
    if (state.mode === 'spill' && lastWin && banner.classList.contains('show')) openSpill(lastWin);
  });
  soundToggle.addEventListener('change', () => {
    state.sound = soundToggle.checked;
    if (state.sound) { ensureAudio(); tone(880, 0.07, 'triangle', 0.05); }
    save();
  });
  removeToggle.addEventListener('change', () => {
    state.removeWinner = removeToggle.checked;
    save();
    toast(state.removeWinner ? 'Winners leave the wheel after spinning' : 'Winners stay on the wheel');
  });
  rerollAlias.addEventListener('click', () => { setAlias(randomAlias()); tone(740, 0.06, 'triangle', 0.05); });
  spillAnswer.addEventListener('input', updateCounter);
  spillAnswer.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); postSpill(); }
  });
  postBtn.addEventListener('click', postSpill);
  downloadShare.addEventListener('click', saveShareImage);
  copyShare.addEventListener('click', copyShareText);
  document.querySelectorAll('.modal').forEach(m => {
    m.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(m); });
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal.open').forEach(closeModal);
      return;
    }
    if (e.code === 'Space' || e.key === ' ') {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON' || t.isContentEditable)) return;
      if (document.querySelector('.modal.open')) return;
      e.preventDefault();
      spin();
    }
  });
  window.addEventListener('resize', () => { measure(); if (!fxParts.length) sizeFx(); });
  if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(wheelWrap);

  // ---------- init ----------
  load();
  soundToggle.checked = state.sound;
  removeToggle.checked = state.removeWinner;
  syncModeUI();
  renderEditor();
  renderWall();
  measure();
  sizeFx();
})();
