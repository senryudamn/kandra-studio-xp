import { useEffect, useState } from 'react';
import { BRAND_INFO } from '../modules/config.js';
import { PRINT_TEMPLATES } from '../modules/renderer.js';
import { CURRENT_RELEASE } from '../modules/whatsNew.js';

export function Taskbar({
  windows,
  playerState,
  startMenuOpen,
  onToggleStart,
  onToggleWindow,
  onToggleVolume,
  onOpenSupport
}) {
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
    { id: 'booth', label: 'Photobooth', fullLabel: 'Kandra Studio', icon: 'ico-kandra-mark' },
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

        <time className="tray-clock" dateTime={clock}>
          {clock}
        </time>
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
