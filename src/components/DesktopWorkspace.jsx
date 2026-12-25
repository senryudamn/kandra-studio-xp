import { BRAND_INFO } from '../modules/config.js';
import { Folder } from './reactbits/Folder.jsx';

export function DesktopWorkspace({
  commentsCount,
  galleryCount,
  isPro,
  activeEvent = null,
  onOpenBooth,
  onOpenReels,
  onOpenCalendar,
  onOpenAbout,
  onOpenComments,
  onOpenPlayer,
  onOpenGallery,
  onOpenLdr,
  onOpenPro,
  onOpenSupport,
  onClearDesktopMenus
}) {
  return (
    <div
      className="xp-wallpaper"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClearDesktopMenus?.();
      }}
    >
      <div className="xp-bliss-sun" aria-hidden="true" />
      <div className="xp-bliss-hill-far" aria-hidden="true" />
      <div className="xp-bliss-hill-near" aria-hidden="true" />

      <div className="xp-desktop-icons" aria-label="Pintasan Desktop Kandra Studio">
        <button type="button" className="xp-shortcut" onClick={onOpenBooth}>
          <span className="xp-shortcut-art xp-art-booth" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-kandra-mark" />
            </svg>
          </span>
          <span className="xp-shortcut-label">Kandra Studio</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenReels}>
          <span className="xp-shortcut-art xp-art-reel" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-reel" />
            </svg>
          </span>
          <span className="xp-shortcut-label">Kandra Reels</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenCalendar}>
          <span className="xp-shortcut-art xp-art-calendar" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-calendar" />
            </svg>
            {activeEvent && (
              <span
                className="desktop-event-dot"
                style={{ backgroundColor: activeEvent.accentHex }}
                title={`Event aktif: ${activeEvent.name}`}
              />
            )}
          </span>
          <span className="xp-shortcut-label">Kalender</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenAbout}>
          <span className="xp-shortcut-art xp-art-note" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-notepad" />
            </svg>
          </span>
          <span className="xp-shortcut-label">Panduan.txt</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenComments}>
          <Folder
            frontTop="#fde68a"
            frontBottom="#e5a922"
            backColor="#b87e0c"
            borderColor="#784f07"
            size={1}
            count={commentsCount}
          />
          <span className="xp-shortcut-label">Buku Tamu</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenPlayer}>
          <span className="xp-shortcut-art xp-art-music" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-music" />
            </svg>
          </span>
          <span className="xp-shortcut-label">Musik XP</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenGallery}>
          <Folder
            frontTop="#93c5fd"
            frontBottom="#2563eb"
            backColor="#1d4ed8"
            borderColor="#1e3a8a"
            size={1}
            count={galleryCount}
          />
          <span className="xp-shortcut-label">Galeri Foto</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenLdr}>
          <span className="xp-shortcut-art xp-art-ldr" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-ldr" />
            </svg>
          </span>
          <span className="xp-shortcut-label">LDR Bareng</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenPro}>
          <span
            className={`xp-shortcut-art ${isPro ? 'xp-art-pro-active' : 'xp-art-support'}`}
            aria-hidden="true"
          >
            <svg className="ico ico-desktop">
              <use href="#ico-support" />
            </svg>
          </span>
          <span className="xp-shortcut-label">{isPro ? 'Pro Aktif' : 'Kandra Pro'}</span>
        </button>

        {/* Ikon Tambahan: Trakteer Support, Instagram & TikTok Kandra Studio */}
        <button type="button" className="xp-shortcut" onClick={onOpenSupport}>
          <span className="xp-shortcut-art xp-art-trakteer" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-trakteer" />
            </svg>
          </span>
          <span className="xp-shortcut-label">Trakteer</span>
        </button>

        <a
          href={BRAND_INFO.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="xp-shortcut no-underline"
          title="Instagram @kandrastudio.xp"
        >
          <span className="xp-shortcut-art xp-art-instagram" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-instagram" />
            </svg>
          </span>
          <span className="xp-shortcut-label">Instagram</span>
        </a>

        <a
          href={BRAND_INFO.tiktokUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="xp-shortcut no-underline"
          title="TikTok @kandrastudioxp"
        >
          <span className="xp-shortcut-art xp-art-tiktok" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-tiktok" />
            </svg>
          </span>
          <span className="xp-shortcut-label">TikTok</span>
        </a>
      </div>
    </div>
  );
}
