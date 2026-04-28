/* =============================================
   YAADEIN V5 — THE NOSTALGIA ENGINE
   app.js — Full state, effects, audio, API
   ============================================= */
'use strict';

// ═══════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════
const STATE = {
  theme: 'retro',
  crtActive: false,
  pixelActive: false,
  audioActive: false,
  textHidden: false,
  smoothActive: false,
  isLoading: false,
  currentData: null,
};

// ═══════════════════════════════════════════
// DOM
// ═══════════════════════════════════════════
const $ = id => document.getElementById(id);

const DOM = {
  html:            document.documentElement,
  body:            document.body,
  yearInput:       $('year-input'),
  travelBtn:       $('travel-btn'),
  randomBtn:       $('random-btn'),
  backBtn:         $('back-btn'),
  travelAgain:     $('travel-again-btn'),
  hintChips:       document.querySelectorAll('.hint-chip'),
  landingPortal:   $('landing-portal'),
  loadingState:    $('loading-state'),
  resultsPortal:   $('results-portal'),
  loadingText:     $('loading-text'),
  yearDisplay:     $('year-display'),
  vibeQuote:       $('vibe-quote'),
  listMovies:      $('list-movies'),
  listGames:       $('list-games'),
  listMemory:      $('list-memory'),
  listForgotten:   $('list-forgotten'),
  themeBtns:       document.querySelectorAll('.theme-btn'),
  crtOverlay:      $('crt-overlay'),
  scanlines:       $('scanlines'),
  pixelOverlay:    $('pixel-overlay'),
  pixelCanvas:     $('pixel-canvas'),
  toggleCrt:       $('toggle-crt'),
  togglePixel:     $('toggle-pixel'),
  toggleAudio:     $('toggle-audio'),
  toggleText:      $('toggle-text'),
  toggleSmooth:    $('toggle-smooth'),
  rainCanvas:      $('rain-canvas'),
  starfieldCanvas: $('starfield-canvas'),
  asciiCanvas:     $('ascii-canvas'),
  crtLinesCanvas:  $('crt-lines-canvas'),
  cloudContainer:  $('cloud-container'),
  mountainBg:      $('mountain-bg'),
  vhsGlitchLine:   $('vhs-glitch-line'),
  win98Taskbar:    $('win98-taskbar'),
  win98Clock:      $('win98-clock'),
  gemsGrid:        $('gems-grid'),
  gemsSearchYear:  $('gems-search-year'),
  gemsGoogleLink:  $('gems-google-link'),
  gemsYtLink:      $('gems-yt-link'),
  gemsWikiLink:    $('gems-wiki-link'),
  gemsArchiveLink: $('gems-archive-link'),
  sliderMain:      $('item-count-slider'),
  sliderDisplay:   $('slider-value-display'),
};

// ═══════════════════════════════════════════
// THEME CONFIG
// ═══════════════════════════════════════════
const THEME_CONFIG = {
  retro:     { effects: ['crt-auto'],              cardTilts: ['-1deg','0.5deg','-0.5deg','1deg'] },
  vintage:   { effects: ['grain'],                 cardTilts: ['-2deg','1deg','-1deg','1.5deg'] },
  horror:    { effects: ['vhs','grain','scanlines-auto','glitch'], cardTilts: ['0deg','0deg','0deg','0deg'] },
  cloud:     { effects: ['clouds'],                cardTilts: ['-1deg','0.5deg','-0.5deg','0.8deg'] },
  latenight: { effects: ['rain'],                  cardTilts: ['-1deg','0deg','0.5deg','-0.5deg'] },
  longdrive: { effects: ['mountains'],             cardTilts: ['0deg','0deg','0deg','0deg'] },
  win98:     { effects: ['starfield'],             cardTilts: ['0deg','0deg','0deg','0deg'] },
  polaroid:  { effects: ['grain'],                 cardTilts: ['-2.5deg','1.5deg','-1deg','2deg'] },
  arcade:    { effects: ['crt-auto'],              cardTilts: ['0deg','0deg','0deg','0deg'] },
  earlynet:  { effects: ['ascii'],                 cardTilts: ['0deg','0deg','0deg','0deg'] },
};

// ═══════════════════════════════════════════
// WEB AUDIO
// ═══════════════════════════════════════════
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playClick() {
  if (!STATE.audioActive) return; // Master Mute Check
  try {
    const ctx = getAudioCtx();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 8) * 0.55;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 3200;
    src.connect(filter);
    filter.connect(ctx.destination);
    src.start();
  } catch(e) {}
}

function playThemeSwitch() {
  if (!STATE.audioActive) return; // Master Mute Check
  try {
    const ctx = getAudioCtx();
    [880, 660, 440].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.055);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, ctx.currentTime + i * 0.055 + 0.1);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.055 + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.055);
      osc.stop(ctx.currentTime + i * 0.055 + 0.2);
    });
  } catch(e) {}
}

const THEME_AUDIO_FILES = {
  retro:     '/static/audio/retro.mp4',
  vintage:   '/static/audio/vintage.mp4',
  horror:    '/static/audio/horror.mp4',
  cloud:     '/static/audio/cloud.mp4',
  latenight: '/static/audio/latenight.mp4',
  longdrive: '/static/audio/longdrive.mp4',
  win98:     '/static/audio/win98.mp4',
  polaroid:  '/static/audio/polaroid.mp4',
  arcade:    '/static/audio/arcade.mp4',
  earlynet:  '/static/audio/earlynet.mp4',
};

let ambientAudioEl = null;   
let ambientNodes = [];       
let ambientFileActive = false;

async function startAmbient() {
  stopAmbient();
  const theme = STATE.theme;
  const filePath = THEME_AUDIO_FILES[theme];

  try {
    const head = await fetch(filePath, { method: 'HEAD' });
    if (head.ok) {
      ambientAudioEl = new Audio(filePath);
      ambientAudioEl.loop = true;
      ambientAudioEl.volume = 0.35;
      ambientAudioEl.play().catch(() => startSynthAmbient(theme));
      ambientFileActive = true;
      return;
    }
  } catch(_) {}

  startSynthAmbient(theme);
}

function stopAmbient() {
  if (ambientAudioEl) {
    ambientAudioEl.pause();
    ambientAudioEl.src = '';
    ambientAudioEl = null;
    ambientFileActive = false;
  }
  ambientNodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch(e) {} });
  ambientNodes = [];
}

function startSynthAmbient(theme) {
  try {
    const ctx = getAudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.032;
    master.connect(ctx.destination);
    ambientNodes.push(master);

    const profiles = {
      retro: () => {
        [261, 329, 392, 523].forEach((f, i) => {
          const o = ctx.createOscillator(); o.type = 'square';
          o.frequency.value = f;
          const g = ctx.createGain(); g.gain.value = 0.06;
          const lfo = ctx.createOscillator(); lfo.frequency.value = 4;
          const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.04;
          lfo.connect(lfoGain); lfoGain.connect(g.gain);
          lfo.start(); o.connect(g); g.connect(master); o.start();
          ambientNodes.push(o, g, lfo, lfoGain);
        });
      },
      vintage: () => {
        addHum(ctx, master, 55, 0.9);
        addCrackle(ctx, master, 0.025);
        addPad(ctx, master, [165, 196, 247], 'triangle', 0.08);
      },
      horror: () => {
        addHum(ctx, master, 40, 1.2);
        addHum(ctx, master, 44, 0.6);   
        addCrackle(ctx, master, 0.04);
      },
      cloud: () => {
        addPad(ctx, master, [523, 659, 784, 1046], 'sine', 0.12);
        addHum(ctx, master, 110, 0.3);
      },
      latenight: () => {
        addHum(ctx, master, 55, 0.8);
        addCrackle(ctx, master, 0.015);
        addPad(ctx, master, [138, 174, 220], 'triangle', 0.10);
      },
      longdrive: () => {
        addHum(ctx, master, 80, 1.0);
        addNoise(ctx, master, 200, 800, 0.018); 
        addPad(ctx, master, [196, 247, 294], 'sine', 0.07);
      },
      win98: () => {
        addHum(ctx, master, 120, 0.6);
        addHum(ctx, master, 240, 0.3);
        addCrackle(ctx, master, 0.008);
      },
      polaroid: () => {
        addPad(ctx, master, [220, 277, 330, 415], 'triangle', 0.11);
        addCrackle(ctx, master, 0.020);
      },
      arcade: () => {
        [440, 554, 659, 880].forEach(f => {
          const o = ctx.createOscillator(); o.type = 'square';
          o.frequency.value = f;
          const g = ctx.createGain(); g.gain.value = 0.04;
          o.connect(g); g.connect(master); o.start();
          ambientNodes.push(o, g);
        });
      },
      earlynet: () => {
        addHum(ctx, master, 1200, 0.06);
        addHum(ctx, master, 2400, 0.03);
        addCrackle(ctx, master, 0.012);
      },
    };

    const fn = profiles[theme] || profiles.vintage;
    fn();
  } catch(e) {}
}

function addHum(ctx, dest, freq, vol) {
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol * 0.04;
  o.connect(g); g.connect(dest); o.start();
  ambientNodes.push(o, g);
}

function addCrackle(ctx, dest, vol) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.003 ? 0.7 : 0.015);
  }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filt = ctx.createBiquadFilter(); filt.type = 'bandpass';
  filt.frequency.value = 2200; filt.Q.value = 0.6;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(filt); filt.connect(g); g.connect(dest); src.start();
  ambientNodes.push(src, filt, g);
}

function addPad(ctx, dest, freqs, type, vol) {
  freqs.forEach(f => {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.value = f;
    const g = ctx.createGain(); g.gain.value = vol * 0.06;
    o.connect(g); g.connect(dest); o.start();
    ambientNodes.push(o, g);
  });
}

function addNoise(ctx, dest, loFreq, hiFreq, vol) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const lo = ctx.createBiquadFilter(); lo.type = 'highpass'; lo.frequency.value = loFreq;
  const hi = ctx.createBiquadFilter(); hi.type = 'lowpass';  hi.frequency.value = hiFreq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(lo); lo.connect(hi); hi.connect(g); g.connect(dest); src.start();
  ambientNodes.push(src, lo, hi, g);
}

// ═══════════════════════════════════════════
// THEME SWITCHER
// ═══════════════════════════════════════════
function applyTheme(theme, isInit = false) {
  STATE.theme = theme;
  DOM.html.setAttribute('data-theme', theme);

  DOM.themeBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.theme === theme));

  deactivateThemeEffects();

  const config = THEME_CONFIG[theme] || {};

  (config.effects || []).forEach(fx => {
    if (fx === 'rain')          startRain();
    if (fx === 'starfield')     startStarfield();
    if (fx === 'mountains')     showMountains();
    if (fx === 'clouds')        startClouds();
    if (fx === 'ascii')         startAscii();
    if (fx === 'glitch')        startHorrorGlitch();
    if (fx === 'crt-auto') {
      DOM.crtOverlay.classList.remove('hidden');
      DOM.scanlines.classList.remove('hidden');
      startCrtLines();
    }
    if (fx === 'scanlines-auto') DOM.scanlines.classList.remove('hidden');
    if (fx === 'vhs')            DOM.vhsGlitchLine.classList.remove('hidden');
  });

  if (theme === 'win98') { DOM.win98Taskbar.classList.remove('hidden'); updateWin98Clock(); }
  else                   { DOM.win98Taskbar.classList.add('hidden'); }

  if (theme !== 'horror') DOM.vhsGlitchLine.classList.add('hidden');

  applyCardTilts(config.cardTilts || []);

  if (!isInit) playThemeSwitch();

  if (STATE.audioActive) startAmbient();

  try { localStorage.setItem('yaadein-theme', theme); } catch(e) {}
}

function deactivateThemeEffects() {
  stopRain();
  stopStarfield();
  hideMountains();
  stopClouds();
  stopAscii();
  stopHorrorGlitch();
  stopCrtLines();
  if (!STATE.crtActive) {
    DOM.crtOverlay.classList.add('hidden');
    DOM.scanlines.classList.add('hidden');
  }
  DOM.vhsGlitchLine.classList.add('hidden');
}

function applyCardTilts(tilts) {
  document.querySelectorAll('.result-card').forEach((card, i) => {
    card.style.setProperty('--card-tilt', tilts[i] || '0deg');
  });
}

// ═══════════════════════════════════════════
// API TRAVEL
// ═══════════════════════════════════════════
const LOADING_MSGS = [
  'SCANNING THE ARCHIVES...',
  'TUNING TEMPORAL FREQUENCIES...',
  'EXCAVATING CULTURAL SEDIMENT...',
  'DECODING ANALOG MEMORIES...',
  'CALIBRATING THE CHRONOS ARRAY...',
];

async function initiateTravel(query) {
  if (STATE.isLoading) return;
  STATE.isLoading = true;
  playClick();
  showScreen('loading');

  let msgIdx = 0;
  const msgInterval = setInterval(() => {
    msgIdx = (msgIdx + 1) % LOADING_MSGS.length;
    DOM.loadingText.textContent = LOADING_MSGS[msgIdx];
  }, 1300);

  try {
    const res = await fetch('/api/travel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: query.trim() || 'random', item_count: getItemCount() }),
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.detail || 'Server error'); }
    const data = await res.json();
    STATE.currentData = data;
    renderResults(data);
  } catch(err) {
    console.error(err);
    showError(err.message);
  } finally {
    clearInterval(msgInterval);
    STATE.isLoading = false;
  }
}

// ═══════════════════════════════════════════
// RENDER
// ═══════════════════════════════════════════
function renderResults(data) {
  DOM.yearDisplay.textContent = data.year_resolved || '—';
  DOM.vibeQuote.textContent   = data.vibe_quote || '';

  renderList(DOM.listMovies,   data.movies);
  renderList(DOM.listGames,    data.games);
  renderList(DOM.listMemory,   data.memory_bank);
  renderList(DOM.listForgotten, data.forgotten_bank);

  renderGemsSection(data);

  showScreen('results');

  DOM.body.classList.add('results-active');
  document.documentElement.style.overflowY = 'auto';
  DOM.body.style.overflowY = 'scroll';
  DOM.body.style.height = 'auto';

  document.querySelectorAll('.result-card').forEach(card => {
    if (!card.querySelector('.card-glare')) {
      const g = document.createElement('div');
      g.className = 'card-glare';
      card.appendChild(g);
    }
  });

  applyCardTilts((THEME_CONFIG[STATE.theme] || {}).cardTilts || []);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderList(el, items) {
  if (!el || !Array.isArray(items)) return;
  el.innerHTML = '';
  items.forEach(item => {
    const li = document.createElement('li');
    const a  = document.createElement('a');
    a.href = item.url || '#';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = item.title || '';
    li.appendChild(a);
    el.appendChild(li);
  });
}

function renderGemsSection(data) {
  const yr = data.year_resolved || '';

  DOM.gemsGrid.innerHTML = '';
  const items = [
    ...(data.forgotten_bank || []),
    ...(data.memory_bank || []).slice(0, 2),
  ].slice(0, 4);

  items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'gem-item';
    const name = document.createElement('div');
    name.className = 'gem-name';
    name.textContent = item.title || '';
    const link = document.createElement('a');
    link.className = 'gem-search-link';
    link.href = `https://www.google.com/search?q=${encodeURIComponent(item.title + ' ' + yr)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = '↗ SEARCH THIS';
    div.appendChild(name);
    div.appendChild(link);
    DOM.gemsGrid.appendChild(div);
  });

  const label = yr ? `"${yr}"` : '—';
  DOM.gemsSearchYear.textContent = label;
  DOM.gemsGoogleLink.href  = `https://www.google.com/search?q=${encodeURIComponent(yr + ' nostalgia culture')}`;
  DOM.gemsYtLink.href      = `https://www.youtube.com/results?search_query=${encodeURIComponent(yr + ' nostalgia')}`;
  DOM.gemsWikiLink.href    = `https://en.wikipedia.org/wiki/${encodeURIComponent(yr)}`;
  DOM.gemsArchiveLink.href = `https://web.archive.org/web/${yr.replace(/\D/g, '').slice(0,4)}*/`;
}

function showError(msg) {
  showScreen('landing');
  resetScroll();
  alert(`⚠ Temporal anomaly:\n${msg}`);
}

function showScreen(screen) {
  DOM.landingPortal.classList.add('hidden');
  DOM.loadingState.classList.add('hidden');
  DOM.resultsPortal.classList.add('hidden');

  if (screen === 'landing') {
    DOM.landingPortal.classList.remove('hidden');
    resetScroll();
  } else if (screen === 'loading') {
    DOM.loadingState.classList.remove('hidden');
    resetScroll();
  } else if (screen === 'results') {
    DOM.resultsPortal.classList.remove('hidden');
  }
}

function resetScroll() {
  DOM.body.classList.remove('results-active');
  document.documentElement.style.overflowY = '';
  DOM.body.style.overflowY = 'hidden';
  DOM.body.style.height = '100%';
}

// ═══════════════════════════════════════════
// 3D TILT CARDS
// ═══════════════════════════════════════════
function init3DCards() {
  document.addEventListener('mousemove', e => {
    document.querySelectorAll('.result-card').forEach(card => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      if (Math.abs(dx) < 1.4 && Math.abs(dy) < 1.4) {
        card.style.transform = `perspective(800px) rotateX(${-dy * 6}deg) rotateY(${dx * 8}deg) translateZ(14px)`;
        const glare = card.querySelector('.card-glare');
        if (glare) {
          const gx = ((dx + 1) / 2) * 100;
          const gy = ((dy + 1) / 2) * 100;
          glare.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.16) 0%, transparent 55%)`;
          glare.style.opacity = '1';
        }
      } else {
        resetCard(card);
      }
    });
  });
}

function resetCard(card) {
  const tilts = (THEME_CONFIG[STATE.theme] || {}).cardTilts || [];
  const idx = Array.from(document.querySelectorAll('.result-card')).indexOf(card);
  card.style.transform = `rotate(${tilts[idx] || '0deg'})`;
  const glare = card.querySelector('.card-glare');
  if (glare) glare.style.opacity = '0';
}

// ═══════════════════════════════════════════
// FX TOGGLES
// ═══════════════════════════════════════════
function initFxToggles() {
  DOM.toggleCrt.addEventListener('click', () => {
    playClick();
    STATE.crtActive = !STATE.crtActive;
    DOM.toggleCrt.classList.toggle('active', STATE.crtActive);
    DOM.crtOverlay.classList.toggle('hidden', !STATE.crtActive);
    DOM.scanlines.classList.toggle('hidden', !STATE.crtActive);
    if (STATE.crtActive) startCrtLines(); else stopCrtLines();
  });

  DOM.togglePixel.addEventListener('click', () => {
    playClick();
    STATE.pixelActive = !STATE.pixelActive;
    DOM.togglePixel.classList.toggle('active', STATE.pixelActive);
    if (STATE.pixelActive) {
      startPixelCanvas();
    } else {
      stopPixelCanvas();
    }
  });

  DOM.toggleAudio.addEventListener('click', () => {
    STATE.audioActive = !STATE.audioActive;
    DOM.toggleAudio.classList.toggle('active', STATE.audioActive);
    
    if (STATE.audioActive) {
      playClick(); // Play sound to confirm it's ON
      startAmbient();
    } else {
      stopAmbient();
    }
  });

  DOM.toggleText.addEventListener('click', () => {
    playClick();
    STATE.textHidden = !STATE.textHidden;
    DOM.toggleText.classList.toggle('active', STATE.textHidden);
    DOM.body.classList.toggle('text-hidden', STATE.textHidden);
  });

  DOM.toggleSmooth.addEventListener('click', () => {
    playClick();
    STATE.smoothActive = !STATE.smoothActive;
    DOM.toggleSmooth.classList.toggle('active', STATE.smoothActive);
    DOM.body.classList.toggle('smooth-active', STATE.smoothActive);
  });
}

function initGlobalClickSound() {
  document.addEventListener('click', e => {
    const tag = e.target.closest('button, a, .hint-chip, .theme-btn, .fx-btn, .gems-link-btn, .gem-search-link');
    // Ensure we don't double click when toggling the master audio button
    if (tag && tag.id !== 'toggle-audio') playClick();
  }, { passive: true });
}

// ═══════════════════════════════════════════
// ITEM COUNT SLIDER
// ═══════════════════════════════════════════
function getItemCount() {
  return parseInt(DOM.sliderMain ? DOM.sliderMain.value : '4', 10);
}

function updateSliderUI(val) {
  const n = parseInt(val, 10);
  if (DOM.sliderDisplay) DOM.sliderDisplay.textContent = n;
  if (DOM.sliderMain && DOM.sliderMain.value !== String(n)) DOM.sliderMain.value = n;
  document.documentElement.style.setProperty('--item-count', n);
  const pct = ((n - 1) / 9 * 100).toFixed(1) + '%';
  if (DOM.sliderMain) DOM.sliderMain.style.setProperty('--slider-pct', pct);
}

function initSlider() {
  updateSliderUI(4);
  if (DOM.sliderMain) {
    DOM.sliderMain.addEventListener('input', e => {
      playClick();
      updateSliderUI(e.target.value);
    });
  }
}

// ═══════════════════════════════════════════
// CRT MOVING LINES
// ═══════════════════════════════════════════
let crtLinesFrame = null;
const crtLines = [];

function startCrtLines() {
  const canvas = DOM.crtLinesCanvas;
  canvas.classList.remove('hidden');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');

  if (crtLines.length === 0) {
    for (let i = 0; i < 6; i++) {
      crtLines.push({
        y:      Math.random() * canvas.height,
        speed:  Math.random() * 0.6 + 0.2,
        alpha:  Math.random() * 0.06 + 0.02,
        width:  Math.random() * 1.5 + 0.5,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    crtLines.forEach(line => {
      ctx.beginPath();
      ctx.moveTo(0, line.y);
      ctx.lineTo(canvas.width, line.y);
      ctx.strokeStyle = `rgba(255,255,255,${line.alpha})`;
      ctx.lineWidth = line.width;
      ctx.stroke();
      line.y += line.speed;
      if (line.y > canvas.height) line.y = -2;
    });
    crtLinesFrame = requestAnimationFrame(draw);
  }
  draw();
}

function stopCrtLines() {
  if (crtLinesFrame) cancelAnimationFrame(crtLinesFrame);
  crtLinesFrame = null;
  DOM.crtLinesCanvas.classList.add('hidden');
  crtLines.length = 0;
}

// ═══════════════════════════════════════════
// HORROR GLITCH (periodic full-screen glitch)
// ═══════════════════════════════════════════
let horrorGlitchInterval = null;

function startHorrorGlitch() {
  horrorGlitchInterval = setInterval(() => {
    if (STATE.theme !== 'horror') return;
    const roll = Math.random();
    
    const wrapper = document.querySelector('.main-wrapper');
    if (!wrapper) return;
    
    if (roll < 0.3) {
      wrapper.style.filter = 'url(#vhs-filter) url(#horror-desat) brightness(1.2)';
      setTimeout(() => { wrapper.style.filter = ''; }, 80 + Math.random() * 60);
    } else if (roll < 0.5) {
      wrapper.style.transform = `translate(${(Math.random()-0.5)*6}px, 0) skewX(${(Math.random()-0.5)*0.8}deg)`;
      setTimeout(() => { wrapper.style.transform = ''; }, 60);
    }
  }, 2800 + Math.random() * 2200);
}

function stopHorrorGlitch() {
  if (horrorGlitchInterval) clearInterval(horrorGlitchInterval);
  horrorGlitchInterval = null;
  const wrapper = document.querySelector('.main-wrapper');
  if (wrapper) {
    wrapper.style.filter = '';
    wrapper.style.transform = '';
  }
}

// ═══════════════════════════════════════════
// RAIN (Late Night) & Safe Thunder Flashes
// ═══════════════════════════════════════════
let rainFrame = null;
const rainDrops = [];

function startRain() {
  const canvas = DOM.rainCanvas;
  canvas.classList.remove('hidden');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  rainDrops.length = 0;
  for (let i = 0; i < 130; i++) {
    rainDrops.push({
      x:     Math.random() * canvas.width,
      y:     Math.random() * canvas.height,
      len:   Math.random() * 18 + 10,
      speed: Math.random() * 4 + 3,
      alpha: Math.random() * 0.35 + 0.08,
      w:     Math.random() * 0.5 + 0.3,
    });
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    rainDrops.forEach(d => {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(140,160,255,${d.alpha})`;
      ctx.lineWidth = d.w;
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - d.len * 0.12, d.y + d.len);
      ctx.stroke();
      d.y += d.speed; d.x -= d.speed * 0.12;
      if (d.y > canvas.height) { d.y = -d.len; d.x = Math.random() * canvas.width; }
    });
    rainFrame = requestAnimationFrame(draw);
  }
  draw();
  
  // Thunder Interval
  setInterval(() => {
    if (STATE.theme !== 'latenight') return;
    if (Math.random() < 0.45) {
      DOM.body.classList.add('flash-1');
      setTimeout(() => { DOM.body.classList.remove('flash-1'); }, 60);
      setTimeout(() => {
        DOM.body.classList.add('flash-2');
        setTimeout(() => { DOM.body.classList.remove('flash-2'); }, 80);
      }, 130);
      
      if (!STATE.audioActive) return; // Master Mute Check for Thunder Audio

      try {
        const ctx2 = getAudioCtx();
        const dur = 1.2;
        const buf = ctx2.createBuffer(1, ctx2.sampleRate * dur, ctx2.sampleRate);
        const d2 = buf.getChannelData(0);
        for (let i = 0; i < d2.length; i++) {
          const t = i / ctx2.sampleRate;
          const crack = t < 0.05 ? 0.8 : 0;
          const rumble = Math.pow(1 - t / dur, 2.2) * 0.35;
          d2[i] = (Math.random() * 2 - 1) * (crack + rumble);
        }
        const src2 = ctx2.createBufferSource();
        src2.buffer = buf;
        const filt = ctx2.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 350;
        const gainNode = ctx2.createGain(); gainNode.gain.value = 0.9;
        src2.connect(filt); filt.connect(gainNode); gainNode.connect(ctx2.destination);
        src2.start();
      } catch(e) {}
    }
  }, 2500);
}

function stopRain() {
  if (rainFrame) cancelAnimationFrame(rainFrame);
  rainFrame = null;
  DOM.rainCanvas.classList.add('hidden');
  try { DOM.rainCanvas.getContext('2d').clearRect(0, 0, DOM.rainCanvas.width, DOM.rainCanvas.height); } catch(e) {}
}

// ═══════════════════════════════════════════
// FLOATING CLOUDS
// ═══════════════════════════════════════════
let cloudFrame = null;
let cloudParticles = [];

function startClouds() {}
function stopClouds() {
  if (cloudFrame) cancelAnimationFrame(cloudFrame);
  cloudFrame = null;
  cloudParticles = [];
}

// ═══════════════════════════════════════════
// PIXEL CANVAS
// ═══════════════════════════════════════════
let pixelCanvasFrame = null;
const PIXEL_BLOCK = 4; 

function startPixelCanvas() {
  const cvs = DOM.pixelCanvas;
  cvs.classList.remove('hidden');

  const W = window.innerWidth;
  const H = window.innerHeight;
  const cols = Math.ceil(W / PIXEL_BLOCK);
  const rows = Math.ceil(H / PIXEL_BLOCK);

  cvs.width  = cols;
  cvs.height = rows;
  cvs.style.width  = W + 'px';
  cvs.style.height = H + 'px';
  cvs.style.imageRendering = 'pixelated';
  cvs.style.opacity = '1'; 

  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const style = getComputedStyle(document.documentElement);
  const acc = style.getPropertyValue('--accent').trim() || '#00e5ff';
  function hexRgb(h) {
    const r = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h.replace(/\s/g,''));
    return r ? [parseInt(r[1],16), parseInt(r[2],16), parseInt(r[3],16)] : [0,229,255];
  }
  const [ar, ag, ab] = hexRgb(acc);

  const bayer = [
    [ 0, 8, 2,10],
    [12, 4,14, 6],
    [ 3,11, 1, 9],
    [15, 7,13, 5],
  ];

  let tick = 0;

  function draw() {
    ctx.clearRect(0, 0, cols, rows);

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const threshold = bayer[y % 4][x % 4] / 16;
        const isBorder = (x % 1 === 0 && y % 1 === 0); 
        const borderAlpha = threshold < 0.15 ? 0.18 : 0.0;
        if (borderAlpha > 0) {
          ctx.fillStyle = `rgba(0,0,0,${borderAlpha})`;
          ctx.fillRect(x, y, 1, 1);
        }

        const wave = (Math.sin(x * 0.08 + tick * 0.006) + 1) * 0.5;
        const tintAlpha = threshold < wave * 0.4 ? 0.045 : 0;
        if (tintAlpha > 0) {
          ctx.fillStyle = `rgba(${ar},${ag},${ab},${tintAlpha})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    tick++;
    pixelCanvasFrame = requestAnimationFrame(draw);
  }
  draw();
}

function stopPixelCanvas() {
  if (pixelCanvasFrame) cancelAnimationFrame(pixelCanvasFrame);
  pixelCanvasFrame = null;
  const cvs = DOM.pixelCanvas;
  cvs.classList.add('hidden');
  cvs.style.imageRendering = '';
  cvs.style.opacity = '';
  try { cvs.getContext('2d').clearRect(0, 0, cvs.width, cvs.height); } catch(e) {}
}

// ═══════════════════════════════════════════
// MOUNTAINS (Long Drive)
// ═══════════════════════════════════════════
function showMountains() { DOM.mountainBg.classList.remove('hidden'); }
function hideMountains()  { DOM.mountainBg.classList.add('hidden'); }

// ═══════════════════════════════════════════
// STARFIELD (Win98)
// ═══════════════════════════════════════════
let starFrame = null;
let stars = [];

function startStarfield() {
  const canvas = DOM.starfieldCanvas;
  canvas.classList.remove('hidden');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2, cy = canvas.height / 2;
  stars = [];
  for (let i = 0; i < 220; i++) {
    stars.push({ x: (Math.random()-0.5)*canvas.width, y: (Math.random()-0.5)*canvas.height, z: Math.random()*canvas.width, pz: 0 });
  }
  function draw() {
    ctx.fillStyle = 'rgba(0,128,128,0.14)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    stars.forEach(s => {
      s.pz = s.z; s.z -= 3.5;
      if (s.z <= 0) { s.x = (Math.random()-0.5)*canvas.width; s.y = (Math.random()-0.5)*canvas.height; s.z = canvas.width; s.pz = s.z; }
      const sx = (s.x/s.z)*canvas.width+cx, sy = (s.y/s.z)*canvas.height+cy;
      const px = (s.x/s.pz)*canvas.width+cx, py = (s.y/s.pz)*canvas.height+cy;
      const size  = Math.max(0.1, (1-s.z/canvas.width)*2.5);
      const alpha = 1 - s.z/canvas.width;
      ctx.beginPath(); ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = size;
      ctx.moveTo(px,py); ctx.lineTo(sx,sy); ctx.stroke();
    });
    starFrame = requestAnimationFrame(draw);
  }
  draw();
}

function stopStarfield() {
  if (starFrame) cancelAnimationFrame(starFrame);
  starFrame = null; stars = [];
  DOM.starfieldCanvas.classList.add('hidden');
}

// ═══════════════════════════════════════════
// EARLY INTERNET ASCII MATRIX BG
// ═══════════════════════════════════════════
let asciiFrame = null;
const ASCII_CHARS = '01<>!@#$%^&*{}[]|\\/:;?.,~`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
let asciiGrid = [];

function startAscii() {
  const canvas = DOM.asciiCanvas;
  canvas.classList.remove('hidden');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.opacity = '0.35'; 
  const ctx = canvas.getContext('2d');

  const fontSize = 14;
  const cols = Math.floor(canvas.width / fontSize);

  const drops = Array.from({ length: cols }, () => Math.random() * -50);
  const speeds = Array.from({ length: cols }, () => 0.3 + Math.random() * 0.5);
  const MATRIX_CHARS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ<>{}[]#@%&*!?';

  function draw() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${fontSize}px "Share Tech Mono", monospace`;

    drops.forEach((drop, i) => {
      const headY = Math.floor(drop) * fontSize;
      const x = i * fontSize;
      const trailLen = 18;
      
      for (let t = 1; t <= trailLen; t++) {
        const y = headY - t * fontSize;
        if (y < 0) continue;
        const alpha = Math.max(0, (1 - t / trailLen) * 0.7);
        ctx.fillStyle = `rgba(0,220,0,${alpha})`;
        const ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
        ctx.fillText(ch, x, y);
      }

      if (headY >= 0 && headY < canvas.height) {
        ctx.fillStyle = 'rgba(200,255,200,0.95)';
        const headCh = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
        ctx.fillText(headCh, x, headY);
      }

      drops[i] += speeds[i];
      if (headY > canvas.height + fontSize * 10) {
        drops[i] = Math.random() * -30;
        speeds[i] = 0.3 + Math.random() * 0.55;
      }
    });
    asciiFrame = requestAnimationFrame(draw);
  }
  draw();
}

function stopAscii() {
  if (asciiFrame) cancelAnimationFrame(asciiFrame);
  asciiFrame = null;
  DOM.asciiCanvas.classList.add('hidden');
}

// ═══════════════════════════════════════════
// WIN98 CLOCK
// ═══════════════════════════════════════════
function updateWin98Clock() {
  if (!DOM.win98Clock) return;
  const now = new Date();
  DOM.win98Clock.textContent = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  setTimeout(updateWin98Clock, 30000);
}

// ═══════════════════════════════════════════
// RESIZE
// ═══════════════════════════════════════════
window.addEventListener('resize', () => {
  [DOM.rainCanvas, DOM.starfieldCanvas, DOM.crtLinesCanvas, DOM.asciiCanvas].forEach(c => {
    c.width  = window.innerWidth;
    c.height = window.innerHeight;
  });
}, { passive: true });

// ═══════════════════════════════════════════
// EVENTS
// ═══════════════════════════════════════════
function initInputEvents() {
  DOM.travelBtn.addEventListener('click', () => {
    initiateTravel(DOM.yearInput.value.trim() || 'random');
  });
  DOM.randomBtn.addEventListener('click', () => {
    DOM.yearInput.value = '';
    initiateTravel('random');
  });
  DOM.yearInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') initiateTravel(DOM.yearInput.value.trim() || 'random');
  });
  DOM.backBtn.addEventListener('click', () => {
    showScreen('landing');
    DOM.body.style.filter = '';
  });
  DOM.travelAgain.addEventListener('click', () => {
    showScreen('landing');
    DOM.body.style.filter = '';
    DOM.yearInput.value = '';
    setTimeout(() => DOM.yearInput.focus(), 300);
  });
  DOM.hintChips.forEach(chip => {
    chip.addEventListener('click', () => {
      DOM.yearInput.value = chip.dataset.query;
      initiateTravel(chip.dataset.query);
    });
  });
}

function initThemeEvents() {
  DOM.themeBtns.forEach(btn => btn.addEventListener('click', () => applyTheme(btn.dataset.theme)));
}

// ═══════════════════════════════════════════
// BOOT
// ═══════════════════════════════════════════
function bootAnimation() {
  DOM.body.style.opacity = '0';
  DOM.body.style.transition = 'opacity 0.7s ease';
  requestAnimationFrame(() => requestAnimationFrame(() => { DOM.body.style.opacity = '1'; }));
}

// ═══════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════
function init() {
  let savedTheme = 'retro';
  try { savedTheme = localStorage.getItem('yaadein-theme') || 'retro'; } catch(e) {}

  bootAnimation();
  resetScroll();
  applyTheme(savedTheme, true);
  initInputEvents();
  initThemeEvents();
  initFxToggles();
  initGlobalClickSound();
  initSlider();
  init3DCards();
  showScreen('landing');
  setTimeout(() => { try { DOM.yearInput.focus(); } catch(e) {} }, 500);
}

document.addEventListener('DOMContentLoaded', init);