import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NATIONAL_EVENTS,
  getEventsForYear,
  getActiveEventForDate,
  resolveAutoEventTheme,
  isTemplateAvailableForDate,
  getMonthCalendarDays,
  getNextUpcomingEvent
} from '../src/modules/eventCalendar.js';

function d(iso) {
  return new Date(`${iso}T12:00:00`);
}

test('NATIONAL_EVENTS defines all required themed events (Natal, Tahun Baru, Ramadhan, Idul Fitri, Idul Adha, HUT RI, Halloween)', () => {
  const ids = NATIONAL_EVENTS.map((e) => e.id);
  for (const req of ['natal', 'tahun-baru', 'ramadhan', 'idul-fitri', 'idul-adha', 'hut-ri', 'halloween']) {
    assert.ok(ids.includes(req), `Missing themed national event: ${req}`);
  }
});

test('getActiveEventForDate activates matching themes across fixed Gregorian and Islamic Hijri windows', () => {
  assert.equal(getActiveEventForDate(d('2026-12-25'))?.id, 'natal');
  assert.equal(getActiveEventForDate(d('2026-12-26'))?.id, 'natal');
  assert.equal(getActiveEventForDate(d('2026-12-29'))?.id, 'tahun-baru');
  assert.equal(getActiveEventForDate(d('2027-01-01'))?.id, 'tahun-baru');
  assert.equal(getActiveEventForDate(d('2026-08-17'))?.id, 'hut-ri');
  assert.equal(getActiveEventForDate(d('2026-10-31'))?.id, 'halloween');
  assert.equal(getActiveEventForDate(d('2026-02-18'))?.id, 'ramadhan');
  assert.equal(getActiveEventForDate(d('2026-03-20'))?.id, 'idul-fitri');
  assert.equal(getActiveEventForDate(d('2026-05-27'))?.id, 'idul-adha');
  assert.equal(getActiveEventForDate(d('2026-07-10')), null);
  assert.equal(getActiveEventForDate(d('2027-01-06')), null);
});

test('resolveAutoEventTheme auto-activates event theme during window and auto-deactivates once event ends', () => {
  const enterNatal = resolveAutoEventTheme({
    now: d('2026-12-25'),
    currentUiTheme: 'xp',
    preferredBaseTheme: 'xp'
  });
  assert.equal(enterNatal.uiTheme, 'event-natal');
  assert.equal(enterNatal.activeEvent?.id, 'natal');

  // When January 5 arrives after New Year ends, theme must automatically turn off back to user base theme!
  const afterNewYear = resolveAutoEventTheme({
    now: d('2027-01-05'),
    currentUiTheme: 'event-tahun-baru',
    preferredBaseTheme: 'darkroom',
    lastAutoEventKey: '2027:tahun-baru'
  });
  assert.equal(afterNewYear.uiTheme, 'darkroom');
  assert.equal(afterNewYear.activeEvent, null);
  assert.equal(afterNewYear.expiredChanged, true);
});

test('isTemplateAvailableForDate locks exclusive event frames outside their active date range', () => {
  // Normal frame always unlocked
  assert.equal(isTemplateAvailableForDate('xp-viewer', d('2026-07-10')).unlocked, true);

  // Natal exclusive frame is unlocked on 26 Dec 2026, locked on 10 Jan 2027
  assert.equal(isTemplateAvailableForDate('event-natal-plaid', d('2026-12-26')).unlocked, true);
  assert.equal(isTemplateAvailableForDate('strip-event-natal', d('2026-12-26')).unlocked, true);
  assert.equal(isTemplateAvailableForDate('event-natal-plaid', d('2027-01-10')).unlocked, false);

  // HUT RI frame is locked in December, unlocked on 17 August
  assert.equal(isTemplateAvailableForDate('event-hut-ri-merdeka', d('2026-12-26')).unlocked, false);
  assert.equal(isTemplateAvailableForDate('event-hut-ri-merdeka', d('2026-08-17')).unlocked, true);

  // Idul Fitri frame is unlocked on 1 Syawal 1447 (2026-03-20), locked in December
  assert.equal(isTemplateAvailableForDate('event-idul-fitri-ketupat', d('2026-03-20')).unlocked, true);
  assert.equal(isTemplateAvailableForDate('event-idul-fitri-ketupat', d('2026-12-26')).unlocked, false);
});

test('getMonthCalendarDays builds grid rows and attaches events including holidays across 2026', () => {
  const dec2026 = getMonthCalendarDays(2026, 11);
  assert.equal(dec2026.filter((c) => c.inMonth).length, 31);
  const christmasCell = dec2026.find((c) => c.inMonth && c.day === 25);
  assert.ok(christmasCell.events.some((ev) => ev.id === 'natal'));

  const aug2026 = getMonthCalendarDays(2026, 7);
  const merdekaCell = aug2026.find((c) => c.inMonth && c.day === 17);
  assert.ok(merdekaCell.events.some((ev) => ev.id === 'hut-ri'));

  const all2026 = getEventsForYear(2026);
  assert.ok(all2026.length >= 10);
  const nextAfterChristmas = getNextUpcomingEvent(d('2026-12-26'));
  assert.equal(nextAfterChristmas?.id, 'tahun-baru');
});
