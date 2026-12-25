import { useEffect, useMemo, useState } from 'react';
import { useWindowDrag } from '../hooks/useWindowDrag.js';
import {
  diffDays,
  formatShortIdDate,
  getActiveEventForDate,
  getEventsForYear,
  getHijriParts,
  getMonthCalendarDays,
  getNextUpcomingEvent
} from '../modules/eventCalendar.js';
import { renderTemplatePreviewDataUrl } from '../modules/renderer.js';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const WEEKDAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const HIJRI_MONTHS = [
  '', 'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir',
  'Rajab', 'Syaban', 'Ramadhan', 'Syawal', 'Dzulqadah', 'Dzulhijjah'
];

export function CalendarWindow({
  winState,
  currentUiTheme = 'xp',
  onFocus,
  onMinimize,
  onClose,
  onActivateEventBundle
}) {
  const hidden = !winState?.open || winState?.minimized;
  const { windowRef, dragStyle, handleTitlebarPointerDown } = useWindowDrag({ onFocus });

  const [todayDate, setTodayDate] = useState(() => new Date());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setTodayDate(new Date()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const activeEvent = useMemo(() => getActiveEventForDate(todayDate), [todayDate]);
  const nextEvent = useMemo(() => getNextUpcomingEvent(todayDate, { themedOnly: true }), [todayDate]);
  const calendarCells = useMemo(
    () => getMonthCalendarDays(viewYear, viewMonth, todayDate),
    [viewYear, viewMonth, todayDate]
  );
  const yearEvents = useMemo(() => getEventsForYear(viewYear), [viewYear]);

  const selectedCell = useMemo(() => {
    const sy = selectedDay.getFullYear();
    const sm = selectedDay.getMonth();
    const sd = selectedDay.getDate();
    return (
      calendarCells.find((c) => c.year === sy && c.month === sm && c.day === sd) ||
      calendarCells.find((c) => c.isToday) ||
      calendarCells.find((c) => c.inMonth)
    );
  }, [calendarCells, selectedDay]);

  const selectedHijri = useMemo(() => getHijriParts(selectedDay), [selectedDay]);

  const inspectedEvent = useMemo(() => {
    if (selectedCell?.events?.length) return selectedCell.events[0];
    if (selectedCell?.activeThemeEvent) return selectedCell.activeThemeEvent;
    return activeEvent || nextEvent || yearEvents[0] || null;
  }, [selectedCell, activeEvent, nextEvent, yearEvents]);

  const inspectedUnlocked = Boolean(
    inspectedEvent &&
      inspectedEvent.hasTheme &&
      activeEvent &&
      activeEvent.instanceKey === inspectedEvent.instanceKey
  );

  const inspectedFrameThumb = useMemo(() => {
    if (hidden || !inspectedEvent?.frameId) return '';
    return renderTemplatePreviewDataUrl(inspectedEvent.frameId, false);
  }, [hidden, inspectedEvent?.frameId]);

  if (hidden) return null;

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1, 12, 0, 0, 0);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const jumpToEvent = (ev) => {
    setViewYear(ev.eventDate.getFullYear());
    setViewMonth(ev.eventDate.getMonth());
    setSelectedDay(ev.eventDate);
  };

  return (
    <section
      ref={windowRef}
      id="winCalendar"
      style={dragStyle}
      className="xp-window win-calendar"
      aria-label="Kalender Event Nasional Kandra"
      onPointerDown={onFocus}
    >
      <div className="xp-titlebar" onPointerDown={handleTitlebarPointerDown}>
        <div className="titlebar-left">
          <svg className="ico" aria-hidden="true">
            <use href="#ico-calendar" />
          </svg>
          <span className="titlebar-text">
            Kalender_Event_Nasional.exe - {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
        </div>
        <div className="titlebar-controls">
          <button
            type="button"
            className="xp-ctrl-btn"
            aria-label="Minimize Kalender"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize?.();
            }}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-min" />
            </svg>
          </button>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            aria-label="Tutup Kalender"
            onClick={(e) => {
              e.stopPropagation();
              onClose?.();
            }}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>
      </div>

      <div className="calendar-workspace">
        {/* Status Banner Hari Ini */}
        <div className="calendar-status-banner">
          {activeEvent ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: activeEvent.accentHex }}
                  >
                    EVENT AKTIF: {activeEvent.badge}
                  </span>
                  <strong className="font-mono text-xs text-slate-900">
                    {activeEvent.name} ({formatShortIdDate(activeEvent.windowStart)} s/d {formatShortIdDate(activeEvent.windowEnd)})
                  </strong>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-700">
                  Tema website otomatis aktif ({currentUiTheme === activeEvent.themeId ? 'Sudah Aktif' : 'Siap Dipakai'}) &amp; bingkai eksklusif terbuka sampai akhir event.
                </p>
              </div>
              <button
                type="button"
                className="win-btn btn-primary shrink-0"
                onClick={() => onActivateEventBundle?.(activeEvent)}
              >
                Pakai Tema &amp; Bingkai {activeEvent.badge}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="rounded bg-slate-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  HARI NORMAL
                </span>{' '}
                <strong className="font-mono text-xs text-slate-900">
                  {nextEvent
                    ? `Menuju ${nextEvent.name} (${formatShortIdDate(nextEvent.eventDate)}) • H-${Math.max(1, diffDays(nextEvent.eventDate, todayDate))}`
                    : 'Tidak ada event aktif hari ini'}
                </strong>
                <p className="mt-0.5 text-[11px] text-slate-700">
                  Tema event otomatis mati setelah masa acara lewat dan bingkai eksklusif event terkunci hingga periode berikutnya.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Layout 2 Kolom: Kiri Grid 12-Bulan, Kanan Detail Event & Agenda Tahun */}
        <div className="calendar-body-grid">
          <div className="calendar-grid-panel">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1">
                <button type="button" className="win-btn" onClick={() => shiftMonth(-1)} aria-label="Bulan sebelumnya">
                  &lt;
                </button>
                <strong className="font-mono text-sm px-2 min-w-[146px] text-center text-slate-900">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </strong>
                <button type="button" className="win-btn" onClick={() => shiftMonth(1)} aria-label="Bulan berikutnya">
                  &gt;
                </button>
              </div>
              <button
                type="button"
                className="win-btn"
                onClick={() => {
                  const now = new Date();
                  setViewYear(now.getFullYear());
                  setViewMonth(now.getMonth());
                  setSelectedDay(now);
                }}
              >
                Hari Ini
              </button>
            </div>

            <div className="calendar-weekdays" aria-hidden="true">
              {WEEKDAY_NAMES.map((dName, i) => (
                <div key={dName} className={`calendar-weekday ${i === 0 ? 'is-sun' : ''}`}>
                  {dName}
                </div>
              ))}
            </div>

            <div className="calendar-cells" role="grid" aria-label={`Tanggal ${MONTH_NAMES[viewMonth]} ${viewYear}`}>
              {calendarCells.map((cell) => {
                const isSelected =
                  selectedDay.getFullYear() === cell.year &&
                  selectedDay.getMonth() === cell.month &&
                  selectedDay.getDate() === cell.day;
                const firstEv = cell.events[0] || null;
                return (
                  <button
                    key={`${cell.year}-${cell.month}-${cell.day}`}
                    type="button"
                    onClick={() => {
                      setSelectedDay(cell.date);
                      if (!cell.inMonth) {
                        setViewYear(cell.year);
                        setViewMonth(cell.month);
                      }
                    }}
                    className={[
                      'calendar-day-btn',
                      cell.inMonth ? 'in-month' : 'out-month',
                      cell.isToday ? 'is-today' : '',
                      isSelected ? 'is-selected' : '',
                      cell.isSunday ? 'is-sunday' : '',
                      cell.activeThemeEvent ? 'in-event-window' : ''
                    ].join(' ')}
                    style={
                      cell.activeThemeEvent
                        ? { '--ev-color': cell.activeThemeEvent.accentHex }
                        : undefined
                    }
                  >
                    <span className="calendar-day-num">{cell.day}</span>
                    {firstEv && (
                      <span
                        className="calendar-day-pill"
                        style={{ backgroundColor: firstEv.accentHex }}
                        title={firstEv.name}
                      >
                        {firstEv.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="calendar-side-panel">
            <div className="rounded border border-[#aca899] bg-white p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-1.5">
                <div>
                  <div className="font-mono text-xs font-bold text-slate-900">
                    {formatShortIdDate(selectedDay)}
                  </div>
                  <div className="font-mono text-[10.5px] text-slate-600">
                    {selectedHijri.hDay} {HIJRI_MONTHS[selectedHijri.hMonth] || ''} {selectedHijri.hYear} H
                  </div>
                </div>
                {inspectedEvent && (
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                    style={{ backgroundColor: inspectedEvent.accentHex }}
                  >
                    {inspectedEvent.badge}
                  </span>
                )}
              </div>

              {inspectedEvent ? (
                <div className="space-y-2">
                  <div>
                    <strong className="font-mono text-xs text-slate-900">{inspectedEvent.name}</strong>
                    <p className="text-[11px] text-slate-700 leading-snug mt-0.5">{inspectedEvent.desc}</p>
                    <div className="mt-1 font-mono text-[10px] text-slate-600">
                      Periode Otomatis: {formatShortIdDate(inspectedEvent.windowStart)} -{' '}
                      {formatShortIdDate(inspectedEvent.windowEnd)}
                    </div>
                  </div>

                  {inspectedEvent.hasTheme && inspectedFrameThumb && (
                    <div className="flex items-center gap-2.5 rounded border border-slate-300 bg-slate-50 p-2">
                      <img
                        src={inspectedFrameThumb}
                        alt={`Bingkai ${inspectedEvent.name}`}
                        className={`h-20 w-14 object-contain rounded border border-slate-300 bg-white shrink-0 ${
                          inspectedUnlocked ? '' : 'grayscale opacity-60'
                        }`}
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold text-white ${
                            inspectedUnlocked ? 'bg-[#15803d]' : 'bg-slate-600'
                          }`}
                        >
                          {inspectedUnlocked
                            ? 'TERBUKA SEKARANG'
                            : diffDays(inspectedEvent.windowStart, todayDate) > 0
                              ? `TERKUNCI • H-${diffDays(inspectedEvent.windowStart, todayDate)}`
                              : 'TERKUNCI • EVENT LEWAT'}
                        </span>
                        <div className="text-[10.5px] text-slate-700">
                          Tema &amp; bingkai eksklusif hanya dapat dipakai saat jendela event aktif.
                        </div>
                        <button
                          type="button"
                          disabled={!inspectedUnlocked}
                          onClick={() => onActivateEventBundle?.(inspectedEvent)}
                          className="win-btn btn-primary w-full text-[10.5px]"
                        >
                          {inspectedUnlocked ? 'Aktifkan Tema & Bingkai' : 'Terkunci (Di Luar Event)'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-slate-600">Pilih tanggal event di kalender.</p>
              )}
            </div>

            <div className="rounded border border-[#aca899] bg-white p-2.5">
              <strong className="block font-mono text-[11px] text-[#0a246a] mb-1.5">
                Daftar Event {viewYear} (Klik untuk lompat)
              </strong>
              <div className="calendar-agenda-list">
                {yearEvents.map((ev) => {
                  const isLive = activeEvent && activeEvent.instanceKey === ev.instanceKey;
                  const daysAway = diffDays(ev.eventDate, todayDate);
                  return (
                    <button
                      key={ev.instanceKey}
                      type="button"
                      onClick={() => jumpToEvent(ev)}
                      className={`calendar-agenda-item ${isLive ? 'is-live' : ''}`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: ev.accentHex }} />
                      <span className="min-w-0 flex-1 truncate font-bold text-slate-900">{ev.name}</span>
                      <span className="font-mono text-[10px] text-slate-600 shrink-0">
                        {formatShortIdDate(ev.eventDate)}
                        {isLive ? ' (AKTIF)' : daysAway > 0 ? ` (H-${daysAway})` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
