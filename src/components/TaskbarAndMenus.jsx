import { useEffect, useState } from 'react';
import { BRAND_INFO, UI_THEMES } from '../modules/config.js';
import { PRINT_TEMPLATES } from '../modules/renderer.js';
import { isThemeUnlockedForDate } from '../modules/eventCalendar.js';
import { CURRENT_RELEASE } from '../modules/whatsNew.js';

export function Taskbar({
  windows,
  playerState,
  startMenuOpen,
  uiTheme = 'xp',
  activeEvent = null,
  themeMenuOpen = false,
  onToggleStart,
  onToggleWindow,
  onOpenCalendar,
  onToggleVolume,
  onToggleThemeMenu,
  onOpenSupport
}) {
  const activeSkinMeta = UI_THEMES.find((t) => t.id === uiTheme) || UI_THEMES[0];
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const taskButtons = [
    { id: 'about', label: 'Tentang', fullLabel: 'Tentang Kandra', icon: 'ico-notepad' },
    { id: 'booth', label: 'Studio', fullLabel: 'Kandra Studio', icon: 'ico-kandra-mark' },
    { id: 'reels', label: 'Reels', fullLabel: 'Kandra Reels (IG & TikTok)', icon: 'ico-reel' },
    { id: 'calendar', label: 'Kalender', fullLabel: 'Kalender Event Nasional', icon: 'ico-calendar' },
    { id: 'comments', label: 'Komentar', fullLabel: 'Komentar Pengunjung', icon: 'ico-folder' },
    { id: 'player', label: 'Musik', fullLabel: 'Kandra Player', icon: 'ico-music' }
  ].filter((item) => windows[item.id]?.open);

  return (
    <footer className="xp-taskbar" role="navigation" aria-label="Taskbar Sistem">
      <button
        type="button"
        id="btnStartMenu"
        className={`xp-start-btn ${startMenuOpen ? 'active' : ''}`}
        onClick={onToggleStart}
        aria-expanded={startMenuOpen}
        aria-haspopup="menu"
      >
        <svg className="ico ico-start" aria-hidden="true">
          <use href="#ico-xp-flag" />
        </svg>
        <span>Start</span>
      </button>

      <div className="xp-taskbar-tasks">
        {taskButtons.map((tb) => {
          const isActive = windows[tb.id].open && !windows[tb.id].minimized;
          return (
            <button
              key={tb.id}
              type="button"
              className={`xp-task-btn ${isActive ? 'active' : ''}`}
              onClick={() => onToggleWindow(tb.id)}
              title={tb.fullLabel}
            >
              <svg className="ico" aria-hidden="true">
                <use href={`#${tb.icon}`} />
              </svg>
              <span>{tb.label}</span>
            </button>
          );
        })}
      </div>

      <div className="xp-systray">
        <button
          type="button"
          className={`tray-icon-btn tray-theme-btn ${themeMenuOpen ? 'active' : ''}`}
          onClick={onToggleThemeMenu}
          title={`Tema Tampilan Web: ${activeSkinMeta.name}`}
          aria-label="Ganti tema tampilan web"
          aria-expanded={themeMenuOpen}
        >
          <svg className="ico" aria-hidden="true">
            <use href="#ico-palette" />
          </svg>
        </button>

        <button
          type="button"
          className="tray-icon-btn"
          onClick={onOpenSupport}
          title="Dukung Kreator (Trakteer)"
          aria-label="Dukung kreator di Trakteer"
        >
          <svg className="ico" aria-hidden="true">
            <use href="#ico-support" />
          </svg>
        </button>

        <button
          type="button"
          className="tray-icon-btn"
          onClick={onToggleVolume}
          title="Atur Volume & Mute"
          aria-label="Pengaturan suara dan volume"
        >
          <svg className="ico" aria-hidden="true">
            <use href={playerState.isMuted ? '#ico-volume-mute' : '#ico-volume'} />
          </svg>
        </button>

        {activeEvent && (
          <button
            type="button"
            className="tray-event-pill"
            style={{ backgroundColor: activeEvent.accentHex }}
            onClick={onOpenCalendar}
            title={`Event Aktif: ${activeEvent.name} (Klik untuk buka Kalender)`}
          >
            {activeEvent.badge}
          </button>
        )}

        <button
          type="button"
          className="tray-clock tray-clock-btn"
          onClick={onOpenCalendar}
          title="Buka Kalender Event Nasional & Islami"
          aria-label="Buka Kalender Event Kandra"
        >
          <time dateTime={clock}>{clock}</time>
        </button>
      </div>
    </footer>
  );
}

export function StartMenu({
  open,
  isPro,
  onOpenWindow,
  onOpenModal,
  onOpenWhatsNew,
  onOpenPro,
  onClose
}) {
  if (!open) return null;

  return (
    <div id="xpStartMenu" className="xp-start-menu" role="menu" aria-label="Menu Start Kandra Studio">
      <div className="start-menu-header">
        <div className="start-avatar" aria-hidden="true">
          <svg className="ico ico-start-avatar">
            <use href="#ico-kandra-mark" />
          </svg>
        </div>
        <div>
          <div className="start-user-name">{BRAND_INFO.brandName}</div>
          <div className="start-user-sub">
            {isPro ? 'Edisi Kandra Pro Aktif' : `Dibuat oleh ${BRAND_INFO.creatorHandle}`}
          </div>
        </div>
      </div>

      <div className="start-menu-body">
        <div className="start-col-left">
          <button type="button" className="start-item" onClick={() => onOpenWindow('booth')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-kandra-mark" />
            </svg>
            <div>
              <strong>Buka Kandra Studio</strong>
              <span>Gestur, Strip &amp; {PRINT_TEMPLATES.length} Bingkai</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenWindow('reels')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-reel" />
            </svg>
            <div>
              <strong>Buka Kandra Reels</strong>
              <span>Carousel IG, TikTok &amp; Video (Gratis)</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenWindow('calendar')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-calendar" />
            </svg>
            <div>
              <strong>Kalender Event Nasional</strong>
              <span>Penanda hari besar &amp; tema otomatis</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenModal('ldr')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-ldr" />
            </svg>
            <div>
              <strong>Foto Bareng LDR</strong>
              <span>Peer-to-Peer 2–6 Kamera</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenWindow('about')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-notepad" />
            </svg>
            <div>
              <strong>Panduan &amp; Tentang</strong>
              <span>Cara pakai dalam 3 langkah</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenWindow('comments')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-folder" />
            </svg>
            <div>
              <strong>Komentar Pengunjung</strong>
              <span>Buku tamu real-time</span>
            </div>
          </button>
        </div>

        <div className="start-col-right">
          <button type="button" className="start-item-sm" onClick={() => onOpenModal('gallery')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span>Galeri Sesi Foto</span>
          </button>

          <button type="button" className="start-item-sm" onClick={() => onOpenWindow('player')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-music" />
            </svg>
            <span>Pemutar Musik XP</span>
          </button>

          <button type="button" className="start-item-sm" onClick={() => onOpenModal('setup')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-setup" />
            </svg>
            <span>Control Panel</span>
          </button>

          <button type="button" className="start-item-sm" onClick={onOpenWhatsNew}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-kandra-mark" />
            </svg>
            <span>Update v{CURRENT_RELEASE.version} (Baru!)</span>
          </button>

          <button type="button" className="start-item-sm" onClick={onOpenPro}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span>{isPro ? 'Status Kandra Pro' : 'Upgrade Kandra Pro'}</span>
          </button>

          <button type="button" className="start-item-sm" onClick={() => onOpenModal('support')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-copy" />
            </svg>
            <span>Dukung via Trakteer</span>
          </button>
        </div>
      </div>

      <div className="start-menu-footer">
        <button type="button" className="start-power-btn" onClick={onClose}>
          <svg className="ico" aria-hidden="true">
            <use href="#ico-power" />
          </svg>
          <span>Tutup Menu</span>
        </button>
      </div>
    </div>
  );
}

export function VolumePopup({ open, playerState, onSetVolume, onToggleMute }) {
  if (!open) return null;

  return (
    <div id="xpVolumePopup" className="xp-volume-popup" role="dialog" aria-label="Kontrol Volume">
      <div className="text-[11px] font-bold font-mono text-[#0a246a]">Volume Master</div>
      <label className="sr-only" htmlFor="masterVolSlider">
        Volume suara
      </label>
      <input
        id="masterVolSlider"
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={playerState.volume}
        onChange={(e) => onSetVolume(e.target.value)}
        className="w-full"
      />
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <button type="button" className="win-btn" onClick={onToggleMute}>
          {playerState.isMuted ? 'Nyalakan Suara' : 'Bisukan (Mute)'}
        </button>
        <span className="font-mono font-bold">
          {playerState.isMuted ? 'MUTE' : `${Math.round((playerState.volume || 0) * 100)}%`}
        </span>
      </div>
    </div>
  );
}

export function ThemePopup({ open, currentTheme = 'xp', onSelectTheme, onOpenCalendar, onClose }) {
  if (!open) return null;
  const now = new Date();
  const visibleThemes = UI_THEMES.filter(
    (t) => !t.isEventTheme || isThemeUnlockedForDate(t.id, now) || t.id === currentTheme
  );

  return (
    <div
      id="xpThemePopup"
      className="xp-volume-popup xp-theme-popup"
      role="dialog"
      aria-label="Pilih Tema Tampilan Studio"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-400/50 pb-1.5">
        <span className="text-[11px] font-bold font-mono vol-popup-title">Tema Tampilan Web</span>
        <button type="button" className="text-[10px] font-mono underline opacity-80" onClick={onClose}>
          Tutup
        </button>
      </div>
      <div className="flex flex-col gap-1.5 max-h-[55dvh] overflow-y-auto">
        {visibleThemes.map((theme) => {
          const active = theme.id === currentTheme;
          const unlocked = isThemeUnlockedForDate(theme.id, now);
          return (
            <button
              key={theme.id}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                if (!unlocked) return;
                onSelectTheme(theme.id);
                onClose?.();
              }}
              className={`flex items-start gap-2.5 rounded-[4px] border p-2 text-left transition-colors ${
                !unlocked
                  ? 'border-slate-300 bg-slate-100/75 text-slate-500 cursor-not-allowed'
                  : active
                    ? 'border-[#2563eb] bg-[#dbeafe] text-[#0a246a]'
                    : 'border-slate-400/60 bg-white/80 text-slate-900 hover:border-[#2563eb]'
              }`}
            >
              <span
                className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border border-slate-700"
                style={{ backgroundColor: theme.swatch }}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[11px] font-bold leading-tight">
                  {theme.name} {active ? '✓' : ''}{theme.isEventTheme ? ' (EVENT)' : ''}
                </span>
                <span className="block text-[10px] opacity-80 leading-snug mt-0.5">
                  {theme.desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => {
          onClose?.();
          onOpenCalendar?.();
        }}
        className="win-btn w-full justify-center text-[10.5px] mt-1"
      >
        Lihat Jadwal Event di Kalender
      </button>
    </div>
  );
}
