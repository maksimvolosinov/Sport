// База упражнений.
// pattern  — двигательный паттерн (слот в программе)
// type     — compound (базовое) | isolation (изолирующее)
// avoid    — ограничения, при которых упражнение исключается: knee, back, shoulder, elbow
// easy     — подходит новичку (тренажёр/простая техника)
// inc      — шаг прибавки веса, кг
// muscles  — основные мышцы (для приоритета)
export const EXERCISES = [
  // ── Ноги: присед ─────────────────────────────────────────────
  { id: 'squat', name: 'Приседания со штангой', pattern: 'squat', type: 'compound', avoid: ['knee', 'back'], easy: false, inc: 5, muscles: ['legs', 'glutes'],
    tip: 'Ступни на ширине плеч, носки слегка врозь. Вдох, напрячь пресс, опускаться до параллели бедра с полом, колени по направлению носков, спина нейтральная.' },
  { id: 'legpress', name: 'Жим ногами в тренажёре', pattern: 'squat', type: 'compound', avoid: [], easy: true, inc: 10, muscles: ['legs', 'glutes'],
    tip: 'Поясница прижата к спинке. Опускай платформу, пока таз не начнёт отрываться. Колени не выпрямлять до щелчка.' },
  { id: 'hack', name: 'Гакк-приседания', pattern: 'squat', type: 'compound', avoid: ['knee'], easy: true, inc: 5, muscles: ['legs'],
    tip: 'Спина плотно к спинке, ступни чуть впереди. Глубина — насколько позволяют колени без боли.' },
  { id: 'goblet', name: 'Гоблет-присед с гантелью', pattern: 'squat', type: 'compound', avoid: [], easy: true, inc: 2.5, muscles: ['legs', 'glutes'],
    tip: 'Гантель у груди, локти вниз. Садись между коленями, грудь вверх. Отличное упражнение, чтобы выучить присед.' },
  { id: 'bulgarian', name: 'Болгарские выпады', pattern: 'lunge', type: 'compound', avoid: ['knee'], easy: false, inc: 2.5, muscles: ['legs', 'glutes'],
    tip: 'Задняя нога на скамье. Опускайся вертикально вниз, переднее колено над стопой. Подходы на каждую ногу.' },
  { id: 'lunge', name: 'Выпады с гантелями (шагающие)', pattern: 'lunge', type: 'compound', avoid: ['knee'], easy: true, inc: 2.5, muscles: ['legs', 'glutes'],
    tip: 'Длинный шаг, корпус вертикально, заднее колено почти касается пола. Повторы считаем на каждую ногу.' },
  { id: 'stepup', name: 'Зашагивания на тумбу', pattern: 'lunge', type: 'compound', avoid: [], easy: true, inc: 2.5, muscles: ['legs', 'glutes'],
    tip: 'Поднимайся за счёт передней ноги, не отталкивайся задней. Тумба на уровне колена или ниже.' },

  // ── Ноги: таз / задняя цепь ───────────────────────────────────
  { id: 'rdl', name: 'Румынская тяга со штангой', pattern: 'hinge', type: 'compound', avoid: ['back'], easy: false, inc: 5, muscles: ['hamstrings', 'glutes', 'back'],
    tip: 'Колени чуть согнуты и не двигаются. Отводи таз назад, гриф скользит по бёдрам. Опускай до сильного растяжения задней поверхности, спина прямая.' },
  { id: 'deadlift', name: 'Становая тяга', pattern: 'hinge', type: 'compound', avoid: ['back'], easy: false, inc: 5, muscles: ['hamstrings', 'glutes', 'back'],
    tip: 'Гриф над серединой стопы. Плечи над грифом, спина нейтральная. Толкай пол ногами, гриф ведёшь вплотную к телу.' },
  { id: 'dbrdl', name: 'Румынская тяга с гантелями', pattern: 'hinge', type: 'compound', avoid: [], easy: true, inc: 2.5, muscles: ['hamstrings', 'glutes'],
    tip: 'Как румынская тяга со штангой, но легче освоить. Таз назад, спина прямая, гантели у ног.' },
  { id: 'hipthrust', name: 'Ягодичный мост со штангой', pattern: 'hinge', type: 'compound', avoid: [], easy: true, inc: 5, muscles: ['glutes', 'hamstrings'],
    tip: 'Лопатки на скамье, подбородок к груди. Поднимай таз до прямой линии корпуса, сожми ягодицы на секунду.' },
  { id: 'hyper', name: 'Гиперэкстензия', pattern: 'hinge', type: 'compound', avoid: [], easy: true, inc: 2.5, muscles: ['glutes', 'hamstrings', 'back'],
    tip: 'Валик под тазовыми костями. Опускайся с округлением, поднимайся до прямой линии, не прогибаясь сверху.' },

  // ── Ноги: изоляция ────────────────────────────────────────────
  { id: 'legext', name: 'Разгибание ног в тренажёре', pattern: 'quadiso', type: 'isolation', avoid: ['knee'], easy: true, inc: 5, muscles: ['legs'],
    tip: 'Ось тренажёра на уровне колена. Пауза секунду вверху, опускай медленно.' },
  { id: 'legcurl', name: 'Сгибание ног лёжа', pattern: 'hamiso', type: 'isolation', avoid: [], easy: true, inc: 5, muscles: ['hamstrings'],
    tip: 'Таз прижат к скамье. Сгибай до упора, опускай за 2–3 секунды.' },
  { id: 'seatcurl', name: 'Сгибание ног сидя', pattern: 'hamiso', type: 'isolation', avoid: [], easy: true, inc: 5, muscles: ['hamstrings'],
    tip: 'Наклонись немного вперёд — так бицепс бедра сильнее растягивается. Медленный негатив.' },
  { id: 'calfstand', name: 'Подъёмы на носки стоя', pattern: 'calf', type: 'isolation', avoid: [], easy: true, inc: 5, muscles: ['calves'],
    tip: 'Полная амплитуда: глубокое растяжение внизу с паузой 1–2 с, максимально вверх.' },
  { id: 'calfseat', name: 'Подъёмы на носки сидя', pattern: 'calf', type: 'isolation', avoid: [], easy: true, inc: 5, muscles: ['calves'],
    tip: 'Пауза внизу в растяжении. Темп медленный, без пружинящих отскоков.' },

  // ── Грудь ─────────────────────────────────────────────────────
  { id: 'bench', name: 'Жим штанги лёжа', pattern: 'hpush', type: 'compound', avoid: ['shoulder'], easy: false, inc: 2.5, muscles: ['chest', 'triceps', 'shoulders'],
    tip: 'Лопатки сведены и опущены, небольшой прогиб, ноги упираются в пол. Опускай гриф к низу груди, локти под ~45° к корпусу.' },
  { id: 'dbbench', name: 'Жим гантелей лёжа', pattern: 'hpush', type: 'compound', avoid: [], easy: true, inc: 2, muscles: ['chest', 'triceps', 'shoulders'],
    tip: 'Лопатки сведены. Опускай гантели до растяжения груди, локти не разводи в стороны под 90°.' },
  { id: 'machpress', name: 'Жим от груди в тренажёре', pattern: 'hpush', type: 'compound', avoid: [], easy: true, inc: 5, muscles: ['chest', 'triceps'],
    tip: 'Рукояти на уровне середины груди. Лопатки прижаты к спинке, не выталкивай плечи вперёд.' },
  { id: 'inclinedb', name: 'Жим гантелей на наклонной скамье', pattern: 'ipush', type: 'compound', avoid: [], easy: true, inc: 2, muscles: ['chest', 'shoulders', 'triceps'],
    tip: 'Угол 30°. Гантели опускаются к верху груди, лопатки сведены.' },
  { id: 'inclinebb', name: 'Жим штанги на наклонной скамье', pattern: 'ipush', type: 'compound', avoid: ['shoulder'], easy: false, inc: 2.5, muscles: ['chest', 'shoulders', 'triceps'],
    tip: 'Угол 30°. Гриф опускается к верху груди, локти слегка прижаты.' },
  { id: 'dips', name: 'Отжимания на брусьях', pattern: 'ipush', type: 'compound', avoid: ['shoulder', 'elbow'], easy: false, inc: 2.5, muscles: ['chest', 'triceps'],
    tip: 'Небольшой наклон вперёд для груди. Опускайся, пока плечо не станет параллельно полу, не ниже.' },
  { id: 'cablefly', name: 'Сведение рук в кроссовере', pattern: 'chestiso', type: 'isolation', avoid: [], easy: true, inc: 2.5, muscles: ['chest'],
    tip: 'Локти чуть согнуты и зафиксированы. Своди руки по дуге, пауза в сокращении.' },
  { id: 'pecdeck', name: 'Бабочка (pec deck)', pattern: 'chestiso', type: 'isolation', avoid: [], easy: true, inc: 5, muscles: ['chest'],
    tip: 'Рукояти на уровне груди. Своди руки, напрягая грудь, медленно возвращай.' },

  // ── Плечи ─────────────────────────────────────────────────────
  { id: 'ohp', name: 'Армейский жим стоя', pattern: 'vpush', type: 'compound', avoid: ['back', 'shoulder'], easy: false, inc: 2.5, muscles: ['shoulders', 'triceps'],
    tip: 'Ягодицы и пресс напряжены, не прогибайся в пояснице. Гриф идёт вертикально, голова уходит вперёд «в окно» в верхней точке.' },
  { id: 'dbohp', name: 'Жим гантелей сидя', pattern: 'vpush', type: 'compound', avoid: [], easy: true, inc: 2, muscles: ['shoulders', 'triceps'],
    tip: 'Спинка почти вертикально. Опускай гантели до уровня ушей, локти немного вперёд.' },
  { id: 'machohp', name: 'Жим на плечи в тренажёре', pattern: 'vpush', type: 'compound', avoid: [], easy: true, inc: 5, muscles: ['shoulders', 'triceps'],
    tip: 'Рукояти на уровне подбородка в нижней точке. Не отрывай спину от спинки.' },
  { id: 'lateral', name: 'Махи гантелями в стороны', pattern: 'lateral', type: 'isolation', avoid: [], easy: true, inc: 1, muscles: ['shoulders'],
    tip: 'Лёгкий наклон вперёд, локоть чуть согнут. Поднимай до уровня плеч, ведёт локоть, без раскачки.' },
  { id: 'cablelateral', name: 'Махи в сторону в кроссовере', pattern: 'lateral', type: 'isolation', avoid: [], easy: true, inc: 2.5, muscles: ['shoulders'],
    tip: 'Трос из-за спины или спереди. Постоянное натяжение, медленный негатив.' },
  { id: 'reverfly', name: 'Обратные разводки в тренажёре', pattern: 'reardelt', type: 'isolation', avoid: [], easy: true, inc: 2.5, muscles: ['shoulders', 'back'],
    tip: 'Руки почти прямые, разводи назад за счёт задней дельты, не своди лопатки сильно.' },
  { id: 'facepull', name: 'Тяга каната к лицу (face pull)', pattern: 'reardelt', type: 'isolation', avoid: [], easy: true, inc: 2.5, muscles: ['shoulders', 'back'],
    tip: 'Блок на уровне лица. Тяни канат к глазам, разводя концы, локти высоко. Полезно для здоровья плеч.' },

  // ── Спина ─────────────────────────────────────────────────────
  { id: 'pullup', name: 'Подтягивания', pattern: 'vpull', type: 'compound', avoid: [], easy: false, inc: 2.5, muscles: ['back', 'biceps'],
    tip: 'Начинай с опускания лопаток. Тянись грудью к перекладине, опускайся до почти прямых рук. Если не получается 6+ раз — используй гравитрон.' },
  { id: 'latpull', name: 'Тяга верхнего блока', pattern: 'vpull', type: 'compound', avoid: [], easy: true, inc: 5, muscles: ['back', 'biceps'],
    tip: 'Гриф чуть шире плеч. Небольшой наклон назад, тяни к верху груди локтями вниз, не раскачивайся.' },
  { id: 'latpullnarrow', name: 'Тяга верхнего блока узким хватом', pattern: 'vpull', type: 'compound', avoid: [], easy: true, inc: 5, muscles: ['back', 'biceps'],
    tip: 'V-рукоять. Тяни к груди, локти вдоль корпуса, полное растяжение вверху.' },
  { id: 'bbrow', name: 'Тяга штанги в наклоне', pattern: 'hpull', type: 'compound', avoid: ['back'], easy: false, inc: 2.5, muscles: ['back', 'biceps'],
    tip: 'Наклон ~45°, спина прямая. Тяни гриф к низу живота, своди лопатки.' },
  { id: 'dbrow', name: 'Тяга гантели одной рукой', pattern: 'hpull', type: 'compound', avoid: [], easy: true, inc: 2, muscles: ['back', 'biceps'],
    tip: 'Колено и рука на скамье. Тяни гантель к тазу по дуге, не скручивай корпус.' },
  { id: 'cablerow', name: 'Тяга горизонтального блока', pattern: 'hpull', type: 'compound', avoid: [], easy: true, inc: 5, muscles: ['back', 'biceps'],
    tip: 'Корпус почти вертикально, не раскачивайся. Тяни к животу, своди лопатки, полностью растягивайся вперёд.' },
  { id: 'chestrow', name: 'Тяга в тренажёре с упором в грудь', pattern: 'hpull', type: 'compound', avoid: [], easy: true, inc: 5, muscles: ['back', 'biceps'],
    tip: 'Грудь прижата к упору — спина разгружена. Тяни локтями назад, пауза в сокращении.' },

  // ── Руки ──────────────────────────────────────────────────────
  { id: 'bbcurl', name: 'Сгибания рук со штангой', pattern: 'biceps', type: 'isolation', avoid: ['elbow'], easy: true, inc: 2.5, muscles: ['biceps'],
    tip: 'Локти прижаты к корпусу и не уходят вперёд. Без раскачки корпусом.' },
  { id: 'dbcurl', name: 'Сгибания рук с гантелями на наклонной', pattern: 'biceps', type: 'isolation', avoid: [], easy: true, inc: 1, muscles: ['biceps'],
    tip: 'Скамья 45–60°, руки свисают вертикально — бицепс в растяжении. Супинируй кисть вверху.' },
  { id: 'hammer', name: 'Молотки с гантелями', pattern: 'biceps', type: 'isolation', avoid: [], easy: true, inc: 1, muscles: ['biceps'],
    tip: 'Нейтральный хват (ладони друг к другу). Локти неподвижны.' },
  { id: 'preacher', name: 'Сгибания на скамье Скотта', pattern: 'biceps', type: 'isolation', avoid: ['elbow'], easy: true, inc: 2.5, muscles: ['biceps'],
    tip: 'Не разгибай руку до конца резко — контролируй нижнюю точку.' },
  { id: 'pushdown', name: 'Разгибания рук на блоке', pattern: 'triceps', type: 'isolation', avoid: [], easy: true, inc: 2.5, muscles: ['triceps'],
    tip: 'Локти прижаты к корпусу. Полностью выпрямляй руки, пауза внизу.' },
  { id: 'ohext', name: 'Разгибания из-за головы на блоке', pattern: 'triceps', type: 'isolation', avoid: ['elbow', 'shoulder'], easy: true, inc: 2.5, muscles: ['triceps'],
    tip: 'Стань спиной к блоку, канат за головой. Длинная головка трицепса в растяжении — лучший стимул для роста.' },
  { id: 'skull', name: 'Французский жим с EZ-грифом', pattern: 'triceps', type: 'isolation', avoid: ['elbow'], easy: false, inc: 2.5, muscles: ['triceps'],
    tip: 'Опускай гриф за голову, локти смотрят вверх и не разъезжаются.' },

  // ── Пресс ─────────────────────────────────────────────────────
  { id: 'cablecrunch', name: 'Скручивания на блоке стоя на коленях', pattern: 'abs', type: 'isolation', avoid: [], easy: true, inc: 5, muscles: ['abs'],
    tip: 'Скручивай позвоночник, а не сгибай таз. Локти идут к коленям.' },
  { id: 'hangraise', name: 'Подъём ног в висе', pattern: 'abs', type: 'isolation', avoid: [], easy: false, inc: 0, muscles: ['abs'],
    tip: 'Подкручивай таз вверх, а не просто поднимай ноги. Без раскачки.' },
  { id: 'plank', name: 'Планка', pattern: 'abs', type: 'isolation', avoid: [], easy: true, inc: 0, muscles: ['abs'], timed: true,
    tip: 'Повторы = секунды. Тело в одну линию, ягодицы и пресс напряжены.' },
];

export const BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

export const PATTERN_LABELS = {
  squat: 'Присед', lunge: 'Выпады', hinge: 'Тяга от таза', quadiso: 'Квадрицепс', hamiso: 'Бицепс бедра', calf: 'Икры',
  hpush: 'Жим горизонтальный', ipush: 'Жим наклонный', chestiso: 'Грудь изоляция', vpush: 'Жим вверх', lateral: 'Средняя дельта',
  reardelt: 'Задняя дельта', vpull: 'Вертикальная тяга', hpull: 'Горизонтальная тяга', biceps: 'Бицепс', triceps: 'Трицепс', abs: 'Пресс',
};

export const MUSCLE_LABELS = {
  chest: 'Грудь', back: 'Спина', shoulders: 'Плечи', biceps: 'Бицепс', triceps: 'Трицепс',
  legs: 'Квадрицепсы', hamstrings: 'Бицепс бедра', glutes: 'Ягодицы', calves: 'Икры', abs: 'Пресс',
};
