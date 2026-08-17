/**
 * ============================================================================
 * OUR MAGICAL LOVE STORY — MASTER JAVASCRIPT ENGINE
 * 3D Book Controller, Living Parallax Jungle, 3D Butterflies, Particle Engine,
 * Escaping NO Button Physics, and Romantic Confession Climax.
 * ============================================================================
 */

/* ============================================================================
   1. CUSTOMIZABLE NAMES & LOVE CONFIGURATION
   ============================================================================ */
const herName = "My Love";
const yourName = "Yours Always";

/* ============================================================================
   2. CORE APPLICATION STATE SYSTEM
   ============================================================================ */
const state = {
  currentPage: 0,          // 0: Closed Book Cover, 1 to 9: Story Pages
  isTurning: false,        // Lock flag to prevent rapid-click glitching
  bookOpened: false,       // Has the cover been opened?
  confessionAccepted: false, // Has YES been clicked?
  noButtonAttempts: 0,     // Count of playful NO button escapes
  audioPlaying: false,     // Sound status
  currentPhase: 'phase-day' // Day -> Sunset -> Evening -> Night -> Confession
};

/* ============================================================================
   3. DOM ELEMENT CACHE
   ============================================================================ */
const DOM = {
  world: document.getElementById('jungle-world'),
  skyLayer: document.getElementById('sky-layer'),
  bookWrapper: document.getElementById('book-wrapper'),
  book: document.getElementById('book'),
  frontCover: document.getElementById('front-cover'),
  sheets: [
    document.getElementById('sheet-1'),
    document.getElementById('sheet-2'),
    document.getElementById('sheet-3'),
    document.getElementById('sheet-4'),
    document.getElementById('sheet-5')
  ],
  introCta: document.getElementById('book-intro-cta'),
  openBtnWrap: document.querySelector('.cover-open-btn-wrap'),
  openBookBtn: document.getElementById('open-book-btn'),
  navBar: document.getElementById('book-nav'),
  navPrevBtn: document.getElementById('nav-prev-btn'),
  navNextBtn: document.getElementById('nav-next-btn'),
  pageIndicator: document.getElementById('current-page-display'),
  navHint: document.getElementById('nav-hint'),
  butterflyLayer: document.getElementById('butterfly-layer'),
  particleCanvas: document.getElementById('particle-canvas'),
  audioToggleBtn: document.getElementById('audio-toggle-btn'),
  bgMusic: document.getElementById('bg-music'),
  // Confession Elements
  confLines: document.querySelectorAll('.conf-line'),
  proposalArea: document.getElementById('proposal-area'),
  confessionArena: document.getElementById('confession-arena'),
  btnYes: document.getElementById('btn-yes'),
  btnNo: document.getElementById('btn-no'),
  playfulToast: document.getElementById('playful-toast'),
  celebrationScreen: document.getElementById('celebration-screen'),
  signatureText: document.getElementById('signature-text')
};

// Update signature display
if (DOM.signatureText) {
  DOM.signatureText.textContent = `Forever Yours, ${yourName} ❤️`;
}

/* ============================================================================
   4. PLAYFUL NO-BUTTON FUNNY MESSAGES POOL
   ============================================================================ */
const playfulMessages = [
  "Are you sure? 🥺",
  "Hmm... try again 😏",
  "Hey hey... where are you going? 😏",
  "Wrong answer detected 😌❤️",
  "Nice try 😂",
  "The YES button is right there 👀❤️",
  "You can't escape this love story 😭❤️",
  "This button seems to be broken 😌",
  "Maybe try YES instead? 🥹❤️",
  "Hmm... I don't think so 😏",
  "Okay, this button is officially running away from you 😂",
  "Destiny only has one option! 💖"
];

/* ============================================================================
   5. WEB-AUDIO AMBIENT SYNTHESIZER & MUSIC SYSTEM
   ============================================================================ */
let audioCtx = null;

function initWebAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
}

// Gentle page turn chime sound via WebAudio
function playPageTurnSound() {
  try {
    initWebAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    // Soft soothing chime swoosh
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.18);
    osc.frequency.exponentialRampToValueAtTime(587.33, audioCtx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.36);
  } catch (e) {
    // Graceful fallback
  }
}

// Celebration harp chime sound
function playCelebrationSound() {
  try {
    initWebAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    chord.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime + index * 0.12);
      
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime + index * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + index * 0.12 + 1.2);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start(audioCtx.currentTime + index * 0.12);
      osc.stop(audioCtx.currentTime + index * 0.12 + 1.3);
    });
  } catch (e) {}
}

function toggleAudio() {
  initWebAudio();
  if (DOM.bgMusic) {
    if (DOM.bgMusic.paused) {
      DOM.bgMusic.play().then(() => {
        state.audioPlaying = true;
        updateAudioUI(true);
      }).catch(() => {
        state.audioPlaying = false;
        updateAudioUI(false);
      });
    } else {
      DOM.bgMusic.pause();
      state.audioPlaying = false;
      updateAudioUI(false);
    }
  }
}

function updateAudioUI(isPlaying) {
  const onIcon = DOM.audioToggleBtn.querySelector('.sound-icon-on');
  const offIcon = DOM.audioToggleBtn.querySelector('.sound-icon-off');
  if (isPlaying) {
    onIcon.style.display = 'block';
    offIcon.style.display = 'none';
  } else {
    onIcon.style.display = 'none';
    offIcon.style.display = 'block';
  }
}

/* ============================================================================
   6. 3D BOOK TURNING ENGINE & SPREAD STATE MACHINE
   ============================================================================ */

/**
 * Open the book for the first time
 */
function openBook() {
  if (state.isTurning) return;
  state.bookOpened = true;

  // Trigger audio on user gesture
  if (DOM.bgMusic && DOM.bgMusic.paused) {
    DOM.bgMusic.play().then(() => {
      state.audioPlaying = true;
      updateAudioUI(true);
    }).catch(() => {});
  }

  DOM.navBar.classList.add('visible');
  DOM.navHint.classList.add('visible');

  goToSpread(1);
}

/**
 * Navigate between the Cover (0) and 5 two-page spreads:
 * Spread 0: Closed Vintage Book Cover
 * Spread 1: Left = Cover Interior | Right = Chapter 1 (Page 1)
 * Spread 2: Left = Chapter 2 (Page 2) | Right = Chapter 3 (Page 3)
 * Spread 3: Left = Chapter 4 (Page 4) | Right = Chapter 5 (Page 5)
 * Spread 4: Left = Chapter 6 (Page 6) | Right = Chapter 7 (Page 7)
 * Spread 5: Left = Chapter 8 (Page 8) | Right = Chapter 9 (Page 9)
 */
function goToSpread(targetSpread) {
  if (state.isTurning) return;
  if (targetSpread < 0 || targetSpread > 5) return;
  if (targetSpread === state.currentSpread) return;

  state.isTurning = true;
  playPageTurnSound();

  state.currentSpread = targetSpread;

  if (targetSpread === 0) {
    // Return to Closed Cover
    state.bookOpened = false;
    DOM.frontCover.classList.remove('opened');
    DOM.frontCover.style.zIndex = '50';
    DOM.bookWrapper.classList.remove('book-opened');
    DOM.introCta.classList.remove('hidden');
    DOM.openBtnWrap.classList.remove('hidden');

    DOM.sheets.forEach((sheet, idx) => {
      sheet.classList.remove('flipped');
      sheet.style.zIndex = (20 - idx).toString();
    });
  } else {
    // Open Spread (1 to 5)
    state.bookOpened = true;
    DOM.introCta.classList.add('hidden');
    DOM.openBtnWrap.classList.add('hidden');
    DOM.bookWrapper.classList.add('book-opened');
    DOM.frontCover.classList.add('opened');

    // Number of sheets flipped to the left = targetSpread - 1
    const flippedCount = targetSpread - 1;

    DOM.sheets.forEach((sheet, idx) => {
      if (idx < flippedCount) {
        // Flipped to the left stack
        sheet.classList.add('flipped');
        sheet.style.zIndex = (10 + idx).toString();
      } else {
        // Unflipped on the right stack
        sheet.classList.remove('flipped');
        sheet.style.zIndex = (20 - idx).toString();
      }
    });

    // Keep front cover at bottom of left stack
    setTimeout(() => {
      if (state.currentSpread > 0) {
        DOM.frontCover.style.zIndex = '1';
      }
    }, 600);
  }

  updateSpreadVisibility();
  updateJungleAtmosphere();

  // Reset turning lock after flip animation duration (1.35s)
  setTimeout(() => {
    state.isTurning = false;
  }, 1350);
}

// Backward compatibility alias for page numbers
function goToPage(targetPage) {
  const spread = (targetPage <= 0) ? 0 : (targetPage === 1 ? 1 : Math.min(5, Math.floor(targetPage / 2) + 1));
  goToSpread(spread);
}

function nextSpread() {
  if (state.currentSpread < 5) {
    goToSpread(state.currentSpread + 1);
  }
}

function prevSpread() {
  if (state.currentSpread > 0) {
    goToSpread(state.currentSpread - 1);
  }
}

function nextPage() {
  nextSpread();
}

function prevPage() {
  prevSpread();
}

/**
 * Update UI Indicators & Specific Page Animations
 */
function updateSpreadVisibility() {
  const s = state.currentSpread;
  const spreadLabels = {
    0: 'Cover',
    1: '1',
    2: '2 – 3',
    3: '4 – 5',
    4: '6 – 7',
    5: '8 – 9'
  };

  DOM.pageIndicator.textContent = spreadLabels[s] || `${s}`;
  
  // Navigation button states
  DOM.navPrevBtn.disabled = s <= 0;
  DOM.navNextBtn.disabled = s >= 5;

  // Handle Page 9 Final Confession Sequence
  if (s === 5) {
    triggerConfessionIntro();
  }
}

/**
 * Smooth transition for environmental atmosphere & lighting
 */
function updateJungleAtmosphere() {
  const s = state.currentSpread;

  // Remove existing phase classes
  DOM.world.classList.remove('phase-day', 'phase-sunset', 'phase-evening', 'phase-night', 'phase-confession');

  if (s === 1) {
    // Spread 1: Warm Daytime Jungle
    state.currentPhase = 'phase-day';
    DOM.world.classList.add('phase-day');
  } else if (s === 2 || s === 3) {
    // Spreads 2-3: Golden Sunset Atmosphere
    state.currentPhase = 'phase-sunset';
    DOM.world.classList.add('phase-sunset');
  } else if (s === 4) {
    // Spread 4: Soft Pink & Purple Evening
    state.currentPhase = 'phase-evening';
    DOM.world.classList.add('phase-evening');
  } else if (s === 5) {
    // Spread 5: Grand Magical Moonlit Fantasy
    state.currentPhase = state.confessionAccepted ? 'phase-confession' : 'phase-night';
    DOM.world.classList.add(state.currentPhase);
  }
}

/* ============================================================================
   7. PAGE 9 CONFESSION & ESCAPING NO BUTTON SYSTEM
   ============================================================================ */

function triggerConfessionIntro() {
  // Stagger handwriting lines
  DOM.confLines.forEach((line, index) => {
    setTimeout(() => {
      line.style.opacity = '1';
      line.style.transform = 'translateY(0)';
    }, (index + 1) * 700);
  });

  // Reveal grand question and buttons
  setTimeout(() => {
    DOM.proposalArea.style.opacity = '1';
    DOM.proposalArea.style.transform = 'scale(1)';
  }, 3600);
}

/**
 * Escaping NO button logic with collision checking & safe boundary positioning
 */
function escapeNoButton(e) {
  if (state.confessionAccepted) return;

  state.noButtonAttempts++;

  // Arena boundaries
  const arena = DOM.confessionArena.getBoundingClientRect();
  const btnNo = DOM.btnNo.getBoundingClientRect();
  const btnYes = DOM.btnYes.getBoundingClientRect();

  // Max displacement bounds within visible arena (prevent going outside)
  const maxOffsetX = (arena.width / 2) - 40;
  const maxOffsetY = 45;

  let newX, newY;
  let collisionWithYes = true;
  let attempts = 0;

  // Find random safe coordinates that do not overlap the YES button
  while (collisionWithYes && attempts < 15) {
    attempts++;
    newX = (Math.random() * (maxOffsetX * 2)) - maxOffsetX;
    newY = (Math.random() * (maxOffsetY * 2)) - maxOffsetY;

    // Check if new position is safe from YES button
    const predictedNoCenterX = arena.left + (arena.width / 2) + newX;
    const predictedNoCenterY = arena.top + (arena.height / 2) + newY;
    const yesCenterX = btnYes.left + btnYes.width / 2;
    const yesCenterY = btnYes.top + btnYes.height / 2;

    const dist = Math.hypot(predictedNoCenterX - yesCenterX, predictedNoCenterY - yesCenterY);
    if (dist > 90) {
      collisionWithYes = false;
    }
  }

  // Smooth transform movement
  DOM.btnNo.style.transform = `translate(${newX}px, ${newY}px) scale(${Math.max(0.8, 1 - state.noButtonAttempts * 0.04)})`;
  
  // Show playful toast message
  const msgIndex = Math.min(state.noButtonAttempts - 1, playfulMessages.length - 1);
  const selectedMsg = playfulMessages[msgIndex] || playfulMessages[Math.floor(Math.random() * playfulMessages.length)];
  
  showPlayfulToast(selectedMsg);
}

function showPlayfulToast(msg) {
  DOM.playfulToast.textContent = msg;
  DOM.playfulToast.classList.add('show');
  
  clearTimeout(DOM.playfulToast._timer);
  DOM.playfulToast._timer = setTimeout(() => {
    DOM.playfulToast.classList.remove('show');
  }, 2200);
}

/**
 * Handle YES Button Click Climax Celebration
 */
function acceptConfession() {
  if (state.confessionAccepted) return;
  state.confessionAccepted = true;

  playCelebrationSound();

  // 1. Disable buttons & fade out NO button
  DOM.btnNo.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  DOM.btnNo.style.opacity = '0';
  DOM.btnNo.style.pointerEvents = 'none';

  DOM.btnYes.style.pointerEvents = 'none';
  DOM.btnYes.style.transform = 'scale(1.15)';
  DOM.btnYes.style.boxShadow = '0 0 35px #ff4757, 0 0 60px #ffd700';

  // 2. Transform environment into ultra-romantic moonlight
  DOM.world.classList.remove('phase-day', 'phase-sunset', 'phase-evening', 'phase-night');
  DOM.world.classList.add('phase-confession');

  // 3. Burst 150+ glowing heart & petal particles
  burstCelebrationParticles();

  // 5. Reveal Grand Climax Acceptance Screen
  setTimeout(() => {
    DOM.celebrationScreen.classList.add('active');
  }, 1200);
}

/* ============================================================================
   8. 3D REALISTIC BUTTERFLIES ENGINE (FLIGHT PATHS & INTERACTION)
   ============================================================================ */
const butterflies = [];
const BUTTERFLY_COUNT = 7;

function createButterflies() {
  DOM.butterflyLayer.innerHTML = '';
  butterflies.length = 0;

  const colorVariants = ['', 'b-gold', 'b-blue', 'b-emerald'];

  for (let i = 0; i < BUTTERFLY_COUNT; i++) {
    const el = document.createElement('div');
    const colorClass = colorVariants[i % colorVariants.length];
    el.className = `butterfly-3d ${colorClass}`;
    el.innerHTML = `
      <div class="wing wing-left"></div>
      <div class="b-body"></div>
      <div class="wing wing-right"></div>
    `;

    DOM.butterflyLayer.appendChild(el);

    const bObj = {
      el: el,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      targetX: Math.random() * window.innerWidth,
      targetY: Math.random() * window.innerHeight,
      speed: 1.5 + Math.random() * 2.2,
      scale: 0.6 + Math.random() * 0.6,
      angle: 0,
      wingSpeed: 0.15 + Math.random() * 0.1,
      timer: 0
    };

    // Scared flight when cursor gets close
    el.addEventListener('mouseenter', () => {
      bObj.targetX = Math.random() * window.innerWidth;
      bObj.targetY = Math.random() * window.innerHeight;
      bObj.speed = 4.5;
    });

    butterflies.push(bObj);
  }
}

function updateButterflies() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  butterflies.forEach(b => {
    b.timer++;

    // Periodically pick new target flight destinations
    if (b.timer > 120 + Math.random() * 100 || Math.hypot(b.targetX - b.x, b.targetY - b.y) < 40) {
      b.timer = 0;
      b.targetX = 60 + Math.random() * (w - 120);
      b.targetY = 60 + Math.random() * (h - 120);
      b.speed = 1.2 + Math.random() * 2.0;
    }

    // Move smoothly towards target
    const dx = b.targetX - b.x;
    const dy = b.targetY - b.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 1) {
      b.x += (dx / dist) * b.speed;
      b.y += (dy / dist) * b.speed;
      b.angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    }

    b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.angle}deg) scale(${b.scale})`;
  });
}

/* ============================================================================
   9. CANVASES PARTICLE SYSTEM (FIREFLIES, FALLING PETALS & HEARTS)
   ============================================================================ */
let ctx = null;
const particles = [];
const MAX_FIREFLIES = 35;
const MAX_PETALS = 25;

class Firefly {
  constructor(w, h) {
    this.reset(w, h);
  }
  reset(w, h) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.radius = 1.2 + Math.random() * 2.2;
    this.alpha = 0.2 + Math.random() * 0.8;
    this.alphaSpeed = 0.01 + Math.random() * 0.02;
    this.vx = (Math.random() - 0.5) * 0.8;
    this.vy = (Math.random() - 0.5) * 0.8;
    this.color = state.currentPhase === 'phase-confession' ? '#ff9ff3' : '#ffe875';
  }
  update(w, h) {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha += this.alphaSpeed;

    if (this.alpha > 0.95 || this.alpha < 0.15) {
      this.alphaSpeed = -this.alphaSpeed;
    }

    if (this.x < 0 || this.x > w || this.y < 0 || this.y > h) {
      this.reset(w, h);
    }
  }
  draw(context) {
    context.save();
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fillStyle = this.color;
    context.globalAlpha = Math.max(0, this.alpha);
    context.shadowBlur = 10;
    context.shadowColor = this.color;
    context.fill();
    context.restore();
  }
}

class FallingPetal {
  constructor(w, h) {
    this.reset(w, h, true);
  }
  reset(w, h, initial = false) {
    this.x = Math.random() * w;
    this.y = initial ? Math.random() * h : -20;
    this.size = 8 + Math.random() * 10;
    this.speedY = 0.8 + Math.random() * 1.6;
    this.speedX = (Math.random() - 0.5) * 1.2;
    this.rotation = Math.random() * 360;
    this.rotSpeed = (Math.random() - 0.5) * 2;
    this.isHeart = state.confessionAccepted && Math.random() > 0.4;
    this.color = this.isHeart ? '#ff4757' : (Math.random() > 0.5 ? '#e84118' : '#ffffff');
  }
  update(w, h) {
    this.y += this.speedY;
    this.x += Math.sin(this.y * 0.02) * 1.2 + this.speedX;
    this.rotation += this.rotSpeed;

    if (this.y > h + 20) {
      this.reset(w, h);
    }
  }
  draw(context) {
    context.save();
    context.translate(this.x, this.y);
    context.rotate((this.rotation * Math.PI) / 180);
    context.fillStyle = this.color;
    context.globalAlpha = 0.85;

    if (this.isHeart) {
      // Draw Heart
      context.beginPath();
      const s = this.size * 0.6;
      context.moveTo(0, s / 4);
      context.quadraticCurveTo(0, 0, s / 4, 0);
      context.quadraticCurveTo(s / 2, 0, s / 2, s / 4);
      context.quadraticCurveTo(s / 2, 0, (3 * s) / 4, 0);
      context.quadraticCurveTo(s, 0, s, s / 4);
      context.quadraticCurveTo(s, s / 2, (3 * s) / 4, (3 * s) / 4);
      context.lineTo(s / 2, s);
      context.lineTo(s / 4, (3 * s) / 4);
      context.quadraticCurveTo(0, s / 2, 0, s / 4);
      context.fill();
    } else {
      // Draw Soft Rose / Jasmine Petal
      context.beginPath();
      context.ellipse(0, 0, this.size, this.size * 0.5, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }
}

function initParticleEngine() {
  const canvas = DOM.particleCanvas;
  ctx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  particles.length = 0;
  for (let i = 0; i < MAX_FIREFLIES; i++) {
    particles.push(new Firefly(canvas.width, canvas.height));
  }
  for (let i = 0; i < MAX_PETALS; i++) {
    particles.push(new FallingPetal(canvas.width, canvas.height));
  }
}

function burstCelebrationParticles() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < 80; i++) {
    const p = new FallingPetal(w, h);
    p.isHeart = true;
    p.speedY = 1.5 + Math.random() * 3;
    particles.push(p);
  }
}

function animateParticles() {
  if (!ctx) return;
  const w = DOM.particleCanvas.width;
  const h = DOM.particleCanvas.height;

  ctx.clearRect(0, 0, w, h);

  for (let i = 0; i < particles.length; i++) {
    particles[i].update(w, h);
    particles[i].draw(ctx);
  }

  updateButterflies();
  requestAnimationFrame(animateParticles);
}

/* ============================================================================
   10. PARALLAX JUNGLE MOUSE REACTION
   ============================================================================ */
function initParallax() {
  window.addEventListener('mousemove', (e) => {
    const mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    const mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

    const layers = document.querySelectorAll('.jungle-layer');
    layers.forEach(layer => {
      const speed = parseFloat(layer.getAttribute('data-speed')) || 0.03;
      const offsetX = mouseX * speed * 80;
      const offsetY = mouseY * speed * 50;
      layer.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    });
  });
}

/* ============================================================================
   11. TOUCH, SWIPE & KEYBOARD INTERACTION SYSTEM
   ============================================================================ */
let touchStartX = 0;
let touchStartY = 0;

function initGestureControls() {
  // Click on book sides to turn
  DOM.bookWrapper.addEventListener('click', (e) => {
    if (!state.bookOpened) {
      openBook();
      return;
    }
    // Check if clicked element was a button or interactive child
    if (e.target.closest('button') || e.target.closest('.cat-illustration') || e.target.closest('.jasmine-flower-interactive')) {
      return;
    }
    const rect = DOM.bookWrapper.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX > rect.width * 0.5) {
      nextPage();
    } else {
      prevPage();
    }
  });

  // Mobile Touch Gestures
  window.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;

    if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX < 0) {
        // Swiped Left -> Next Page
        nextPage();
      } else {
        // Swiped Right -> Prev Page
        prevPage();
      }
    }
  }, { passive: true });

  // Keyboard Navigation
  window.addEventListener('keydown', (e) => {
    if (!state.bookOpened) {
      if (e.key === ' ' || e.key === 'Enter') {
        openBook();
      }
      return;
    }
    if (e.key === 'ArrowRight' || e.key === ' ') {
      nextPage();
    } else if (e.key === 'ArrowLeft') {
      prevPage();
    }
  });
}

/* ============================================================================
   12. EVENT LISTENERS BINDING & LIFECYCLE
   ============================================================================ */
function initEventListeners() {
  // Open book buttons
  DOM.openBookBtn.addEventListener('click', openBook);
  DOM.frontCover.addEventListener('click', openBook);

  // Navigation Arrows
  DOM.navPrevBtn.addEventListener('click', prevPage);
  DOM.navNextBtn.addEventListener('click', nextPage);

  // Audio Toggle
  DOM.audioToggleBtn.addEventListener('click', toggleAudio);

  // Escaping NO Button Listeners (Desktop proximity, hover & Mobile Touch)
  DOM.btnNo.addEventListener('mouseenter', escapeNoButton);
  DOM.btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault();
    escapeNoButton(e);
  }, { passive: false });
  DOM.btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    escapeNoButton(e);
  });

  // YES Button Acceptance
  DOM.btnYes.addEventListener('click', acceptConfession);
}

/* ============================================================================
   13. BOOTSTRAP APPLICATION
   ============================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initParticleEngine();
  createButterflies();
  initParallax();
  initGestureControls();
  initEventListeners();
  animateParticles();
});
