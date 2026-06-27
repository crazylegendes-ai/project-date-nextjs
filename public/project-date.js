const answers = { place: null, activity: null, date: null, time: null };
let currentScreen = 1;
let calMonth = 4; // Mai = index 4 (0=Jan)
let calYear = 2025;
let selectedDay = null;

function goTo(n) {
  const screens = document.querySelectorAll('.screen');
  screens.forEach(s => {
    const num = parseInt(s.dataset.screen);
    if (num === currentScreen && num !== n) {
      s.classList.add('leaving');
      s.classList.remove('active');
      setTimeout(() => s.classList.remove('leaving'), 700);
    }
    if (num === n) {
      s.classList.add('active');
    } else if (num !== currentScreen) {
      s.classList.remove('active');
    }
  });
  currentScreen = n;

  if (n === 4) resetYesNo();
  if (n === 7) renderCalendar();
  if (n === 9) {
    document.getElementById('shimmer').style.animation = 'none';
    void document.getElementById('shimmer').offsetWidth;
    document.getElementById('shimmer').style.animation = 'load-progress 1.8s ease forwards';
    setTimeout(() => { fillSummary(); goTo(10); }, 1900);
  }
}

function resetYesNo() {
  noClickCount = 0;
  const btnNo = document.getElementById('btn-no');
  const btnYes = document.getElementById('btn-yes');
  const caption = document.getElementById('no-caption');
  const morphHeart = document.getElementById('morph-heart');
  if (btnNo && btnYes && caption) {
    btnNo.style.transform = '';
    btnNo.style.fontSize = '';
    btnNo.style.padding = '';
    btnNo.style.opacity = '';
    btnNo.style.pointerEvents = '';
    btnNo.classList.remove('fading-out', 'pressed');
    btnYes.style.transform = '';
    btnYes.style.fontSize = '';
    btnYes.style.boxShadow = '';
    btnYes.style.pointerEvents = '';
    btnYes.classList.remove('morphing', 'pressed');
    caption.textContent = '';
    caption.style.opacity = '';
    caption.classList.remove('swap');
  }
  if (morphHeart) morphHeart.classList.remove('show');
}

const noCaptions = [
  "Tu es sûre ? 🥺",
  "Vraiment sûre ?",
  "Réfléchis encore…",
  "Tu me brises le cœur 💔",
  "Dernière chance…",
  "Bon… j'insiste une dernière fois ❤️"
];
let noClickCount = 0;
const MAX_NO_STEPS = noCaptions.length;

function confirmYes() {
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const morphHeart = document.getElementById('morph-heart');
  const caption = document.getElementById('no-caption');

  // lock further taps during the sequence
  btnYes.style.pointerEvents = 'none';
  btnNo.style.pointerEvents = 'none';
  btnYes.classList.remove('pressed');
  btnNo.classList.remove('pressed');

  // fade the "non" caption immediately
  if (caption) { caption.style.transition = 'opacity 0.25s ease'; caption.style.opacity = '0'; }

  // "Non" shrinks away
  btnNo.classList.add('fading-out');

  // "Oui" contracts into a circle button
  btnYes.classList.add('morphing');

  // once the button has mostly collapsed, reveal the heart on top of it
  setTimeout(() => {
    morphHeart.classList.add('show');
  }, 340);

  // hand off to the next screen once the morph has settled
  setTimeout(() => {
    goTo(5);
  }, 780);
}

function sayNo() {
  const btnNo = document.getElementById('btn-no');
  const btnYes = document.getElementById('btn-yes');
  const caption = document.getElementById('no-caption');

  if (noClickCount < MAX_NO_STEPS) {
    noClickCount++;
  }

  // shrink "Non" by ~12% per step, floor it so it stays tappable
  const noScale = Math.max(0.42, 1 - noClickCount * 0.12);
  const noFont = Math.max(11, 14 - noClickCount * 0.5);
  const noPadding = Math.max(8, 14 - noClickCount * 1);

  // grow "Oui" subtly, capped so it never becomes oversized
  const yesScale = Math.min(1.18, 1 + noClickCount * 0.03);
  const yesFont = Math.min(19, 16 + noClickCount * 0.5);

  btnNo.style.transform = `scale(${noScale})`;
  btnNo.style.fontSize = noFont + 'px';
  btnNo.style.padding = noPadding + 'px 0';
  btnNo.style.opacity = Math.max(0.45, 1 - noClickCount * 0.08);

  btnYes.style.transform = `scale(${yesScale})`;
  btnYes.style.fontSize = yesFont + 'px';
  btnYes.style.boxShadow = `0 ${8 + noClickCount * 1.5}px ${20 + noClickCount * 2}px -6px rgba(232,38,90,${0.45 + noClickCount * 0.03})`;

  // swap caption text with a soft cross-fade
  const text = noCaptions[Math.min(noClickCount - 1, noCaptions.length - 1)];
  caption.classList.add('swap');
  setTimeout(() => {
    caption.textContent = text;
    caption.classList.remove('swap');
  }, 180);

  // tiny playful nudge on the "Non" button itself
  btnNo.style.transition = btnNo.style.transition; // keep existing spring transition
}

function selectOpt(el, key) {
  const parent = el.parentElement;
  parent.querySelectorAll('.opt-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  answers[key] = el.dataset.value;
  setTimeout(() => {
    if (key === 'place') goTo(6);
    else if (key === 'activity') goTo(7);
  }, 380);
}

function selectTime(el) {
  document.querySelectorAll('.time-row').forEach(r => r.classList.remove('sel'));
  el.classList.add('sel');
  answers.time = el.dataset.value;
  document.getElementById('btn-time-continue').classList.remove('disabled');
}

const monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

function renderCalendar() {
  const grid = document.getElementById('cal-grid');
  document.getElementById('cal-month-label').textContent = monthNames[calMonth] + ' ' + calYear;
  grid.innerHTML = '';
  ['L','M','M','J','V','S','D'].forEach(d => {
    const lbl = document.createElement('span');
    lbl.className = 'cal-day-label';
    lbl.textContent = d;
    grid.appendChild(lbl);
  });
  const firstDay = new Date(calYear, calMonth, 1).getDay(); // 0=Sun
  const offset = (firstDay === 0) ? 6 : firstDay - 1; // convert to Mon-start
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  for (let i = 0; i < offset; i++) {
    const empty = document.createElement('span');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement('span');
    cell.className = 'cal-day tap';
    cell.textContent = d;
    if (selectedDay && selectedDay.day === d && selectedDay.month === calMonth && selectedDay.year === calYear) {
      cell.classList.add('sel');
    }
    cell.onclick = () => {
      selectedDay = { day: d, month: calMonth, year: calYear };
      answers.date = d + ' ' + monthNames[calMonth] + ' ' + calYear;
      document.getElementById('btn-day-continue').classList.remove('disabled');
      renderCalendar();
    };
    attachPress(cell);
    grid.appendChild(cell);
  }
}

function changeMonth(delta) {
  calMonth += delta;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
}

function fillSummary() {
  document.getElementById('r-place').textContent = answers.place || '—';
  document.getElementById('r-activity').textContent = answers.activity || '—';
  document.getElementById('r-date').textContent = answers.date || '—';
  document.getElementById('r-time').textContent = answers.time || '—';
}

/* --- physical press feedback: weight on press, elastic release --- */
function attachPress(el) {
  if (!el) return;
  const press = () => el.classList.add('pressed');
  const release = () => el.classList.remove('pressed');
  el.addEventListener('touchstart', press, { passive: true });
  el.addEventListener('touchend', release, { passive: true });
  el.addEventListener('touchcancel', release, { passive: true });
  el.addEventListener('mousedown', press);
  el.addEventListener('mouseup', release);
  el.addEventListener('mouseleave', release);
}
function initPress() {
  document.querySelectorAll('.btn-pill, .btn-rose, .btn-ghost-dark, .time-row, .cal-head .chev, .cal-day.tap').forEach(attachPress);
}
document.addEventListener('DOMContentLoaded', initPress);
if (document.readyState !== 'loading') initPress();

/* --- touch-driven depth: cards tilt slightly toward the finger, heart tilts toward touch --- */
function attachTilt(el, maxDeg, scale, opts) {
  if (!el) return;
  opts = opts || {};
  const pressZ = opts.pressZ || 0; // negative = compress into surface
  const lightTarget = opts.lightTarget || el; // element to move specular highlight on
  let resetTimer = null;
  const onMove = (clientX, clientY) => {
    const rect = el.getBoundingClientRect();
    const px = (clientX - rect.left) / rect.width;  // 0..1
    const py = (clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxDeg;
    const rotX = (0.5 - py) * maxDeg;
    el.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(${pressZ}px) scale(${scale})`;
    lightTarget.style.setProperty('--mx', (px * 100) + '%');
    lightTarget.style.setProperty('--my', (py * 100) + '%');
  };
  const onEnd = () => {
    el.style.transition = 'transform 0.5s cubic-bezier(.22,.9,.32,1.15)';
    el.style.transform = '';
    lightTarget.classList.remove('touching');
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { el.style.transition = ''; }, 520);
  };
  el.addEventListener('touchstart', (e) => {
    el.style.transition = 'none';
    lightTarget.classList.add('touching');
    const t = e.touches[0];
    onMove(t.clientX, t.clientY);
  }, { passive: true });
  el.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    onMove(t.clientX, t.clientY);
  }, { passive: true });
  el.addEventListener('touchend', onEnd, { passive: true });
  el.addEventListener('touchcancel', onEnd, { passive: true });
}

function initTilts() {
  document.querySelectorAll('.opt-card').forEach(card => attachTilt(card, 6, 1.012, { pressZ: -3 }));
  const heartTilt = document.getElementById('heart-tilt');
  if (heartTilt) attachTilt(heartTilt, 11, 1.05, { pressZ: 4 });
}
document.addEventListener('DOMContentLoaded', initTilts);
if (document.readyState !== 'loading') initTilts();
