import { useEffect, useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { BRAND_INFO, UI_THEMES } from '../modules/config.js';
import { PRINT_TEMPLATES } from '../modules/renderer.js';
import { isThemeUnlockedForDate } from '../modules/eventCalendar.js';
import { SUPPORTED_LANGUAGES } from '../modules/i18n.js';
import { CURRENT_RELEASE } from '../modules/whatsNew.js';

export function Taskbar({
  windows,
  playerState,
  startMenuOpen,
  uiTheme = 'xp',
  currentLanguage = 'id',
  activeEvent = null,
  themeMenuOpen = false,
  languageMenuOpen = false,
  onToggleStart,
  onToggleWindow,
  onOpenCalendar,
  onToggleVolume,
  onToggleThemeMenu,
  onToggleLanguageMenu,
  onOpenSupport
}) {
  const { t, tr, formatTime } = useI18n();
  const activeSkinMeta = UI_THEMES.find((tm) => tm.id === uiTheme) || UI_THEMES[0];
  const activeLangMeta = SUPPORTED_LANGUAGES.find((l) => l.id === currentLanguage) || SUPPORTED_LANGUAGES[0];
  const [clock, setClock] = useState(() => formatTime(new Date()));

  useEffect(() => {
    setClock(formatTime(new Date()));
    const id = window.setInterval(() => {
      setClock(formatTime(new Date()));
    }, 15000);
    return () => window.clearInterval(id);
  }, [formatTime]);

  const taskButtons = [
    { id: 'about', label: t('nav.about'), fullLabel: tr('Panduan & Tentang'), icon: 'ico-notepad' },
    { id: 'booth', label: t('nav.studio'), fullLabel: 'Kandra Studio', icon: 'ico-kandra-mark' },
    { id: 'reels', label: t('nav.reels'), fullLabel: tr('Carousel IG, TikTok & Video (Gratis)'), icon: 'ico-reel' },
    { id: 'calendar', label: t('nav.calendar'), fullLabel: t('start.openCalendar'), icon: 'ico-calendar' },
    { id: 'comments', label: t('nav.comments'), fullLabel: t('start.openComments'), icon: 'ico-folder' },
    { id: 'player', label: t('nav.player'), fullLabel: t('start.player'), icon: 'ico-music' }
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
        <span>{t('nav.start')}</span>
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
          id="btnTrayLanguage"
          className={`tray-lang-btn ${languageMenuOpen ? 'active' : ''}`}
          onClick={onToggleLanguageMenu}
          title={t('lang.tooltip')}
          aria-label={t('lang.tooltip')}
          aria-expanded={languageMenuOpen}
        >
          {activeLangMeta.code}
        </button>

        <button
          type="button"
          className={`tray-icon-btn tray-theme-btn ${themeMenuOpen ? 'active' : ''}`}
          onClick={onToggleThemeMenu}
          title={`${t('theme.title')}: ${activeSkinMeta.name}`}
          aria-label={t('theme.title')}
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
          title={tr('Dukung Kreator (Trakteer)')}
          aria-label={tr('Dukung Kreator (Trakteer)')}
        >
          <svg className="ico" aria-hidden="true">
            <use href="#ico-support" />
          </svg>
        </button>

        <button
          type="button"
          className="tray-icon-btn"
          onClick={onToggleVolume}
          title={tr('Atur Volume & Mute')}
          aria-label={tr('Atur Volume & Mute')}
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
  const { t, tr } = useI18n();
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
            {isPro ? t('desktop.proActive') : `${BRAND_INFO.creatorHandle}`}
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
              <strong>{t('start.openBooth')}</strong>
              <span>{t('start.openBoothSub')} ({PRINT_TEMPLATES.length})</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenWindow('reels')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-reel" />
            </svg>
            <div>
              <strong>{t('start.openReels')}</strong>
              <span>{t('start.openReelsSub')}</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenWindow('calendar')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-calendar" />
            </svg>
            <div>
              <strong>{t('start.openCalendar')}</strong>
              <span>{t('start.openCalendarSub')}</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenModal('ldr')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-ldr" />
            </svg>
            <div>
              <strong>{t('start.openLdr')}</strong>
              <span>{t('start.openLdrSub')}</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenWindow('about')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-notepad" />
            </svg>
            <div>
              <strong>{t('start.openAbout')}</strong>
              <span>{t('start.openAboutSub')}</span>
            </div>
          </button>

          <button type="button" className="start-item" onClick={() => onOpenWindow('comments')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-folder" />
            </svg>
            <div>
              <strong>{t('start.openComments')}</strong>
              <span>{t('start.openCommentsSub')}</span>
            </div>
          </button>
        </div>

        <div className="start-col-right">
          <button type="button" className="start-item-sm" onClick={() => onOpenModal('gallery')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span>{t('start.gallery')}</span>
          </button>

          <button type="button" className="start-item-sm" onClick={() => onOpenWindow('player')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-music" />
            </svg>
            <span>{t('start.player')}</span>
          </button>

          <button type="button" className="start-item-sm" onClick={() => onOpenModal('setup')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-setup" />
            </svg>
            <span>{t('start.setup')}</span>
          </button>

          <button type="button" className="start-item-sm" onClick={onOpenWhatsNew}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-kandra-mark" />
            </svg>
            <span>v{CURRENT_RELEASE.version} ({t('common.new')})</span>
          </button>

          <button type="button" className="start-item-sm" onClick={onOpenPro}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span>{isPro ? t('start.proActive') : t('start.proUpgrade')}</span>
          </button>

          <button type="button" className="start-item-sm" onClick={() => onOpenModal('support')}>
            <svg className="ico" aria-hidden="true">
              <use href="#ico-copy" />
            </svg>
            <span>{t('start.trakteer')}</span>
          </button>
        </div>
      </div>

      <div className="start-menu-footer">
        <button type="button" className="start-power-btn" onClick={onClose}>
          <svg className="ico" aria-hidden="true">
            <use href="#ico-power" />
          </svg>
          <span>{t('common.closeMenu')}</span>
        </button>
      </div>
    </div>
  );
}

export function VolumePopup({ open, playerState, onSetVolume, onToggleMute }) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div id="xpVolumePopup" className="xp-volume-popup" role="dialog" aria-label={t('volume.title')}>
      <div className="text-[11px] font-bold font-mono text-[#0a246a]">{t('volume.title')}</div>
      <label className="sr-only" htmlFor="masterVolSlider">
        {t('volume.title')}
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
          {playerState.isMuted ? t('volume.unmute') : t('volume.mute')}
        </button>
        <span className="font-mono font-bold">
          {playerState.isMuted ? 'MUTE' : `${Math.round((playerState.volume || 0) * 100)}%`}
        </span>
      </div>
    </div>
  );
}

export function LanguagePopup({ open, currentLanguage = 'id', onSelectLanguage, onClose }) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div
      id="xpLanguagePopup"
      className="xp-volume-popup xp-lang-popup"
      role="dialog"
      aria-label={t('lang.title')}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-400/50 pb-1.5">
        <span className="text-[11px] font-bold font-mono vol-popup-title">{t('lang.title')}</span>
        <button type="button" className="text-[10px] font-mono underline opacity-80" onClick={onClose}>
          {t('common.close')}
        </button>
      </div>
      <p className="text-[10px] opacity-75 leading-snug">{t('lang.hint')}</p>
      <div className="flex flex-col gap-1">
        {SUPPORTED_LANGUAGES.map((langItem) => {
          const active = langItem.id === currentLanguage;
          return (
            <button
              key={langItem.id}
              type="button"
              onClick={() => {
                onSelectLanguage(langItem.id);
                onClose?.();
              }}
              className={`flex items-center justify-between gap-2 rounded-[4px] border px-2.5 py-1.5 text-left transition-colors ${
                active
                  ? 'border-[#2563eb] bg-[#dbeafe] text-[#0a246a]'
                  : 'border-slate-400/60 bg-white/85 text-slate-900 hover:border-[#2563eb]'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9.5px] font-extrabold text-white">
                  {langItem.code}
                </span>
                <span className="font-mono text-[11px] font-bold">{langItem.nativeName}</span>
              </span>
              {active && <span className="font-mono text-[11px] font-bold">✓</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ThemePopup({ open, currentTheme = 'xp', onSelectTheme, onOpenCalendar, onClose }) {
  const { t } = useI18n();
  if (!open) return null;
  const now = new Date();
  const visibleThemes = UI_THEMES.filter(
    (tm) => !tm.isEventTheme || isThemeUnlockedForDate(tm.id, now) || tm.id === currentTheme
  );

  return (
    <div
      id="xpThemePopup"
      className="xp-volume-popup xp-theme-popup"
      role="dialog"
      aria-label={t('theme.title')}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-400/50 pb-1.5">
        <span className="text-[11px] font-bold font-mono vol-popup-title">{t('theme.title')}</span>
        <button type="button" className="text-[10px] font-mono underline opacity-80" onClick={onClose}>
          {t('common.close')}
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
        {t('theme.calendarLink')}
      </button>
    </div>
  );
}
