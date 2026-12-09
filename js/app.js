import { BY_ID, EXERCISES, MUSCLE_LABELS, PATTERN_LABELS } from './exercises.js';
import { DETAILS, EQUIP, LOAD_HINT, plateLoad, startWeight } from './details.js';
import { generateProgram, nutrition, candidates, e1rm, SCHEDULES } from './program.js';

// ── Хранилище ───────────────────────────────────────────────────
const KEY = 'gym.v1';
const blank = () => ({ profile: null, swaps: {}, history: [], bodyweight: [], session: null });
let S = load();
function load() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank(); }
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

// ── Утилиты ─────────────────────────────────────────────────────
const $ = sel => document.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtW = w => (w === '' || w == null || isNaN(w) ? '' : String(Math.round(w * 100) / 100));
const round05 = x => Math.round(x * 2) / 2;
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = iso => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const uid = () => Math.random().toString(36).slice(2, 10);

function program() { return generateProgram(S.profile, S.swaps); }
function currentWeight() { return S.bodyweight.length ? S.bodyweight[S.bodyweight.length - 1].w : S.profile.weight; }

// Неделя и разгрузка: 5 рабочих недель, 6-я — разгрузочная.
function cycleInfo() {
  const n = S.history.length;
  const week = Math.floor(n / S.profile.days) + 1;
  const inCycle = ((week - 1) % 6) + 1;
  return { week, inCycle, deload: inCycle === 6 };
}

function nextDayIndex() {
  if (!S.history.length) return 0;
  return (S.history[S.history.length - 1].dayIndex + 1) % S.profile.days;
}

// Последний результат по упражнению.
function lastEntry(exId) {
  for (let i = S.history.length - 1; i >= 0; i--) {
    const e = S.history[i].entries.find(x => x.exId === exId && x.sets.some(s => s.done));
    if (e) return { entry: e, date: S.history[i].date };
  }
  return null;
}

// Двойная прогрессия: пока не сделаны все подходы на верхней границе — добавляем повторы,
// как только сделаны — прибавляем вес.
function suggestion(plan) {
  const ex = BY_ID[plan.id];
  const last = lastEntry(plan.id);
  const { deload } = cycleInfo();
  if (!last) {
    const d = DETAILS[plan.id];
    if (d?.load === 'bw') return { w: 0, reps: plan.repMin, note: plan.id === 'pullup'
      ? 'Своим весом. Если не получается 5 раз — делай в гравитроне или замени на тягу верхнего блока.'
      : 'Своим весом. Когда легко делаешь верх диапазона — добавь блин/гантель.' };
    const sw = startWeight(plan.id, S.profile, currentWeight());
    if (sw) return { w: sw, reps: plan.repMin, note: `Первый раз: ориентир под тебя ≈ ${fmtW(sw)} кг. Сделай пробный подход: если ${plan.repMax}+ повторов даются легко — добавь вес, если не выходит ${plan.repMin} — убавь.` };
    return { w: '', reps: plan.repMax, note: 'Первый раз: подбери вес, с которым сделаешь верхнюю границу повторов с запасом 2 повтора.' };
  }
  const done = last.entry.sets.filter(s => s.done);
  const topW = Math.max(...done.map(s => +s.w || 0));
  const atTop = done.filter(s => (+s.w || 0) === topW);
  const allMax = atTop.length >= Math.min(plan.sets, done.length) && atTop.every(s => s.r >= plan.repMax) && done.length >= plan.sets;
  const failed = atTop.filter(s => s.r < plan.repMin).length >= Math.ceil(atTop.length / 2);
  if (deload) return { w: topW ? round05(topW * 0.85) : '', reps: plan.repMin, note: 'Разгрузочная неделя: вес −15%, меньше подходов, без отказа.' };
  if (topW === 0) return { w: '', reps: Math.min(plan.repMax, Math.max(...done.map(s => s.r)) + 1), note: 'Добавь 1 повтор в каждом подходе.' };
  if (allMax && ex.inc > 0) return { w: topW + ex.inc, reps: plan.repMin, note: `В прошлый раз все подходы на ${plan.repMax}. Вес +${ex.inc} кг 💪` };
  if (failed) return { w: topW, reps: plan.repMin, note: `Прошлый раз меньше ${plan.repMin} повт. Оставь вес и добери повторы.` };
  return { w: topW, reps: Math.min(plan.repMax, Math.max(...atTop.map(s => s.r)) + 1), note: 'Тот же вес, постарайся +1 повтор.' };
}

// ── Навигация ───────────────────────────────────────────────────
let tab = 'today';
let ui = { openTips: new Set(), progressEx: null, editing: false, swapFor: null, histOpen: null, libMuscle: 'all', libOpen: null };

function render() {
  const app = $('#app');
  if (!S.profile || ui.editing) { app.innerHTML = viewOnboarding(); $('#tabbar').hidden = true; return; }
  $('#tabbar').hidden = false;
  document.querySelectorAll('#tabbar button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  const views = { today: viewToday, program: viewProgram, library: viewLibrary, progress: viewProgress, food: viewFood, profile: viewProfile };
  app.innerHTML = (S.session && tab === 'today') ? viewSession() : views[tab]();
  if (tab === 'progress') drawCharts();
  renderTimer();
}

// ── Анкета ──────────────────────────────────────────────────────
function viewOnboarding() {
  const p = S.profile || { sex: 'male', age: '', height: '', weight: '', experience: 'beginner', days: 3, duration: 60, goal: 'bulk', lifestyle: 'sedentary', limits: [], priority: [] };
  const radio = (name, val, label, cur) => `<label class="chip"><input type="radio" name="${name}" value="${val}" ${String(cur) === String(val) ? 'checked' : ''}><span>${label}</span></label>`;
  const check = (name, val, label, cur) => `<label class="chip"><input type="checkbox" name="${name}" value="${val}" ${cur.includes(val) ? 'checked' : ''}><span>${label}</span></label>`;
  return `
  <header class="hero">
    <h1>${S.profile ? 'Изменить анкету' : 'Привет! 👋'}</h1>
    <p>${S.profile ? 'Программа пересчитается под новые данные. История тренировок сохранится.' : 'Ответь на несколько вопросов — я составлю программу на набор мышц и рассчитаю питание именно под тебя.'}</p>
  </header>
  <form id="onboard" class="card form">
    <label>Как тебя зовут<input name="name" value="${esc(p.name || '')}" placeholder="Имя" autocomplete="given-name"></label>
    <div class="field"><span>Пол</span><div class="chips">${radio('sex', 'male', 'Мужской', p.sex)}${radio('sex', 'female', 'Женский', p.sex)}</div></div>
    <div class="row3">
      <label>Возраст<input name="age" type="number" inputmode="numeric" min="14" max="80" required value="${p.age}"></label>
      <label>Рост, см<input name="height" type="number" inputmode="numeric" min="130" max="230" required value="${p.height}"></label>
      <label>Вес, кг<input name="weight" type="number" inputmode="decimal" step="0.1" min="35" max="250" required value="${p.weight}"></label>
    </div>
    <div class="field"><span>Цель</span><div class="chips">
      ${radio('goal', 'bulk', 'Набрать мышцы', p.goal)}${radio('goal', 'recomp', 'Мышцы без лишнего жира', p.goal)}${radio('goal', 'cut', 'Сжечь жир, сохранить мышцы', p.goal)}</div></div>
    <div class="field"><span>Опыт в зале</span><div class="chips">
      ${radio('experience', 'beginner', 'Новичок (до 6 мес)', p.experience)}${radio('experience', 'intermediate', '6 мес – 2 года', p.experience)}${radio('experience', 'advanced', 'Больше 2 лет', p.experience)}</div></div>
    <div class="field"><span>Сколько раз в неделю готов ходить</span><div class="chips">
      ${[2, 3, 4, 5, 6].map(d => radio('days', d, d, p.days)).join('')}</div></div>
    <div class="field"><span>Длительность тренировки</span><div class="chips">
      ${[45, 60, 75, 90].map(d => radio('duration', d, d + ' мин', p.duration)).join('')}</div></div>
    <div class="field"><span>Активность вне зала</span><div class="chips">
      ${radio('lifestyle', 'sedentary', 'Сидячая работа', p.lifestyle)}${radio('lifestyle', 'moderate', 'Хожу 7–10 тыс. шагов', p.lifestyle)}${radio('lifestyle', 'active', 'Физическая работа', p.lifestyle)}</div></div>
    <div class="field"><span>Есть проблемы с… <small>(уберу опасные упражнения)</small></span><div class="chips">
      ${check('limits', 'knee', 'Колени', p.limits)}${check('limits', 'back', 'Поясница', p.limits)}${check('limits', 'shoulder', 'Плечи', p.limits)}${check('limits', 'elbow', 'Локти', p.limits)}</div></div>
    <div class="field"><span>Что хочешь прокачать сильнее <small>(+1 подход)</small></span><div class="chips">
      ${Object.entries(MUSCLE_LABELS).map(([k, v]) => check('priority', k, v, p.priority)).join('')}</div></div>
    <button class="btn primary big" type="submit">${S.profile ? 'Сохранить' : 'Составить программу'}</button>
    ${S.profile ? '<button class="btn ghost" type="button" data-act="cancel-edit">Отмена</button>' : ''}
  </form>`;
}

function submitOnboarding(form) {
  const f = new FormData(form);
  const prev = S.profile;
  S.profile = {
    name: f.get('name').trim(), sex: f.get('sex'), age: +f.get('age'), height: +f.get('height'), weight: +f.get('weight'),
    goal: f.get('goal'), experience: f.get('experience'), days: +f.get('days'), duration: +f.get('duration'),
    lifestyle: f.get('lifestyle'), limits: f.getAll('limits'), priority: f.getAll('priority'),
    created: prev?.created || today(),
  };
  // Замены упражнений привязаны к слотам; при смене сплита они теряют смысл.
  if (!prev || prev.days !== S.profile.days || prev.experience !== S.profile.experience) S.swaps = {};
  if (!S.bodyweight.length || (prev && prev.weight !== S.profile.weight)) S.bodyweight.push({ date: today(), w: S.profile.weight });
  ui.editing = false; tab = prev ? 'program' : 'today';
  save(); render();
}

// ── Сегодня ─────────────────────────────────────────────────────
function viewToday() {
  const prog = program();
  const di = nextDayIndex();
  const day = prog.days[di];
  const { week, inCycle, deload } = cycleInfo();
  const thisWeek = S.history.filter(h => (Date.now() - new Date(h.date)) < 7 * 864e5).length;
  const minutes = day.exercises.reduce((m, e) => m + e.sets * (e.rest + 45) / 60, 8);
  return `
  <header class="hero">
    <h1>${S.profile.name ? esc(S.profile.name) + ', ' : ''}${greeting()}</h1>
    <p>Неделя ${week} · ${deload ? '<b class="warn">разгрузка</b>' : `блок ${inCycle}/5`} · за 7 дней: ${thisWeek} из ${S.profile.days}</p>
  </header>
  ${deload ? `<div class="card note">🧘 <b>Разгрузочная неделя.</b> Мышцы растут во время восстановления. Веса −15%, на 1–2 подхода меньше, никакого отказа. Со следующей недели — новые рекорды.</div>` : ''}
  <section class="card next">
    <div class="eyebrow">Следующая тренировка · ${di + 1} из ${prog.days.length}</div>
    <h2>${esc(day.name)}</h2>
    <p class="muted">${esc(day.focus)} · ~${Math.round(minutes / 5) * 5} мин</p>
    <ol class="exlist">
      ${day.exercises.map(e => {
        const s = suggestion(e);
        return `<li><span>${esc(BY_ID[e.id].name)}</span><span class="muted">${setsFor(e)}×${e.repMin}–${e.repMax}${s.w !== '' ? ` · ${fmtW(s.w)} кг` : ''}</span></li>`;
      }).join('')}
    </ol>
    <button class="btn primary big" data-act="start" data-day="${di}">Начать тренировку</button>
    <details class="other"><summary>Сделать другой день</summary>
      <div class="chips">${prog.days.map((d, i) => `<button class="chip-btn" data-act="start" data-day="${i}">${esc(d.name)}</button>`).join('')}</div>
    </details>
  </section>
  <section class="card">
    <h3>Как работает программа</h3>
    <ul class="rules">
      <li><b>Двойная прогрессия.</b> Работай в диапазоне повторов. Когда во всех подходах сделал верхнюю границу — приложение само прибавит вес.</li>
      <li><b>Запас 1–2 повтора.</b> Подход заканчивай, когда чувствуешь, что смог бы ещё 1–2 повтора с чистой техникой.</li>
      <li><b>Отдых по таймеру.</b> Отметь подход ✓ — запустится таймер отдыха.</li>
      <li><b>Сон 7–9 часов и белок каждый день</b> — без этого мышцы не растут. Смотри вкладку «Питание».</li>
    </ul>
  </section>`;
}
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'доброй ночи' : h < 12 ? 'доброе утро' : h < 18 ? 'добрый день' : 'добрый вечер';
}
function setsFor(plan) {
  return cycleInfo().deload ? Math.max(2, plan.sets - 1 - (plan.sets >= 4 ? 1 : 0)) : plan.sets;
}

// ── Тренировка ──────────────────────────────────────────────────
function startSession(di) {
  const day = program().days[di];
  S.session = {
    id: uid(), dayIndex: di, dayName: day.name, start: Date.now(),
    entries: day.exercises.map(plan => {
      const s = suggestion(plan);
      return { exId: plan.id, plan, note: s.note, sets: Array.from({ length: setsFor(plan) }, () => ({ w: s.w, r: s.reps, done: false })) };
    }),
  };
  save(); requestWakeLock(); render(); scrollTo(0, 0);
}

function viewSession() {
  const s = S.session;
  const doneSets = s.entries.reduce((n, e) => n + e.sets.filter(x => x.done).length, 0);
  const totalSets = s.entries.reduce((n, e) => n + e.sets.length, 0);
  return `
  <header class="hero session-head">
    <div><div class="eyebrow">Тренировка</div><h1>${esc(s.dayName)}</h1></div>
    <div class="elapsed" id="elapsed">${fmtTime((Date.now() - s.start) / 1000)}</div>
  </header>
  <div class="progressbar"><div style="width:${totalSets ? doneSets / totalSets * 100 : 0}%"></div></div>
  ${s.entries.map((e, ei) => {
    const ex = BY_ID[e.exId];
    const allDone = e.sets.every(x => x.done);
    const last = lastEntry(e.exId);
    const firstW = +e.sets[0].w;
    return `
    <section class="card exercise ${allDone ? 'complete' : ''}">
      <div class="ex-head">
        <div>
          <h3>${ei + 1}. ${esc(ex.name)}</h3>
          <div class="muted small">${e.plan.repMin}–${e.plan.repMax} ${ex.timed ? 'сек' : 'повт.'} · отдых ${fmtTime(e.plan.rest)}${last ? ` · прошлый раз: ${last.entry.sets.filter(x => x.done).map(x => `${fmtW(x.w) || 'св.'}×${x.r}`).join(', ')}` : ''}</div>
        </div>
        <button class="icon-btn" data-act="tip" data-ex="${ex.id}" aria-label="Техника">?</button>
      </div>
      ${exImg(ex.id)}
      ${equipLine(ex.id)}
      ${ui.openTips.has(ex.id) ? techBlock(ex.id) : ''}
      <p class="hint">${esc(e.note)}</p>
      ${DETAILS[ex.id]?.load === 'bar' ? `<p class="plates" data-plates="${ei}">${platesText(e.sets.find(x => !x.done)?.w ?? e.sets[0].w, ex.id)}</p>` : ''}
      ${e.plan.main && firstW > 20 ? `<p class="warmup">Разминка: ${[[0.5, 8], [0.7, 4], [0.85, 2]].map(([k, r]) => `${fmtW(round05(firstW * k))}×${r}`).join(' → ')}</p>` : ''}
      <div class="sets">
        <div class="set-row head"><span>#</span><span>кг</span><span>${ex.timed ? 'сек' : 'повт'}</span><span></span></div>
        ${e.sets.map((st, si) => `
        <div class="set-row ${st.done ? 'done' : ''}">
          <span class="num">${si + 1}</span>
          <input type="number" inputmode="decimal" step="0.5" min="0" placeholder="—" value="${fmtW(st.w)}" data-field="w" data-e="${ei}" data-s="${si}">
          <input type="number" inputmode="numeric" min="0" value="${st.r}" data-field="r" data-e="${ei}" data-s="${si}">
          <button class="check" data-act="set-done" data-e="${ei}" data-s="${si}" aria-label="Подход выполнен">${st.done ? '✓' : ''}</button>
        </div>`).join('')}
      </div>
      <div class="ex-actions">
        <button class="btn ghost small" data-act="add-set" data-e="${ei}">+ подход</button>
        ${e.sets.length > 1 ? `<button class="btn ghost small" data-act="rm-set" data-e="${ei}">− подход</button>` : ''}
      </div>
    </section>`;
  }).join('')}
  <button class="btn primary big" data-act="finish">Завершить тренировку</button>
  <button class="btn ghost danger" data-act="cancel-session">Отменить тренировку</button>`;
}

function finishSession() {
  const s = S.session;
  const entries = s.entries.map(e => ({ exId: e.exId, sets: e.sets.filter(x => x.done).map(x => ({ w: +x.w || 0, r: +x.r || 0, done: true })) })).filter(e => e.sets.length);
  if (!entries.length) { if (!confirm('Ни один подход не отмечен. Всё равно завершить без сохранения?')) return; S.session = null; save(); stopTimer(); render(); return; }
  const prs = entries.filter(e => {
    const best = bestE1rm(e.exId);
    const now = Math.max(...e.sets.map(x => e1rm(x.w, x.r)));
    return best > 0 && now > best;
  }).map(e => BY_ID[e.exId].name);
  S.history.push({ id: s.id, date: new Date().toISOString(), dayIndex: s.dayIndex, dayName: s.dayName, duration: Math.round((Date.now() - s.start) / 60000), entries });
  S.session = null; save(); stopTimer(); releaseWakeLock();
  toast(prs.length ? `🏆 Новый рекорд: ${prs.join(', ')}` : '🔥 Тренировка сохранена!');
  tab = 'today'; render(); scrollTo(0, 0);
}

function bestE1rm(exId) {
  let best = 0;
  for (const h of S.history) for (const e of h.entries) if (e.exId === exId) for (const s of e.sets) best = Math.max(best, e1rm(s.w, s.r));
  return best;
}

// ── Таймер отдыха ───────────────────────────────────────────────
let timer = null; // { end, total }
let tick = null;
function startTimer(sec) {
  timer = { end: Date.now() + sec * 1000, total: sec, beeped: false };
  if (!tick) tick = setInterval(onTick, 250);
  renderTimer();
}
function stopTimer() { timer = null; renderTimer(); }
function onTick() {
  const el = $('#elapsed');
  if (el && S.session) el.textContent = fmtTime((Date.now() - S.session.start) / 1000);
  if (timer && !timer.beeped && Date.now() >= timer.end) { timer.beeped = true; alarm(); }
  if (timer && Date.now() > timer.end + 30000) timer = null;
  if (!timer && !S.session) { clearInterval(tick); tick = null; }
  renderTimer();
}
function renderTimer() {
  const bar = $('#timer');
  if (!timer) { bar.hidden = true; return; }
  const left = Math.ceil((timer.end - Date.now()) / 1000);
  bar.hidden = false;
  bar.classList.toggle('over', left <= 0);
  $('#timer-text').textContent = left > 0 ? fmtTime(left) : 'Подход! 💥';
  $('#timer-fill').style.width = `${Math.max(0, Math.min(100, left / timer.total * 100))}%`;
}
let audio;
function alarm() {
  navigator.vibrate?.([300, 150, 300]);
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach(t => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(0.25, audio.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + t + 0.2);
      o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.2);
    });
  } catch { /* звук недоступен */ }
}
function unlockAudio() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* */ }
}

let wakeLock = null;
async function requestWakeLock() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* */ } }
function releaseWakeLock() { wakeLock?.release?.(); wakeLock = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.session) requestWakeLock(); });

// ── Программа ───────────────────────────────────────────────────
function viewProgram() {
  const prog = program();
  return `
  <header class="hero"><h1>Твоя программа</h1>
    <p>${esc(prog.split)} · ${S.profile.days} дн/нед (${SCHEDULES[S.profile.days].join(', ')}) · ${S.profile.duration} мин</p></header>
  ${prog.days.map((d, di) => `
  <section class="card">
    <div class="eyebrow">День ${di + 1} · ${d.weekday}</div>
    <h2>${esc(d.name)}</h2><p class="muted">${esc(d.focus)}</p>
    ${d.exercises.map(e => {
      const ex = BY_ID[e.id];
      const key = `${di}:${e.slot}`;
      return `
      <div class="prog-ex">
        <div class="prog-line">
          ${exThumb(ex.id)}
          <div class="grow"><b>${esc(ex.name)}</b>${e.main ? ' <span class="tag">основное</span>' : ''}<div class="muted small">${e.sets} × ${e.repMin}–${e.repMax}${ex.timed ? ' сек' : ''} · отдых ${fmtTime(e.rest)}${weightLabel(e)}</div>
          <div class="muted small">${esc(equipShort(ex.id))}</div></div>
          <div class="prog-btns">
            <button class="icon-btn" data-act="tip" data-ex="${ex.id}" aria-label="Техника">?</button>
            <button class="icon-btn" data-act="swap" data-key="${key}" aria-label="Заменить">⇄</button>
          </div>
        </div>
        ${ui.openTips.has(ex.id) ? exImg(ex.id) + techBlock(ex.id) : ''}
        ${ui.swapFor === key ? `<div class="swap"><div class="small muted">Заменить на (${PATTERN_LABELS[e.pattern]}):</div><div class="chips">${
          candidates(e.pattern, S.profile).filter(c => c.id !== e.id).map(c => `<button class="chip-btn" data-act="do-swap" data-key="${key}" data-ex="${c.id}">${esc(c.name)}</button>`).join('') || '<span class="muted small">Нет безопасных альтернатив</span>'
        }</div></div>` : ''}
      </div>`;
    }).join('')}
  </section>`).join('')}
  ${Object.keys(S.swaps).length ? '<button class="btn ghost" data-act="reset-swaps">Вернуть исходные упражнения</button>' : ''}
  <section class="card note small">
    Каждые 5 недель — неделя разгрузки (приложение предупредит само). Если упражнение вызывает боль в суставах — замени его кнопкой ⇄.
  </section>`;
}

// ── Картинки, снаряды, веса ─────────────────────────────────────
function exImg(id) {
  return `<div class="eximg" role="img" aria-label="${esc(BY_ID[id].name)}: старт и финиш движения">
    <img src="img/ex/${id}-0.jpg" alt="" loading="lazy"><img src="img/ex/${id}-1.jpg" alt="" loading="lazy" class="b"></div>`;
}
function exThumb(id) {
  return `<div class="exthumb"><img src="img/ex/${id}-0.jpg" alt="" loading="lazy"><img src="img/ex/${id}-1.jpg" alt="" loading="lazy" class="b"></div>`;
}
function equipShort(id) {
  return (DETAILS[id]?.equip || []).filter(k => k !== 'belt' && k !== 'plate').map(k => EQUIP[k].split(' (')[0].split(' + ')[0]).join(' · ');
}
function equipLine(id) {
  return `<div class="equip">${(DETAILS[id]?.equip || []).map(k => `<span>${esc(EQUIP[k])}</span>`).join('')}</div>`;
}
function techBlock(id) {
  const ex = BY_ID[id], d = DETAILS[id];
  return `<div class="tip"><b>Техника.</b> ${esc(ex.tip)}
    ${d?.m?.length ? `<div class="mistakes"><b>Частые ошибки:</b><ul>${d.m.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    ${d ? `<div class="muted small">${esc(LOAD_HINT[d.load])}</div>` : ''}</div>`;
}
function platesText(w, id) {
  w = +w;
  const bar = id === 'preacher' || id === 'skull' ? 10 : 20;
  if (!w) return '';
  if (w <= bar) return `Пустой гриф (${bar} кг)${w < bar ? ' — или возьми лёгкий/EZ-гриф' : ''}`;
  const pl = plateLoad(w, bar);
  return `🏋️ На каждую сторону: <b>${pl.plates.join(' + ')}</b> кг${pl.rest ? ` <span class="muted">(+${pl.rest} не набрать)</span>` : ''}`;
}
function weightLabel(plan) {
  const d = DETAILS[plan.id];
  if (d?.load === 'bw') return ' · свой вес';
  const last = lastEntry(plan.id);
  if (last) { const s = suggestion(plan); return s.w !== '' ? ` · ${fmtW(s.w)} кг` : ''; }
  const sw = startWeight(plan.id, S.profile, currentWeight());
  return sw ? ` · старт ≈${fmtW(sw)} кг${d.load === 'hand' ? ' (гантель)' : ''}` : '';
}

// ── Справочник упражнений ──────────────────────────────────────
function viewLibrary() {
  const prog = program();
  const inProg = new Set(prog.days.flatMap(d => d.exercises.map(e => e.id)));
  const lim = S.profile.limits || [];
  const LIM = { knee: 'колени', back: 'поясница', shoulder: 'плечи', elbow: 'локти' };
  const list = EXERCISES.filter(e => ui.libMuscle === 'all' || e.muscles.includes(ui.libMuscle));
  return `
  <header class="hero"><h1>Упражнения</h1><p>${EXERCISES.length} упражнений: фото, снаряды, вес для тебя и техника.</p></header>
  <div class="chips scroll">
    <button class="chip-btn ${ui.libMuscle === 'all' ? 'on' : ''}" data-act="lib-muscle" data-m="all">Все</button>
    ${Object.entries(MUSCLE_LABELS).map(([k, v]) => `<button class="chip-btn ${ui.libMuscle === k ? 'on' : ''}" data-act="lib-muscle" data-m="${k}">${v}</button>`).join('')}
  </div>
  ${list.map(ex => {
    const d = DETAILS[ex.id];
    const bad = ex.avoid.filter(a => lim.includes(a));
    const sw = startWeight(ex.id, S.profile, currentWeight());
    const open = ui.libOpen === ex.id;
    return `
    <section class="card lib ${open ? 'open' : ''}">
      <button class="lib-head" data-act="lib-open" data-ex="${ex.id}">
        ${exThumb(ex.id)}
        <div class="grow">
          <b>${esc(ex.name)}</b>
          <div class="muted small">${ex.muscles.map(m => MUSCLE_LABELS[m]).join(', ')} · ${ex.type === 'compound' ? 'базовое' : 'изолирующее'}</div>
          <div class="small">${inProg.has(ex.id) ? '<span class="ok">✓ в твоей программе</span>' : ''}${bad.length ? `<span class="warn">⚠ не рекомендуется: ${bad.map(b => LIM[b]).join(', ')}</span>` : ''}</div>
        </div>
      </button>
      ${open ? `
        ${exImg(ex.id)}
        <h4>Что нужно</h4>${equipLine(ex.id)}
        <h4>Вес для тебя</h4>
        <p>${d.load === 'bw' ? 'Собственный вес. Добавляй отягощение, когда легко делаешь верх диапазона.' : sw ? `Стартовый ориентир: <b>${fmtW(sw)} кг</b>${d.load === 'hand' ? ' (каждая гантель)' : ''} на 8–12 повторов.${d.load === 'bar' && sw > 20 ? `<br><span class="small">${platesText(sw, ex.id)}</span>` : ''}` : '—'}
        ${bestE1rm(ex.id) ? `<br><span class="small muted">Твой расчётный максимум: ${fmtW(Math.round(bestE1rm(ex.id)))} кг</span>` : ''}</p>
        ${techBlock(ex.id)}` : ''}
    </section>`;
  }).join('')}
  <p class="muted small center">Фото: Free Exercise DB (public domain).</p>`;
}

// ── Прогресс ────────────────────────────────────────────────────
function viewProgress() {
  const exIds = [...new Set(S.history.flatMap(h => h.entries.map(e => e.exId)))];
  if (!ui.progressEx || !exIds.includes(ui.progressEx)) ui.progressEx = exIds[0] || null;
  const totalVol = S.history.reduce((v, h) => v + h.entries.reduce((a, e) => a + e.sets.reduce((b, s) => b + s.w * s.r, 0), 0), 0);
  const startW = S.bodyweight[0]?.w ?? S.profile.weight;
  const diff = currentWeight() - startW;
  return `
  <header class="hero"><h1>Прогресс</h1></header>
  <div class="stats">
    <div class="stat"><b>${S.history.length}</b><span>тренировок</span></div>
    <div class="stat"><b>${(totalVol / 1000).toFixed(1)} т</b><span>поднято</span></div>
    <div class="stat"><b>${diff >= 0 ? '+' : ''}${diff.toFixed(1)}</b><span>кг веса тела</span></div>
  </div>
  <section class="card">
    <h3>Вес тела</h3>
    <form id="bw" class="inline-form">
      <input name="w" type="number" inputmode="decimal" step="0.1" min="30" max="300" placeholder="${fmtW(currentWeight())}" required>
      <button class="btn primary">Записать</button>
    </form>
    <p class="muted small">Взвешивайся утром натощак 1–2 раза в неделю.</p>
    <div class="chart" id="bw-chart"></div>
  </section>
  <section class="card">
    <h3>Силовые</h3>
    ${exIds.length ? `<select id="ex-select">${exIds.map(id => `<option value="${id}" ${id === ui.progressEx ? 'selected' : ''}>${esc(BY_ID[id]?.name || id)}</option>`).join('')}</select>
    <p class="muted small">Расчётный максимум на 1 повтор (по формуле Эпли) — растёт, когда ты прибавляешь вес или повторы.</p>
    <div class="chart" id="ex-chart"></div>` : '<p class="muted">Здесь появятся графики после первой тренировки.</p>'}
  </section>
  <section class="card">
    <h3>История</h3>
    ${S.history.length ? [...S.history].reverse().map(h => `
      <div class="hist">
        <button class="hist-head" data-act="hist" data-id="${h.id}"><span><b>${esc(h.dayName)}</b> · ${fmtDate(h.date)}</span><span class="muted small">${h.duration} мин</span></button>
        ${ui.histOpen === h.id ? `<div class="hist-body">${h.entries.map(e => `<div><b>${esc(BY_ID[e.exId]?.name || e.exId)}</b>: ${e.sets.map(s => `${fmtW(s.w) || 'св.'}×${s.r}`).join(', ')}</div>`).join('')}
          <button class="btn ghost danger small" data-act="del-hist" data-id="${h.id}">Удалить запись</button></div>` : ''}
      </div>`).join('') : '<p class="muted">Пока пусто.</p>'}
  </section>`;
}

function drawCharts() {
  const bw = $('#bw-chart');
  if (bw) bw.innerHTML = lineChart(S.bodyweight.map(p => ({ x: new Date(p.date).getTime(), y: p.w })), 'кг');
  const ec = $('#ex-chart');
  if (ec && ui.progressEx) {
    const pts = S.history.map(h => {
      const e = h.entries.find(x => x.exId === ui.progressEx);
      return e ? { x: new Date(h.date).getTime(), y: Math.round(Math.max(...e.sets.map(s => e1rm(s.w, s.r))) * 10) / 10 } : null;
    }).filter(p => p && p.y > 0);
    ec.innerHTML = pts.length ? lineChart(pts, 'кг') : '<p class="muted small">Нет данных с весом.</p>';
  }
}

function lineChart(pts, unit) {
  if (!pts.length) return '<p class="muted small">Нет данных.</p>';
  const W = 320, H = 140, P = { l: 36, r: 10, t: 12, b: 22 };
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) { x0 -= 864e5; x1 += 864e5; }
  let y0 = Math.min(...ys), y1 = Math.max(...ys); const pad = Math.max(1, (y1 - y0) * 0.15); y0 -= pad; y1 += pad;
  const X = x => P.l + (x - x0) / (x1 - x0) * (W - P.l - P.r);
  const Y = y => H - P.b - (y - y0) / (y1 - y0) * (H - P.t - P.b);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  const ticks = [y0 + pad, (y0 + y1) / 2, y1 - pad];
  const last = pts[pts.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="График">
    ${ticks.map(t => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(t)}" y2="${Y(t)}" class="grid"/><text x="${P.l - 6}" y="${Y(t) + 4}" text-anchor="end" class="axis">${Math.round(t)}</text>`).join('')}
    <text x="${P.l}" y="${H - 6}" class="axis">${fmtDate(new Date(x0).toISOString())}</text>
    <text x="${W - P.r}" y="${H - 6}" text-anchor="end" class="axis">${fmtDate(new Date(x1).toISOString())}</text>
    <path d="${d}" class="line"/>
    ${pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3" class="dot"/>`).join('')}
    <text x="${X(last.x)}" y="${Y(last.y) - 8}" text-anchor="end" class="val">${fmtW(last.y)} ${unit}</text>
  </svg>`;
}

// ── Питание ─────────────────────────────────────────────────────
function viewFood() {
  const n = nutrition(S.profile, currentWeight());
  const goalText = { bulk: 'набор мышечной массы', recomp: 'рекомпозиция', cut: 'сушка с сохранением мышц' }[S.profile.goal];
  const pct = (g, k) => Math.round(g * k / n.kcal * 100);
  const bulkWarn = S.profile.goal === 'bulk' && n.bmi >= 27
    ? `<div class="card note">При ИМТ ${n.bmi.toFixed(1)} выгоднее режим «Мышцы без лишнего жира» — так меньше жира наберётся вместе с мышцами. Поменять можно в Профиле.</div>` : '';
  return `
  <header class="hero"><h1>Питание</h1><p>Цель: ${goalText} · вес ${fmtW(currentWeight())} кг</p></header>
  ${bulkWarn}
  <section class="card center">
    <div class="eyebrow">В день</div>
    <div class="kcal">${n.kcal}<small> ккал</small></div>
    <div class="macros">
      <div class="macro p"><b>${n.protein} г</b><span>белки</span><i style="width:${pct(n.protein, 4)}%"></i></div>
      <div class="macro f"><b>${n.fat} г</b><span>жиры</span><i style="width:${pct(n.fat, 9)}%"></i></div>
      <div class="macro c"><b>${n.carbs} г</b><span>углеводы</span><i style="width:${pct(n.carbs, 4)}%"></i></div>
    </div>
    <p class="muted small">Вода: ~${n.water.toFixed(1)} л · ожидаемое изменение веса: ${n.monthly} в месяц</p>
  </section>
  <section class="card">
    <h3>Как пользоваться</h3>
    <ul class="rules">
      <li><b>Белок — главное.</b> ${n.protein} г ≈ ${Math.ceil(n.protein / 30)} приёмов по 30 г: курица/индейка 150 г, творог 200 г, 4–5 яиц, рыба 150 г, порция протеина.</li>
      <li><b>Следи за весом, не за цифрой.</b> ${S.profile.goal === 'bulk' ? 'Если 2 недели вес стоит — добавь 200 ккал (≈50 г углеводов). Если растёт быстрее 1 кг/мес у не-новичка — убери 150 ккал.' : S.profile.goal === 'cut' ? 'Если 2 недели вес не уходит — убери 150–200 ккал. Сила в зале падать не должна.' : 'Если вес растёт — убери 150 ккал, если падает — добавь.'}</li>
      <li><b>До тренировки</b> (за 1.5–2 ч): углеводы + белок — рис/гречка/овсянка + мясо или творог.</li>
      <li><b>После</b>: в течение пары часов полноценный приём пищи с белком.</li>
      <li><b>Креатин моногидрат 3–5 г в день</b> — самая изученная и эффективная добавка для силы и массы. Остальное необязательно.</li>
      <li><b>Сон 7–9 часов.</b> Мышцы растут во время отдыха.</li>
    </ul>
    <p class="muted small">Расчёт: основной обмен ${n.bmr} ккал (Миффлин–Сан Жеор), с активностью ${n.tdee} ккал. ИМТ ${n.bmi.toFixed(1)}. Это ориентир, корректируй по весу.</p>
  </section>`;
}

// ── Профиль ─────────────────────────────────────────────────────
function viewProfile() {
  const p = S.profile;
  const L = {
    experience: { beginner: 'Новичок', intermediate: 'Средний', advanced: 'Опытный' }[p.experience],
    goal: { bulk: 'Набор мышц', recomp: 'Рекомпозиция', cut: 'Сушка' }[p.goal],
    limits: { knee: 'колени', back: 'поясница', shoulder: 'плечи', elbow: 'локти' },
  };
  return `
  <header class="hero"><h1>${esc(p.name || 'Профиль')}</h1>
    <p>${p.sex === 'male' ? 'Муж' : 'Жен'} · ${p.age} лет · ${p.height} см · ${fmtW(currentWeight())} кг</p></header>
  <section class="card">
    <dl class="kv">
      <dt>Цель</dt><dd>${L.goal}</dd>
      <dt>Опыт</dt><dd>${L.experience}</dd>
      <dt>Тренировки</dt><dd>${p.days} × ${p.duration} мин</dd>
      <dt>Ограничения</dt><dd>${p.limits.map(l => L.limits[l]).join(', ') || 'нет'}</dd>
      <dt>Приоритет</dt><dd>${p.priority.map(m => MUSCLE_LABELS[m]).join(', ') || 'равномерно'}</dd>
    </dl>
    <button class="btn primary" data-act="edit">Изменить анкету</button>
  </section>
  <section class="card">
    <h3>Данные</h3>
    <p class="muted small">Всё хранится только на этом устройстве. Делай резервную копию, чтобы не потерять историю.</p>
    <div class="btn-row">
      <button class="btn ghost" data-act="export">Скачать копию</button>
      <label class="btn ghost">Загрузить копию<input type="file" accept="application/json" id="import" hidden></label>
    </div>
    <button class="btn ghost danger" data-act="reset">Удалить все данные</button>
  </section>
  <p class="muted small center">Перед началом тренировок при хронических заболеваниях проконсультируйся с врачом.</p>`;
}

// ── События ─────────────────────────────────────────────────────
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act], #tabbar button');
  if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; ui.swapFor = null; render(); scrollTo(0, 0); return; }
  const act = t.dataset.act;
  const sess = S.session;
  switch (act) {
    case 'start':
      if (sess && !confirm('Уже идёт тренировка. Начать заново?')) return;
      unlockAudio(); startSession(+t.dataset.day); break;
    case 'tip': {
      const id = t.dataset.ex; ui.openTips.has(id) ? ui.openTips.delete(id) : ui.openTips.add(id); render(); break;
    }
    case 'set-done': {
      unlockAudio();
      const st = sess.entries[+t.dataset.e].sets[+t.dataset.s];
      st.done = !st.done;
      if (st.done) {
        // Переносим вес/повторы в следующий незаполненный подход.
        const next = sess.entries[+t.dataset.e].sets[+t.dataset.s + 1];
        if (next && !next.done && (next.w === '' || next.w == null)) next.w = st.w;
        startTimer(sess.entries[+t.dataset.e].plan.rest);
      }
      save(); render(); break;
    }
    case 'add-set': {
      const sets = sess.entries[+t.dataset.e].sets; const l = sets[sets.length - 1];
      sets.push({ w: l.w, r: l.r, done: false }); save(); render(); break;
    }
    case 'rm-set': sess.entries[+t.dataset.e].sets.pop(); save(); render(); break;
    case 'finish': finishSession(); break;
    case 'cancel-session':
      if (confirm('Отменить тренировку? Отмеченные подходы не сохранятся.')) { S.session = null; save(); stopTimer(); releaseWakeLock(); render(); }
      break;
    case 'timer-add': if (timer) { timer.end += 15000; timer.total += 15; timer.beeped = false; renderTimer(); } break;
    case 'timer-skip': stopTimer(); break;
    case 'swap': ui.swapFor = ui.swapFor === t.dataset.key ? null : t.dataset.key; render(); break;
    case 'do-swap': S.swaps[t.dataset.key] = t.dataset.ex; ui.swapFor = null; save(); render(); break;
    case 'reset-swaps': S.swaps = {}; save(); render(); break;
    case 'hist': ui.histOpen = ui.histOpen === t.dataset.id ? null : t.dataset.id; render(); break;
    case 'del-hist':
      if (confirm('Удалить эту тренировку из истории?')) { S.history = S.history.filter(h => h.id !== t.dataset.id); save(); render(); }
      break;
    case 'lib-muscle': ui.libMuscle = t.dataset.m; ui.libOpen = null; render(); break;
    case 'lib-open': ui.libOpen = ui.libOpen === t.dataset.ex ? null : t.dataset.ex; render(); break;
    case 'edit': ui.editing = true; render(); scrollTo(0, 0); break;
    case 'cancel-edit': ui.editing = false; render(); break;
    case 'export': exportData(); break;
    case 'reset':
      if (confirm('Удалить профиль, программу и всю историю? Это необратимо.')) { S = blank(); save(); tab = 'today'; render(); }
      break;
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.field && S.session) {
    const st = S.session.entries[+t.dataset.e].sets[+t.dataset.s];
    st[t.dataset.field] = t.value === '' ? '' : +t.value;
    save();
    const pl = document.querySelector(`[data-plates="${t.dataset.e}"]`);
    if (pl && t.dataset.field === 'w') pl.innerHTML = platesText(st.w, S.session.entries[+t.dataset.e].exId);
  }
});

document.addEventListener('change', e => {
  if (e.target.id === 'ex-select') { ui.progressEx = e.target.value; render(); }
  if (e.target.id === 'import') importData(e.target.files[0]);
});

document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'onboard') submitOnboarding(e.target);
  if (e.target.id === 'bw') {
    const w = +new FormData(e.target).get('w');
    if (w > 0) {
      const last = S.bodyweight[S.bodyweight.length - 1];
      if (last && last.date === today()) last.w = w; else S.bodyweight.push({ date: today(), w });
      save(); toast('Вес записан'); render();
    }
  }
});

function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `gym-backup-${today()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function importData(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data.profile || !Array.isArray(data.history)) throw new Error('bad');
    if (!confirm(`Загрузить копию (${data.history.length} тренировок)? Текущие данные будут заменены.`)) return;
    S = { ...blank(), ...data }; save(); toast('Данные восстановлены'); render();
  } catch { alert('Не удалось прочитать файл резервной копии.'); }
}

let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3000);
}

// ── Старт ───────────────────────────────────────────────────────
render();
if (S.session) { requestWakeLock(); tick = setInterval(onTick, 250); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
