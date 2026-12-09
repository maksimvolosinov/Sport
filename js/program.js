import { EXERCISES, BY_ID } from './exercises.js';

// Шаблоны тренировочных дней. r — приоритет слота (чем меньше, тем важнее):
// при короткой тренировке остаются слоты с наименьшим r, порядок выполнения сохраняется.
// v — номер варианта, чтобы в разные дни одного паттерна были разные упражнения.
const T = {
  fbA: { name: 'Всё тело A', focus: 'Присед · жим лёжа · вертикальная тяга', slots: [
    { p: 'squat', r: 1 }, { p: 'hpush', r: 2 }, { p: 'vpull', r: 3 }, { p: 'hamiso', r: 5 },
    { p: 'lateral', r: 4 }, { p: 'biceps', r: 6 }, { p: 'triceps', r: 7 }, { p: 'abs', r: 8 }] },
  fbB: { name: 'Всё тело B', focus: 'Тяга от таза · жим вверх · горизонтальная тяга', slots: [
    { p: 'hinge', r: 1 }, { p: 'vpush', r: 3 }, { p: 'hpull', r: 2 }, { p: 'ipush', r: 4 },
    { p: 'lunge', r: 5 }, { p: 'reardelt', r: 7 }, { p: 'triceps', v: 1, r: 6 }, { p: 'calf', r: 8 }] },
  fbC: { name: 'Всё тело C', focus: 'Ноги · наклонный жим · спина', slots: [
    { p: 'squat', v: 1, r: 1 }, { p: 'ipush', v: 1, r: 2 }, { p: 'vpull', v: 1, r: 3 }, { p: 'hinge', v: 2, r: 4 },
    { p: 'lateral', v: 1, r: 5 }, { p: 'biceps', v: 1, r: 6 }, { p: 'chestiso', r: 8 }, { p: 'abs', v: 1, r: 7 }] },

  upA: { name: 'Верх A', focus: 'Грудь · спина · плечи · руки', slots: [
    { p: 'hpush', r: 1 }, { p: 'hpull', r: 2 }, { p: 'vpush', r: 3 }, { p: 'vpull', r: 4 },
    { p: 'lateral', r: 5 }, { p: 'biceps', r: 6 }, { p: 'triceps', r: 7 }, { p: 'reardelt', r: 8 }] },
  loA: { name: 'Низ A', focus: 'Квадрицепсы · задняя поверхность · икры', slots: [
    { p: 'squat', r: 1 }, { p: 'hinge', r: 2 }, { p: 'quadiso', r: 4 }, { p: 'hamiso', r: 3 },
    { p: 'calf', r: 5 }, { p: 'abs', r: 6 }, { p: 'lunge', r: 7 }] },
  upB: { name: 'Верх B', focus: 'Наклонный жим · ширина спины · руки', slots: [
    { p: 'ipush', r: 1 }, { p: 'vpull', v: 1, r: 2 }, { p: 'hpull', v: 1, r: 3 }, { p: 'chestiso', r: 6 },
    { p: 'lateral', v: 1, r: 4 }, { p: 'triceps', v: 1, r: 5 }, { p: 'biceps', v: 1, r: 7 }, { p: 'reardelt', v: 1, r: 8 }] },
  loB: { name: 'Низ B', focus: 'Таз · ягодицы · квадрицепсы', slots: [
    { p: 'hinge', v: 1, r: 1 }, { p: 'squat', v: 1, r: 2 }, { p: 'lunge', r: 4 }, { p: 'hamiso', v: 1, r: 3 },
    { p: 'calf', v: 1, r: 5 }, { p: 'abs', v: 1, r: 6 }, { p: 'quadiso', r: 7 }] },

  push: { name: 'Жимы', focus: 'Грудь · плечи · трицепс', slots: [
    { p: 'hpush', r: 1 }, { p: 'vpush', r: 2 }, { p: 'ipush', r: 3 }, { p: 'lateral', r: 4 },
    { p: 'chestiso', r: 6 }, { p: 'triceps', r: 5 }, { p: 'triceps', v: 1, r: 7 }, { p: 'lateral', v: 1, r: 8 }] },
  pull: { name: 'Тяги', focus: 'Спина · задняя дельта · бицепс', slots: [
    { p: 'vpull', r: 1 }, { p: 'hpull', r: 2 }, { p: 'hpull', v: 1, r: 3 }, { p: 'reardelt', r: 4 },
    { p: 'biceps', r: 5 }, { p: 'biceps', v: 1, r: 6 }, { p: 'vpull', v: 1, r: 7 }, { p: 'abs', r: 8 }] },
  legs: { name: 'Ноги', focus: 'Квадрицепсы · бицепс бедра · ягодицы · икры', slots: [
    { p: 'squat', r: 1 }, { p: 'hinge', r: 2 }, { p: 'lunge', r: 5 }, { p: 'hamiso', r: 3 },
    { p: 'quadiso', r: 4 }, { p: 'calf', r: 6 }, { p: 'abs', r: 7 }] },
};

const pick = (key, suffix) => ({ ...T[key], name: T[key].name + (suffix || ''), key });

function splitFor(days, exp) {
  switch (days) {
    case 2: return { name: 'Фулбоди 2×', days: [pick('fbA'), pick('fbB')] };
    case 3: return exp === 'advanced'
      ? { name: 'Жимы / Тяги / Ноги', days: [pick('push'), pick('pull'), pick('legs')] }
      : { name: 'Фулбоди 3×', days: [pick('fbA'), pick('fbB'), pick('fbC')] };
    case 4: return { name: 'Верх / Низ', days: [pick('upA'), pick('loA'), pick('upB'), pick('loB')] };
    case 5: return { name: 'Верх / Низ + Жимы / Тяги / Ноги', days: [pick('upA'), pick('loA'), pick('push'), pick('pull'), pick('legs')] };
    default: return { name: 'Жимы / Тяги / Ноги ×2', days: [pick('push', ' 1'), pick('pull', ' 1'), pick('legs', ' 1'), withVariant(pick('push', ' 2')), withVariant(pick('pull', ' 2')), withVariant(pick('legs', ' 2'))] };
  }
}

// Во второй половине недели при 6 днях берём альтернативные упражнения.
function withVariant(day) {
  return { ...day, slots: day.slots.map(s => ({ ...s, v: (s.v || 0) + 1 })) };
}

export const SCHEDULES = {
  2: ['Пн', 'Чт'], 3: ['Пн', 'Ср', 'Пт'], 4: ['Пн', 'Вт', 'Чт', 'Пт'],
  5: ['Пн', 'Вт', 'Ср', 'Пт', 'Сб'], 6: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
};

export function candidates(pattern, profile) {
  const lim = profile.limits || [];
  let list = EXERCISES.filter(e => e.pattern === pattern && !e.avoid.some(a => lim.includes(a)));
  if (!list.length) list = EXERCISES.filter(e => e.pattern === pattern && e.avoid.length === 0);
  if (profile.experience === 'beginner') list = [...list.filter(e => e.easy), ...list.filter(e => !e.easy)];
  return list;
}

const EX_COUNT = { 45: 5, 60: 6, 75: 7, 90: 8 };
const HIGH_REP = ['lateral', 'calf', 'abs', 'reardelt'];

function dosage(ex, isMain, profile) {
  const exp = profile.experience;
  let sets, repMin, repMax, rest;
  if (ex.type === 'compound' && isMain) {
    [sets, repMin, repMax] = { beginner: [3, 6, 10], intermediate: [4, 5, 8], advanced: [4, 4, 6] }[exp];
    rest = exp === 'beginner' ? 150 : 180;
  } else if (ex.type === 'compound') {
    [sets, repMin, repMax] = { beginner: [3, 8, 12], intermediate: [3, 8, 12], advanced: [4, 6, 10] }[exp];
    rest = 120;
  } else if (HIGH_REP.includes(ex.pattern)) {
    [sets, repMin, repMax] = [exp === 'beginner' ? 2 : 3, 12, 20];
    rest = 60;
  } else {
    [sets, repMin, repMax] = [exp === 'beginner' ? 2 : 3, 10, 15];
    rest = 75;
  }
  if (ex.id === 'plank') { repMin = 30; repMax = 60; }
  if ((profile.priority || []).includes(ex.muscles[0])) sets += 1;
  return { sets, repMin, repMax, rest };
}

export function generateProgram(profile, swaps = {}) {
  const split = splitFor(profile.days, profile.experience);
  let maxEx = EX_COUNT[profile.duration] || 6;
  if (profile.experience === 'beginner') maxEx = Math.min(maxEx, 6);

  const days = split.days.map((day, di) => {
    const keep = [...day.slots].map((s, i) => ({ ...s, i }))
      .sort((a, b) => a.r - b.r).slice(0, maxEx).sort((a, b) => a.i - b.i);
    const used = new Set();
    let mainAssigned = false;
    const exercises = keep.map(slot => {
      const list = candidates(slot.p, profile);
      const swapKey = `${di}:${slot.i}`;
      let ex = swaps[swapKey] && BY_ID[swaps[swapKey]];
      if (!ex) {
        const start = (slot.v || 0) % list.length;
        ex = list[start];
        // избегаем повтора одного и того же упражнения в один день
        for (let k = 0; k < list.length && used.has(ex.id); k++) ex = list[(start + k) % list.length];
      }
      used.add(ex.id);
      const isMain = !mainAssigned && ex.type === 'compound';
      if (isMain) mainAssigned = true;
      return { id: ex.id, slot: slot.i, pattern: slot.p, main: isMain, ...dosage(ex, isMain, profile) };
    });
    return { name: day.name, focus: day.focus, weekday: SCHEDULES[profile.days]?.[di] || '', exercises };
  });

  return { split: split.name, days };
}

// ── Питание ─────────────────────────────────────────────────────
export function nutrition(profile, currentWeight) {
  const w = currentWeight || profile.weight;
  const { height: h, age: a, sex } = profile;
  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'male' ? 5 : -161);
  const lifestyle = { sedentary: 1.2, moderate: 1.35, active: 1.5 }[profile.lifestyle] || 1.2;
  const tdee = bmr * (lifestyle + profile.days * 0.035);
  const surplus = {
    bulk: profile.experience === 'beginner' ? 0.15 : 0.1,
    recomp: 0,
    cut: -0.2,
  }[profile.goal] ?? 0.1;
  const kcal = Math.round(tdee * (1 + surplus) / 10) * 10;
  const protein = Math.round(w * (profile.goal === 'cut' ? 2.2 : 2.0));
  const fat = Math.round(w * 0.9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const water = Math.round(w * 35 / 100) / 10 + 0.5;
  const bmi = w / ((h / 100) ** 2);
  const monthly = {
    bulk: { beginner: '+0.8–1.2 кг', intermediate: '+0.5–0.8 кг', advanced: '+0.25–0.5 кг' }[profile.experience],
    recomp: '±0 кг (жир уходит, мышцы растут)',
    cut: `−${(w * 0.02).toFixed(1)}–${(w * 0.03).toFixed(1)} кг`,
  }[profile.goal];
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, fat, carbs, water, bmi, monthly };
}

export const e1rm = (w, r) => (r > 0 ? w * (1 + r / 30) : 0);
