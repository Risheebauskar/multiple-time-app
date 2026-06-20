

const inputHH    = document.getElementById('input-hh');
const inputMM    = document.getElementById('input-mm');
const inputSS    = document.getElementById('input-ss');
const btnSet     = document.getElementById('btn-set');
const timersList = document.getElementById('timers-list');
const emptyMsg   = document.getElementById('empty-msg');
const errorMsg   = document.getElementById('error-msg');
let timers = [];
let nextId = 0;
function playAlertSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach(offset => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime + offset);
      gain.gain.setValueAtTime(0.5, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.28);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.3);
    });
  } catch (e) {
    console.warn('Audio playback failed:', e);
  }
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatTime(totalSec) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return { h: pad(h), m: pad(m), s: pad(s) };
}

function updateEmptyState() {
  emptyMsg.style.display = timers.length === 0 ? 'list-item' : 'none';
}

function createTimerElement(id, remaining) {
  const { h, m, s } = formatTime(remaining);
  const li = document.createElement('li');
  li.className  = 'timer-item';
  li.dataset.id = id;
  li.innerHTML = `
    <span class="input-label timer-label">Time Left :</span>
    <div class="timer-display" aria-live="polite" aria-label="Time remaining">
      <span class="timer-num hh">${h}</span>
      <span class="timer-sep">:</span>
      <span class="timer-num mm">${m}</span>
      <span class="timer-sep">:</span>
      <span class="timer-num ss">${s}</span>
    </div>
    <span class="timer-up-text" aria-label="Timer finished">Timer Is Up !</span>
    <button class="btn-delete" aria-label="Delete timer">Delete</button>
    <button class="btn-stop"   aria-label="Stop finished timer">Stop</button>
  `;
  li.querySelector('.btn-delete').addEventListener('click', () => removeTimer(id));
  li.querySelector('.btn-stop').addEventListener('click', () => removeTimer(id));
  return li;
}

function updateTimerDisplay(timerObj) {
  const { h, m, s } = formatTime(timerObj.remaining);
  timerObj.el.querySelector('.hh').textContent = h;
  timerObj.el.querySelector('.mm').textContent = m;
  timerObj.el.querySelector('.ss').textContent = s;
}

function markFinished(timerObj) {
  timerObj.el.classList.add('finished');
  playAlertSound();
}

function startTimer(totalSeconds) {
  const id = nextId++;
  const el = createTimerElement(id, totalSeconds);
  timersList.appendChild(el);

  const timerObj = { id, totalSeconds, remaining: totalSeconds, intervalId: null, el };

  timerObj.intervalId = setInterval(() => {
    timerObj.remaining--;
    if (timerObj.remaining <= 0) {
      timerObj.remaining = 0;
      clearInterval(timerObj.intervalId);
      updateTimerDisplay(timerObj);
      markFinished(timerObj);
    } else {
      updateTimerDisplay(timerObj);
    }
  }, 1000);

  timers.push(timerObj);
  updateEmptyState();
}

function removeTimer(id) {
  const idx = timers.findIndex(t => t.id === id);
  if (idx === -1) return;
  const timerObj = timers[idx];
  clearInterval(timerObj.intervalId);
  timerObj.el.remove();
  timers.splice(idx, 1);
  updateEmptyState();
}

function handleSetTimer() {
  errorMsg.textContent = '';
  const hh = parseInt(inputHH.value) || 0;
  const mm = parseInt(inputMM.value) || 0;
  const ss = parseInt(inputSS.value) || 0;

  if (hh < 0 || mm < 0 || ss < 0) {
    errorMsg.textContent = 'Please enter positive values only.';
    return;
  }
  if (mm > 59 || ss > 59) {
    errorMsg.textContent = 'Minutes and seconds must be between 0 and 59.';
    return;
  }

  const totalSeconds = hh * 3600 + mm * 60 + ss;
  if (totalSeconds === 0) {
    errorMsg.textContent = 'Please enter a time greater than zero.';
    return;
  }

  startTimer(totalSeconds);
  inputHH.value = '';
  inputMM.value = '';
  inputSS.value = '';
  inputHH.focus();
}

btnSet.addEventListener('click', handleSetTimer);

[inputHH, inputMM, inputSS].forEach(input => {
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') handleSetTimer();
  });
});

updateEmptyState();
