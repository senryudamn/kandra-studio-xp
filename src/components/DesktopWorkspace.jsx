import { useI18n } from '../hooks/useI18n.jsx';
import { BRAND_INFO } from '../modules/config.js';
import { Folder } from './reactbits/Folder.jsx';

const NATAL_SNOWFLAKES = [
  { left: '6%', size: 4, dur: '11s', delay: '-2s', op: 0.72 },
  { left: '14%', size: 6, dur: '14s', delay: '-8s', op: 0.85 },
  { left: '21%', size: 3, dur: '9.5s', delay: '-5s', op: 0.6 },
  { left: '29%', size: 5, dur: '12.5s', delay: '-1s', op: 0.78 },
  { left: '36%', size: 4, dur: '10.5s', delay: '-7s', op: 0.65 },
  { left: '44%', size: 7, dur: '15.5s', delay: '-3s', op: 0.88 },
  { left: '51%', size: 3, dur: '9s', delay: '-6s', op: 0.55 },
  { left: '58%', size: 5, dur: '13s', delay: '-10s', op: 0.82 },
  { left: '64%', size: 4, dur: '11.5s', delay: '-4s', op: 0.7 },
  { left: '72%', size: 6, dur: '14.5s', delay: '-9s', op: 0.84 },
  { left: '79%', size: 3, dur: '10s', delay: '-2.5s', op: 0.62 },
  { left: '85%', size: 5, dur: '12s', delay: '-6.5s', op: 0.76 },
  { left: '92%', size: 6, dur: '13.5s', delay: '-4.5s', op: 0.85 },
  { left: '9%', size: 8, dur: '17s', delay: '-12s', op: 0.45 },
  { left: '33%', size: 8, dur: '16.5s', delay: '-14s', op: 0.42 },
  { left: '55%', size: 7, dur: '15s', delay: '-11s', op: 0.5 },
  { left: '76%', size: 8, dur: '18s', delay: '-15s', op: 0.48 },
  { left: '96%', size: 4, dur: '10.8s', delay: '-3.8s', op: 0.74 }
];

function NatalDesktopOrnaments() {
  return (
    <div className="xp-natal-ornaments" aria-hidden="true">
      {/* Salju lembut berjatuhan */}
      <div className="xp-natal-snow-layer">
        {NATAL_SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="xp-natal-snowflake"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animationDuration: flake.dur,
              animationDelay: flake.delay,
              opacity: flake.op
            }}
          />
        ))}
      </div>

      {/* Garland cemara & lampu Natal di sudut kanan atas */}
      <svg
        className="xp-natal-garland"
        viewBox="0 0 540 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M120 0 C210 62, 325 74, 540 24 L540 0 Z"
          fill="#143322"
          opacity="0.96"
        />
        <path
          d="M155 0 C235 48, 345 58, 540 14"
          stroke="#1e4d33"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M168 6 C250 56, 360 66, 536 22"
          stroke="#c9a45c"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          fill="none"
        />
        {[
          { x: 208, y: 22, r: 9, fill: '#b91c1c' },
          { x: 274, y: 40, r: 10, fill: '#d4af37' },
          { x: 342, y: 48, r: 9, fill: '#dc2626' },
          { x: 410, y: 44, r: 10, fill: '#eab308' },
          { x: 478, y: 31, r: 9, fill: '#b91c1c' }
        ].map((bauble, i) => (
          <g key={`gar-b-${i}`}>
            <line
              x1={bauble.x}
              y1={bauble.y - 11}
              x2={bauble.x}
              y2={bauble.y - 4}
              stroke="#fde68a"
              strokeWidth="1.6"
            />
            <circle cx={bauble.x} cy={bauble.y} r={bauble.r} fill={bauble.fill} />
            <circle cx={bauble.x - 2.5} cy={bauble.y - 2.5} r={bauble.r * 0.28} fill="#fef3c7" opacity="0.65" />
          </g>
        ))}
        {[185, 240, 308, 376, 444, 512].map((lx, i) => (
          <g key={`gar-l-${i}`}>
            <circle cx={lx} cy={22 + (i % 3) * 10} r="7" fill="#fef08a" opacity="0.28" />
            <circle cx={lx} cy={22 + (i % 3) * 10} r="3.4" fill="#fef9c3" className="xp-natal-twinkle" />
          </g>
        ))}
      </svg>

      {/* Pohon Natal berlapis, Bintang Emas, & Kado Natal di kanan bawah */}
      <svg
        className="xp-natal-scene"
        viewBox="0 0 380 390"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Pohon pendamping di belakang kiri */}
        <polygon points="96,154 44,264 148,264" fill="#102a1b" />
        <polygon points="96,184 34,296 158,296" fill="#143522" />
        <polygon points="96,216 26,330 166,330" fill="#0f291a" />
        <rect x="86" y="328" width="20" height="24" fill="#451a03" />

        {/* Batang Pohon Utama */}
        <rect x="218" y="308" width="32" height="46" rx="2" fill="#5c2b0c" />

        {/* 4 Tingkat Daun Cemara Pohon Natal Utama */}
        <polygon points="234,194 114,322 354,322" fill="#123822" />
        <polygon points="234,152 132,268 336,268" fill="#17452a" />
        <polygon points="234,112 152,216 316,216" fill="#1b5434" />
        <polygon points="234,74 176,162 292,162" fill="#21633d" />

        {/* Sentuhan salju halus di ujung ranting pohon */}
        <path
          d="M176,162 Q204,152 234,160 Q264,152 292,162 Q265,168 234,165 Q203,168 176,162 Z"
          fill="#f8fafc"
          opacity="0.82"
        />
        <path
          d="M152,216 Q192,204 234,214 Q276,204 316,216 Q278,223 234,219 Q190,223 152,216 Z"
          fill="#f8fafc"
          opacity="0.78"
        />
        <path
          d="M132,268 Q182,254 234,266 Q286,254 336,268 Q288,276 234,271 Q180,276 132,268 Z"
          fill="#f8fafc"
          opacity="0.75"
        />

        {/* Untaian rantai emas pohon */}
        <path
          d="M196 136 Q234 156 272 134 M168 190 Q234 218 300 188 M146 244 Q234 276 322 242 M126 298 Q234 330 342 296"
          stroke="#d4af37"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.88"
        />

        {/* Bola ornamen & lampu berkelip di pohon */}
        {[
          { x: 222, y: 128, r: 6.5, c: '#dc2626' },
          { x: 252, y: 146, r: 6, c: '#fde047' },
          { x: 196, y: 184, r: 7.5, c: '#f59e0b' },
          { x: 242, y: 196, r: 8, c: '#b91c1c' },
          { x: 280, y: 198, r: 6.5, c: '#fef08a' },
          { x: 170, y: 242, r: 8, c: '#dc2626' },
          { x: 214, y: 254, r: 7, c: '#d4af37' },
          { x: 266, y: 248, r: 8.5, c: '#991b1b' },
          { x: 304, y: 256, r: 7, c: '#fde047' },
          { x: 156, y: 298, r: 8.5, c: '#eab308' },
          { x: 204, y: 304, r: 9, c: '#b91c1c' },
          { x: 260, y: 302, r: 8, c: '#fef08a' },
          { x: 314, y: 300, r: 8, c: '#dc2626' }
        ].map((o, i) => (
          <g key={`tree-orn-${i}`}>
            <circle cx={o.x} cy={o.y} r={o.r} fill={o.c} />
            <circle cx={o.x - 2} cy={o.y - 2} r={o.r * 0.3} fill="#ffffff" opacity="0.65" />
          </g>
        ))}

        {/* Bintang Puncak Pohon Natal */}
        <circle cx="234" cy="60" r="24" fill="#fde047" opacity="0.22" />
        <polygon
          points="234,36 240,51 256,51 243,60 248,75 234,66 220,75 225,60 212,51 228,51"
          fill="#fde047"
          stroke="#b45309"
          strokeWidth="1.5"
        />

        {/* Gundukan Salju Dasar */}
        <ellipse cx="220" cy="364" rx="158" ry="26" fill="#f1f5f9" />
        <ellipse cx="220" cy="370" rx="150" ry="18" fill="#e2e8f0" />

        {/* Kado 1: Kado Burgundy & Pita Emas */}
        <g transform="translate(128, 314)">
          <rect x="0" y="10" width="54" height="44" rx="3" fill="#991b1b" stroke="#450a0d" strokeWidth="1.5" />
          <rect x="-2" y="6" width="58" height="10" rx="2" fill="#b91c1c" stroke="#450a0d" strokeWidth="1.2" />
          <rect x="22" y="6" width="10" height="48" fill="#fde047" />
          <rect x="0" y="27" width="54" height="8" fill="#eab308" />
          <path d="M27 6 C17 -4, 9 4, 23 8 Z" fill="#fde047" />
          <path d="M27 6 C37 -4, 45 4, 31 8 Z" fill="#eab308" />
        </g>

        {/* Kado 2: Kado Krem & Pita Merah */}
        <g transform="translate(192, 326)">
          <rect x="0" y="8" width="46" height="36" rx="3" fill="#f5ecd8" stroke="#854d0e" strokeWidth="1.5" />
          <rect x="-2" y="5" width="50" height="9" rx="2" fill="#fffbeb" stroke="#854d0e" strokeWidth="1.2" />
          <rect x="19" y="5" width="8" height="39" fill="#b91c1c" />
          <rect x="0" y="22" width="46" height="7" fill="#dc2626" />
          <path d="M23 5 C15 -3, 8 4, 19 7 Z" fill="#dc2626" />
          <path d="M23 5 C31 -3, 38 4, 27 7 Z" fill="#991b1b" />
        </g>

        {/* Kado 3: Kado Hijau Cemara & Pita Krem */}
        <g transform="translate(262, 306)">
          <rect x="0" y="10" width="60" height="48" rx="3" fill="#166534" stroke="#052e16" strokeWidth="1.5" />
          <rect x="-2" y="6" width="64" height="10" rx="2" fill="#15803d" stroke="#052e16" strokeWidth="1.2" />
          <rect x="25" y="6" width="10" height="52" fill="#fef3c7" />
          <rect x="0" y="29" width="60" height="8" fill="#fde68a" />
          <path d="M30 6 C19 -5, 10 4, 25 8 Z" fill="#fef3c7" />
          <path d="M30 6 C41 -5, 50 4, 35 8 Z" fill="#fde68a" />
        </g>
      </svg>
    </div>
  );
}

export function DesktopWorkspace({
  commentsCount,
  galleryCount,
  isPro,
  uiTheme = 'xp',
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
  const { t } = useI18n();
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
      {uiTheme === 'event-natal' && <NatalDesktopOrnaments />}

      <div className="xp-desktop-icons" aria-label="Pintasan Desktop Kandra Studio">
        <button type="button" className="xp-shortcut" onClick={onOpenBooth}>
          <span className="xp-shortcut-art xp-art-booth" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-kandra-mark" />
            </svg>
          </span>
          <span className="xp-shortcut-label">{t('desktop.studio')}</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenReels}>
          <span className="xp-shortcut-art xp-art-reel" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-reel" />
            </svg>
          </span>
          <span className="xp-shortcut-label">{t('desktop.reels')}</span>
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
                title={`${t('cal.eventActive')}: ${activeEvent.name}`}
              />
            )}
          </span>
          <span className="xp-shortcut-label">{t('desktop.calendar')}</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenAbout}>
          <span className="xp-shortcut-art xp-art-note" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-notepad" />
            </svg>
          </span>
          <span className="xp-shortcut-label">{t('desktop.guide')}</span>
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
          <span className="xp-shortcut-label">{t('desktop.guestbook')}</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenPlayer}>
          <span className="xp-shortcut-art xp-art-music" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-music" />
            </svg>
          </span>
          <span className="xp-shortcut-label">{t('desktop.music')}</span>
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
          <span className="xp-shortcut-label">{t('desktop.gallery')}</span>
        </button>

        <button type="button" className="xp-shortcut" onClick={onOpenLdr}>
          <span className="xp-shortcut-art xp-art-ldr" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-ldr" />
            </svg>
          </span>
          <span className="xp-shortcut-label">{t('desktop.ldr')}</span>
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
          <span className="xp-shortcut-label">{isPro ? t('desktop.proActive') : t('desktop.pro')}</span>
        </button>

        {/* Ikon Tambahan: Trakteer Support, Instagram & TikTok Kandra Studio */}
        <button type="button" className="xp-shortcut" onClick={onOpenSupport}>
          <span className="xp-shortcut-art xp-art-trakteer" aria-hidden="true">
            <svg className="ico ico-desktop">
              <use href="#ico-trakteer" />
            </svg>
          </span>
          <span className="xp-shortcut-label">{t('desktop.support')}</span>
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
