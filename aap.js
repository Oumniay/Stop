'use strict';

(function buildBezel() {
  const container = document.getElementById('bezelTicks');
  const R = 137;
  for (let i = 0; i < 60; i++) {
    const tick = document.createElement('div');
    tick.className = 'bezel-tick';
    const isMajor = i % 5 === 0;
    const len = isMajor ? 12 : 6;
    const angle = (i / 60) * 360;
    const rad = (angle - 90) * Math.PI / 180;
    const cx = 150, cy = 150;
    const x = cx + R * Math.cos(rad);
    const y = cy + R * Math.sin(rad);
    tick.style.cssText = `
      left: ${x}px;
      top: ${y}px;
      width: ${isMajor ? 3 : 1.5}px;
      height: ${len}px;
      transform: translate(-50%, -50%) rotate(${angle}deg);
      opacity: ${isMajor ? 0.8 : 0.5};
    `;
    container.appendChild(tick);
  }
})();

(function buildDialTicks() {
  const container = document.getElementById('ticks');
  const labelContainer = document.getElementById('minuteLabels');
  const outerR = 120;

  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * 360;
    const rad = (angle - 90) * Math.PI / 180;
    const cx = 138, cy = 138;
    const isFive = i % 5 === 0;
    const isTen  = i % 10 === 0;
    const len    = isTen ? 18 : (isFive ? 13 : 7);
    const width  = isTen ? 3  : (isFive ? 2.5 : 1.5);
    const x = cx + outerR * Math.cos(rad);
    const y = cy + outerR * Math.sin(rad);

    const tick = document.createElement('div');
    tick.className = 'tick' + (isTen ? ' major' : isFive ? ' five' : '');
    tick.style.cssText = `
      left: ${x}px;
      top: ${y}px;
      width: ${width}px;
      height: ${len}px;
      transform: translate(-50%, 0) rotate(${angle}deg);
      transform-origin: top center;
    `;
    container.appendChild(tick);

    if (isTen) {
      const labelR = outerR - 26;
      const lx = cx + labelR * Math.cos(rad);
      const ly = cy + labelR * Math.sin(rad);
      const label = document.createElement('div');
      label.className = 'minute-label';
      label.textContent = i === 0 ? '60' : i;
      label.style.left = lx + 'px';
      label.style.top  = ly + 'px';
      labelContainer.appendChild(label);
    }
  }
})();

(function buildSubdialTicks() {
  const r = 26;
  const cx = 31, cy = 31;

  for (let i = 0; i < 30; i++) {
    const angle = (i / 30) * 360;
    const rad = (angle - 90) * Math.PI / 180;
    const isMajor = i % 5 === 0;
    const len = isMajor ? 8 : 5;
    const x = cx + r * Math.cos(rad);
    const y = cy + r * Math.sin(rad);

    const el = document.querySelector(`.subdial-tick[style="--i:${i}"]`);
    if (el) {
      el.style.cssText = `
        left: ${x}px;
        top: ${y}px;
        width: ${isMajor ? 1.5 : 1}px;
        height: ${len}px;
        transform: translate(-50%, 0) rotate(${angle}deg);
        transform-origin: top center;
      `;
    }
  }

  const labelR = r - 11;
  document.querySelectorAll('.subdial-label').forEach(lbl => {
    const i = parseInt(lbl.style.getPropertyValue('--i'));
    const angle = (i / 30) * 360;
    const rad = (angle - 90) * Math.PI / 180;
    const lx = cx + labelR * Math.cos(rad);
    const ly = cy + labelR * Math.sin(rad);
    lbl.style.left = lx + 'px';
    lbl.style.top  = ly + 'px';
  });
})();

let startTime = 0;
let elapsed   = 0;
let running   = false;
let raf       = null;

const minuteHand = document.getElementById('minuteHand');
const hourHand   = document.getElementById('hourHand');
const secondHand = document.getElementById('secondHand');
const readout    = document.getElementById('digitalReadout');
const btnStart   = document.getElementById('btnStart');
const btnStop    = document.getElementById('btnStop');
const btnReset   = document.getElementById('btnReset');

function updateDisplay(ms) {
  const totalSec = ms / 1000;
  const totalMin = totalSec / 60;
  const minDeg = (totalMin / 30) * 360;
  const hrDeg  = (totalMin / 60) * 360;
  const secDeg = (totalSec % 60) / 60 * 360;

  minuteHand.style.transform = `translateX(-50%) rotate(${minDeg}deg)`;
  hourHand.style.transform   = `translateX(-50%) rotate(${hrDeg}deg)`;
  secondHand.style.transform = `translateX(-50%) rotate(${secDeg}deg)`;

  const m = Math.floor(totalMin);
  const s = Math.floor(totalSec % 60);
  const t = Math.floor((ms % 1000) / 100);
  readout.textContent =
    String(m).padStart(2, '0') + ':' +
    String(s).padStart(2, '0') + '.' + t;
}

function tick() {
  elapsed = Date.now() - startTime;
  updateDisplay(elapsed);
  raf = requestAnimationFrame(tick);
}

btnStart.addEventListener('click', () => {
  if (running) return;
  running = true;
  startTime = Date.now() - elapsed;
  raf = requestAnimationFrame(tick);
  btnStart.disabled = true;
  btnStop.disabled  = false;
  btnReset.disabled = true;
});

btnStop.addEventListener('click', () => {
  if (!running) return;
  running = false;
  cancelAnimationFrame(raf);
  btnStart.disabled = false;
  btnStop.disabled  = true;
  btnReset.disabled = false;
});

btnReset.addEventListener('click', () => {
  running = false;
  cancelAnimationFrame(raf);
  elapsed = 0;
  updateDisplay(0);
  btnStart.disabled = false;
  btnStop.disabled  = true;
  btnReset.disabled = true;
});

updateDisplay(0);
