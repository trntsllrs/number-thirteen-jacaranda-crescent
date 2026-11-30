import { GameClock } from './core/clock.js';
import { LoopManager } from './core/loopManager.js';
import { AustralianSoundscape } from './world/audioScape.js';
import { StreetRenderer } from './world/streetRenderer.js';
import { HOUSES } from './data/houses/index.js';
import { JournalUI } from './ui/journal.js';
import { DialogueUI } from './ui/dialogueBox.js';

const clock = new GameClock(5 * 60 + 30);
const loopManager = new LoopManager();
const soundscape = new AustralianSoundscape();
const canvas = document.getElementById('world-canvas');
const renderer = new StreetRenderer(canvas, HOUSES);

const journalUI = new JournalUI(loopManager);
const dialogueUI = new DialogueUI(() => journalUI.updateBadge());

const AMBIENT_EVENTS = {
  4: '04:00 AM — The council rubbish truck rumbles down Jacaranda Crescent, reversing beep echoing off corrugated roofs.',
  6: '06:00 AM — Magpies carol from the powerlines as golden dawn hits the Hills Hoists.',
  8: '08:00 AM — Kids pedal BMX bikes toward school; screen doors bang shut.',
  12: '12:00 PM — Warm midday sun; sprinklers tick softly across dry buffalo grass.',
  15: '03:15 PM — School’s out. Cicadas hum loudly in the purple jacarandas.',
  18: '06:00 PM — Clinking glass bottles on the evening milk run; dinner pans sizzle behind open windows.',
  20: '08:00 PM — Dusk settles over the bitumen. Headlights sweep the bend near No. 2...'
};

const clockTimeEl = document.getElementById('clock-time');
const clockPhaseEl = document.getElementById('clock-phase');
const loopCounterEl = document.getElementById('loop-counter');
const tickerEl = document.getElementById('ambient-ticker');
const hoveredHouseEl = document.getElementById('hovered-house');
const hoveredDetailEl = document.getElementById('hovered-detail');
const loopOverlay = document.getElementById('loop-overlay');

document.querySelectorAll('.speed-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    clock.setSpeed(parseFloat(btn.dataset.speed));
  });
});

const btnAudio = document.getElementById('btn-audio');
btnAudio.addEventListener('click', () => {
  const on = soundscape.toggle();
  btnAudio.textContent = on ? 'Sound: ON' : 'Sound: OFF';
});

document.getElementById('btn-focus-13').addEventListener('click', () => {
  renderer.focusOnHouse(13);
});

renderer.onWorldClick = (house) => {
  if (!house) return;
  const interaction = house.getInteraction({
    hour: clock.getHourFloat(),
    loopManager,
    clock
  });
  dialogueUI.open(house, interaction);
};

clock.onHourChange = (hour) => {
  if (AMBIENT_EVENTS[hour]) {
    tickerEl.textContent = AMBIENT_EVENTS[hour];
  }
};

document.getElementById('btn-next-loop').addEventListener('click', () => {
  loopManager.resetForNewLoop();
  clock.reset();
  clock.paused = false;
  loopCounterEl.textContent = `LOOP ${loopManager.loopCount}`;
  loopOverlay.classList.add('hidden');
  renderer.focusOnHouse(13);
});

let lastTimestamp = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - lastTimestamp) / 1000);
  lastTimestamp = now;

  clock.update(dt);
  const hour = clock.getHourFloat();

  renderer.update(dt, hour);
  renderer.render(hour);
  soundscape.update(clock.minutes, 0.5 + 0.3 * Math.sin(now * 0.0005));

  clockTimeEl.textContent = clock.formatTime();
  clockPhaseEl.textContent = clock.getPhaseLabel();

  if (renderer.hoveredHouse) {
    const h = renderer.hoveredHouse;
    const occ = h.occupants[0];
    const slot = occ
      ? occ.schedule.find((s) => hour >= s.startHour && hour < s.endHour) || occ.schedule[0]
      : null;
    hoveredHouseEl.textContent = h.name;
    hoveredDetailEl.textContent = slot
      ? `${occ.name}: ${slot.activity} — Click house to step inside or speak.`
      : 'Click to inspect this household.';
  }

  if (!loopManager.loopEnded && clock.minutes >= 20 * 60 + 14 && clock.minutes < 21 * 60) {
    loopManager.loopEnded = true;
    clock.paused = true;
    dialogueUI.close();

    const outcome = loopManager.evaluateEveningOutcome();
    document.getElementById('outcome-tag').textContent = outcome.saved
      ? 'TIMELINE SAVED • JACARANDA CRESCENT'
      : '08:14 PM • UNPREVENTED TRAGEDY';
    document.getElementById('outcome-title').textContent = outcome.title;
    document.getElementById('outcome-desc').textContent = outcome.description;
    document.getElementById('outcome-summary').textContent = outcome.detail;
    loopOverlay.classList.remove('hidden');
  }

  requestAnimationFrame(frame);
}

renderer.focusOnHouse(13);
requestAnimationFrame(frame);
