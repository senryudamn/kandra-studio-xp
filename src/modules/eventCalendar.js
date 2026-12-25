const HIJRI_FORMATTER =
  typeof Intl !== 'undefined'
    ? new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric'
      })
    : null;

function toLocalNoon(dateInput = new Date()) {
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(dt.getTime())) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
  }
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 12, 0, 0, 0);
}

function addDays(date, deltaDays) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + deltaDays,
    12,
    0,
    0,
    0
  );
}

export function diffDays(dateA, dateB) {
  const a = toLocalNoon(dateA);
  const b = toLocalNoon(dateB);
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

export function formatShortIdDate(date) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
  const dt = toLocalNoon(date);
  return `${dt.getDate()} ${months[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function getHijriParts(dateInput) {
  const dt = toLocalNoon(dateInput);
  if (HIJRI_FORMATTER) {
    try {
      const parts = HIJRI_FORMATTER.formatToParts(dt);
      const day = Number(parts.find((p) => p.type === 'day')?.value || 0);
      const month = Number(parts.find((p) => p.type === 'month')?.value || 0);
      const year = Number(parts.find((p) => p.type === 'year')?.value || 0);
      if (day >= 1 && month >= 1 && year >= 1300) {
        return { hYear: year, hMonth: month, hDay: day };
      }
    } catch {
      // Fallback below
    }
  }
  return { hYear: 1447, hMonth: 1, hDay: 1 };
}

export const NATIONAL_EVENTS = [
  {
    id: 'tahun-baru',
    name: 'Tahun Baru Masehi',
    category: 'Nasional',
    hasTheme: true,
    themeId: 'event-tahun-baru',
    frameId: 'event-tahun-baru-fireworks',
    stripId: 'strip-event-tahun-baru',
    badge: 'NEW YEAR',
    accentHex: '#D4AF37',
    secondaryHex: '#121216',
    swatch: '#D4AF37',
    daysBefore: 5,
    daysAfter: 2,
    rule: { type: 'fixed', month: 1, day: 1 },
    desc: 'Tema Midnight Gold & bingkai Kembang Api Malam Tahun Baru.'
  },
  {
    id: 'ramadhan',
    name: 'Awal Ramadhan',
    category: 'Keagamaan',
    hasTheme: true,
    themeId: 'event-ramadhan',
    frameId: 'event-ramadhan-arch',
    stripId: 'strip-event-ramadhan',
    badge: 'RAMADHAN',
    accentHex: '#2E6B5E',
    secondaryHex: '#C5A04E',
    swatch: '#2E6B5E',
    daysBefore: 3,
    daysAfter: 7,
    rule: { type: 'hijri', hMonth: 9, hDay: 1 },
    desc: 'Tema Ramadhan Sage Emas & bingkai lengkung lentera Fanous.'
  },
  {
    id: 'idul-fitri',
    name: 'Hari Raya Idul Fitri',
    category: 'Nasional & Keagamaan',
    hasTheme: true,
    themeId: 'event-idul-fitri',
    frameId: 'event-idul-fitri-ketupat',
    stripId: 'strip-event-idul-fitri',
    badge: 'LEBARAN',
    accentHex: '#15803D',
    secondaryHex: '#A3E635',
    swatch: '#15803D',
    daysBefore: 4,
    daysAfter: 5,
    rule: { type: 'hijri', hMonth: 10, hDay: 1 },
    desc: 'Tema Hijau Zamrud & bingkai eksklusif anyaman Ketupat Lebaran.'
  },
  {
    id: 'idul-adha',
    name: 'Hari Raya Idul Adha',
    category: 'Nasional & Keagamaan',
    hasTheme: true,
    themeId: 'event-idul-adha',
    frameId: 'event-idul-adha-mubarak',
    stripId: 'strip-event-idul-adha',
    badge: 'IDUL ADHA',
    accentHex: '#0F3D3E',
    secondaryHex: '#D97706',
    swatch: '#D97706',
    daysBefore: 4,
    daysAfter: 3,
    rule: { type: 'hijri', hMonth: 12, hDay: 10 },
    desc: 'Tema Teal Tembaga & bingkai Mozaik Lentera Idul Adha.'
  },
  {
    id: 'hut-ri',
    name: 'HUT Kemerdekaan RI',
    category: 'Nasional',
    hasTheme: true,
    themeId: 'event-hut-ri',
    frameId: 'event-hut-ri-merdeka',
    stripId: 'strip-event-hut-ri',
    badge: '17 AGS',
    accentHex: '#A91D22',
    secondaryHex: '#EFE5CF',
    swatch: '#A91D22',
    daysBefore: 7,
    daysAfter: 3,
    rule: { type: 'fixed', month: 8, day: 17 },
    desc: 'Tema Merah Putih Nusantara & bingkai Sinar Poster Merdeka.'
  },
  {
    id: 'halloween',
    name: 'Halloween Night',
    category: 'Budaya Pop',
    hasTheme: true,
    themeId: 'event-halloween',
    frameId: 'event-halloween-spooky',
    stripId: 'strip-event-halloween',
    badge: 'SPOOKY',
    accentHex: '#E86A17',
    secondaryHex: '#0D0D0F',
    swatch: '#E86A17',
    daysBefore: 6,
    daysAfter: 2,
    rule: { type: 'fixed', month: 10, day: 31 },
    desc: 'Tema Obsidian Labu & bingkai Polaroid Jaring Laba-Laba.'
  },
  {
    id: 'natal',
    name: 'Hari Raya Natal',
    category: 'Nasional & Keagamaan',
    hasTheme: true,
    themeId: 'event-natal',
    frameId: 'event-natal-plaid',
    stripId: 'strip-event-natal',
    badge: 'NATAL',
    accentHex: '#8B1E24',
    secondaryHex: '#1E3D2B',
    swatch: '#8B1E24',
    daysBefore: 7,
    daysAfter: 1,
    rule: { type: 'fixed', month: 12, day: 25 },
    desc: 'Tema Beludru Burgundy Cemara & bingkai Tartan Cozy Natal.'
  },
  {
    id: 'hardiknas',
    name: 'Hari Pendidikan Nasional',
    category: 'Peringatan Nasional',
    hasTheme: false,
    badge: 'HARDIKNAS',
    accentHex: '#1D4ED8',
    secondaryHex: '#DBEAFE',
    swatch: '#1D4ED8',
    daysBefore: 0,
    daysAfter: 0,
    rule: { type: 'fixed', month: 5, day: 2 },
    desc: 'Peringatan Hari Pendidikan Nasional Indonesia.'
  },
  {
    id: 'pancasila',
    name: 'Hari Lahir Pancasila',
    category: 'Nasional',
    hasTheme: false,
    badge: 'PANCASILA',
    accentHex: '#B91C1C',
    secondaryHex: '#FDE047',
    swatch: '#B91C1C',
    daysBefore: 0,
    daysAfter: 0,
    rule: { type: 'fixed', month: 6, day: 1 },
    desc: 'Hari Lahir Pancasila 1 Juni.'
  },
  {
    id: 'tahun-baru-islam',
    name: '1 Muharram (Tahun Baru Islam)',
    category: 'Nasional & Keagamaan',
    hasTheme: false,
    badge: '1 MUHARRAM',
    accentHex: '#047857',
    secondaryHex: '#FEF3C7',
    swatch: '#047857',
    daysBefore: 0,
    daysAfter: 0,
    rule: { type: 'hijri', hMonth: 1, hDay: 1 },
    desc: 'Tahun Baru Islam 1 Muharram.'
  }
];

export const THEMED_EVENTS = NATIONAL_EVENTS.filter((e) => e.hasTheme);

export const EVENT_FRAME_TO_EVENT_ID = Object.fromEntries(
  THEMED_EVENTS.flatMap((ev) => [
    [ev.frameId, ev.id],
    [ev.stripId, ev.id]
  ])
);

const yearCache = new Map();

export function getEventsForYear(year) {
  const safeYear = Math.max(1970, Math.min(2100, Math.floor(Number(year) || new Date().getFullYear())));
  if (yearCache.has(safeYear)) return yearCache.get(safeYear);

  const hijriLookup = [];
  const start = new Date(safeYear, 0, 1, 12, 0, 0, 0);
  const end = new Date(safeYear, 11, 31, 12, 0, 0, 0);
  for (let dt = new Date(start); dt <= end; dt = addDays(dt, 1)) {
    const hp = getHijriParts(dt);
    hijriLookup.push({ dt: new Date(dt), ...hp });
  }

  const resolved = [];
  for (const ev of NATIONAL_EVENTS) {
    if (ev.rule.type === 'fixed') {
      const eventDate = new Date(safeYear, ev.rule.month - 1, ev.rule.day, 12, 0, 0, 0);
      resolved.push({
        ...ev,
        eventDate,
        windowStart: addDays(eventDate, -ev.daysBefore),
        windowEnd: addDays(eventDate, ev.daysAfter),
        instanceKey: `${safeYear}:${ev.id}`
      });
    } else if (ev.rule.type === 'hijri') {
      // A single Gregorian year can occasionally contain two occurrences of a Hijri date
      for (let i = 0; i < hijriLookup.length; i += 1) {
        const cur = hijriLookup[i];
        if (cur.hMonth === ev.rule.hMonth && cur.hDay === ev.rule.hDay) {
          resolved.push({
            ...ev,
            eventDate: cur.dt,
            windowStart: addDays(cur.dt, -ev.daysBefore),
            windowEnd: addDays(cur.dt, ev.daysAfter),
            instanceKey: `${safeYear}-${cur.hYear}:${ev.id}`
          });
        }
      }
    }
  }

  resolved.sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  yearCache.set(safeYear, resolved);
  return resolved;
}

export function getActiveEventForDate(dateInput = new Date()) {
  const now = toLocalNoon(dateInput);
  const y = now.getFullYear();
  const candidates = [
    ...getEventsForYear(y - 1),
    ...getEventsForYear(y),
    ...getEventsForYear(y + 1)
  ].filter((ev) => ev.hasTheme);

  const matching = candidates.filter(
    (ev) => now.getTime() >= ev.windowStart.getTime() && now.getTime() <= ev.windowEnd.getTime()
  );
  if (matching.length === 0) return null;
  matching.sort((a, b) => {
    const da = Math.abs(diffDays(now, a.eventDate));
    const db = Math.abs(diffDays(now, b.eventDate));
    if (da !== db) return da - db;
    return b.eventDate.getTime() - a.eventDate.getTime();
  });
  return matching[0];
}

export function getNextUpcomingEvent(dateInput = new Date(), { themedOnly = false } = {}) {
  const now = toLocalNoon(dateInput);
  const y = now.getFullYear();
  const candidates = [...getEventsForYear(y), ...getEventsForYear(y + 1)]
    .filter((ev) => (!themedOnly || ev.hasTheme) && ev.eventDate.getTime() > now.getTime())
    .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  return candidates[0] || null;
}

export function isThemeUnlockedForDate(themeId, dateInput = new Date()) {
  if (!themeId || !String(themeId).startsWith('event-')) return true;
  const active = getActiveEventForDate(dateInput);
  return Boolean(active && active.themeId === themeId);
}

export function isTemplateAvailableForDate(templateId, dateInput = new Date()) {
  const evId = EVENT_FRAME_TO_EVENT_ID[templateId];
  if (!evId) return { unlocked: true, event: null };
  const evMeta = THEMED_EVENTS.find((e) => e.id === evId) || null;
  const active = getActiveEventForDate(dateInput);
  const unlocked = Boolean(active && active.id === evId);
  return {
    unlocked,
    event: evMeta,
    activeEvent: active
  };
}

export function resolveAutoEventTheme({
  now = new Date(),
  currentUiTheme = 'xp',
  preferredBaseTheme = 'xp',
  lastAutoEventKey = '',
  dismissedEventKey = ''
} = {}) {
  const active = getActiveEventForDate(now);
  const safeBase =
    preferredBaseTheme && !String(preferredBaseTheme).startsWith('event-')
      ? preferredBaseTheme
      : 'xp';

  if (!active) {
    const wasEventTheme = String(currentUiTheme || '').startsWith('event-');
    return {
      uiTheme: wasEventTheme ? safeBase : (currentUiTheme || safeBase),
      activeEvent: null,
      autoActivated: false,
      expiredChanged: wasEventTheme || Boolean(lastAutoEventKey),
      lastAutoEventKey: ''
    };
  }

  // Event is currently inside its active window
  if (dismissedEventKey === active.instanceKey && currentUiTheme === safeBase) {
    return {
      uiTheme: currentUiTheme,
      activeEvent: active,
      autoActivated: false,
      expiredChanged: false,
      lastAutoEventKey: active.instanceKey
    };
  }

  const changedToEvent = currentUiTheme !== active.themeId;
  return {
    uiTheme: active.themeId,
    activeEvent: active,
    autoActivated: changedToEvent && lastAutoEventKey !== active.instanceKey,
    expiredChanged: false,
    lastAutoEventKey: active.instanceKey
  };
}

export function getMonthCalendarDays(year, monthIndex, todayDate = new Date()) {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const startWeekday = firstDay.getDay(); // 0 = Minggu
  const gridStart = addDays(firstDay, -startWeekday);
  const todayNoon = toLocalNoon(todayDate);

  const yearEvents = [
    ...getEventsForYear(year - 1),
    ...getEventsForYear(year),
    ...getEventsForYear(year + 1)
  ];

  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const dt = addDays(gridStart, i);
    const inMonth = dt.getFullYear() === year && dt.getMonth() === monthIndex;
    const isToday = dt.getTime() === todayNoon.getTime();
    const t = dt.getTime();

    const exactEvents = yearEvents.filter((ev) => ev.eventDate.getTime() === t);
    const windowEvents = yearEvents.filter(
      (ev) => ev.hasTheme && t >= ev.windowStart.getTime() && t <= ev.windowEnd.getTime()
    );

    cells.push({
      date: dt,
      year: dt.getFullYear(),
      month: dt.getMonth(),
      day: dt.getDate(),
      inMonth,
      isToday,
      isSunday: dt.getDay() === 0,
      events: exactEvents,
      activeThemeEvent: windowEvents[0] || null
    });
  }
  return cells;
}
