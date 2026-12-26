import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { isNewReleaseItem } from '../modules/whatsNew.js';
import { isTemplateAvailableForDate } from '../modules/eventCalendar.js';
import {
  PRINT_TEMPLATES,
  STRIP_TEMPLATES,
  renderTemplatePreviewDataUrl
} from '../modules/renderer.js';
import {
  CUSTOM_BLANK_FRAME_ID,
  CUSTOM_BLANK_STRIP_ID,
  getTemplateSlotCount
} from '../modules/frameSlotEngine.js';
import {
  drawSpotifyNowPlayingCard,
  fetchSpotifyTrackMeta,
  parseSpotifyUrl
} from '../modules/spotifyQr.js';

function SpotifyMiniCardPreview({ url, title }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !url) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSpotifyNowPlayingCard(ctx, 1, 1, canvas.width - 2, canvas.height - 2, { url, title });
  }, [url, title]);

  if (!url) return null;

  return (
    <div className="shrink-0 flex flex-col items-center justify-center rounded-[4px] border border-[#aca899] bg-[#f4f1ea] p-1.5">
      <canvas
        ref={canvasRef}
        width={250}
        height={76}
        className="h-[64px] w-[210px] sm:h-[68px] sm:w-[224px] block"
        aria-label="Pratinjau kartu Now Playing QR Spotify"
      />
    </div>
  );
}

export function FramePickerModal({
  open,
  mode = 'freeform',
  activeTemplateId,
  rawComposite = null,
  customFrameConfig = null,
  stripCols = 2,
  stripRows = 2,
  isPro = false,
  spotifySong = { url: '', title: '' },
  onChangeSpotifySong,
  onSelectTemplate,
  onOpenCustomBlankBuilder,
  onClose
}) {
  const { tr } = useI18n();
  const [searchText, setSearchText] = useState('');
  const [spotifyInput, setSpotifyInput] = useState(spotifySong?.url || '');
  const [spotifyTitle, setSpotifyTitle] = useState(spotifySong?.title || '');
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const customTitleEditedRef = useRef(false);
  const lastFetchedUrlRef = useRef('');

  useEffect(() => {
    if (!open) return;
    setSpotifyInput(spotifySong?.url || '');
    setSpotifyTitle(spotifySong?.title || '');
    customTitleEditedRef.current = Boolean(spotifySong?.title);
    lastFetchedUrlRef.current = spotifySong?.url || '';
  }, [open, spotifySong?.url, spotifySong?.title]);

  const parsedSpotify = useMemo(() => parseSpotifyUrl(spotifyInput), [spotifyInput]);

  useEffect(() => {
    if (!open) return undefined;
    const normUrl = parsedSpotify.normalizedUrl;
    if (!parsedSpotify.valid || !normUrl || normUrl === lastFetchedUrlRef.current) {
      return undefined;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsFetchingMeta(true);
      const res = await fetchSpotifyTrackMeta(normUrl);
      if (cancelled) return;
      setIsFetchingMeta(false);
      lastFetchedUrlRef.current = normUrl;
      if (res.ok && res.title && !customTitleEditedRef.current) {
        setSpotifyTitle(res.title);
        onChangeSpotifySong?.({ url: normUrl, title: res.title });
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, parsedSpotify.valid, parsedSpotify.normalizedUrl, onChangeSpotifySong]);

  const handleSpotifyUrlChange = (val) => {
    setSpotifyInput(val);
    const parsed = parseSpotifyUrl(val);
    if (!val.trim()) {
      customTitleEditedRef.current = false;
      lastFetchedUrlRef.current = '';
      setSpotifyTitle('');
      onChangeSpotifySong?.({ url: '', title: '' });
      return;
    }
    if (parsed.valid && parsed.normalizedUrl) {
      if (parsed.normalizedUrl !== lastFetchedUrlRef.current && !customTitleEditedRef.current) {
        setSpotifyTitle('');
      }
      onChangeSpotifySong?.({
        url: parsed.normalizedUrl,
        title: customTitleEditedRef.current ? spotifyTitle : ''
      });
    }
  };

  const handleSpotifyTitleChange = (val) => {
    setSpotifyTitle(val);
    customTitleEditedRef.current = Boolean(val.trim());
    if (parsedSpotify.valid && parsedSpotify.normalizedUrl) {
      onChangeSpotifySong?.({ url: parsedSpotify.normalizedUrl, title: val });
    }
  };

  const handleClearSpotify = () => {
    setSpotifyInput('');
    setSpotifyTitle('');
    setIsFetchingMeta(false);
    customTitleEditedRef.current = false;
    lastFetchedUrlRef.current = '';
    onChangeSpotifySong?.({ url: '', title: '' });
  };

  const isStrip = mode === 'strip';
  const templates = isStrip ? STRIP_TEMPLATES : PRINT_TEMPLATES;
  const customBlankId = isStrip ? CUSTOM_BLANK_STRIP_ID : CUSTOM_BLANK_FRAME_ID;

  const filteredTemplates = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.desc && t.desc.toLowerCase().includes(q))
    );
  }, [templates, searchText]);

  if (!open) return null;

  return (
    <div
      id="framePickerModal"
      className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/82 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Galeri Visual Desain Bingkai"
    >
      <div className="xp-window w-full max-w-[920px] max-h-[90dvh] flex flex-col">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span className="titlebar-text">
              Pilih Bingkai ({templates.length} Gratis + Kustom Pro)
            </span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup pemilih bingkai"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        {/* Sub-header info + pencarian */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#aca899] bg-[#eef4ff] px-3 py-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="shrink-0 rounded bg-[#15803d] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              {tr(`SEMUA ${templates.length} BINGKAI GRATIS!`)}
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-[#0a246a] leading-snug">
              Klik bingkai → langsung tampil &amp; auto-zoom saat foto
            </span>
          </div>
          <input
            type="text"
            className="win-input w-full sm:w-52 text-xs"
            placeholder="Cari bingkai (struk, koran...)"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        {/* Area Konten Utama (Scrollable agar Spotify Panel + Grid rapi di Desktop & HP) */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-[#ece9d8] p-3 space-y-3">
          {/* BAGIAN OPSIONAL: LINK LAGU SPOTIFY + QR CODE NOW PLAYING */}
          <section
            aria-label="Pengaturan QR Lagu Spotify Opsional"
            className="rounded-[4px] border border-[#7f9db9] bg-[#f7f5ed] p-2.5 shadow-[inset_0_1px_0_#ffffff]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <svg className="ico shrink-0 text-[#0a246a]" aria-hidden="true">
                  <use href="#ico-music" />
                </svg>
                <span className="font-mono text-[11.5px] font-bold text-[#0a246a] leading-snug">
                  Tambah Kartu Lagu &amp; QR Spotify di Bingkai
                </span>
                <span
                  className={`shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-white ${
                    parsedSpotify.valid && parsedSpotify.normalizedUrl
                      ? 'bg-[#15803d]'
                      : 'bg-[#64748b]'
                  }`}
                >
                  {parsedSpotify.valid && parsedSpotify.normalizedUrl ? 'QR SPOTIFY AKTIF' : 'OPSIONAL'}
                </span>
              </div>
              {(spotifyInput || spotifyTitle) && (
                <button
                  type="button"
                  onClick={handleClearSpotify}
                  className="win-btn text-[10.5px] py-0.5 px-2"
                >
                  {tr('Hapus Lagu')}
                </button>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="spotifyUrlInput" className="text-[10.5px] font-bold text-slate-700">
                    Link Lagu Spotify (kosongkan jika tidak pakai):
                  </label>
                  <input
                    id="spotifyUrlInput"
                    type="url"
                    className="win-input w-full text-xs"
                    placeholder="https://open.spotify.com/track/..."
                    value={spotifyInput}
                    onChange={(e) => handleSpotifyUrlChange(e.target.value)}
                  />
                  {!parsedSpotify.valid && (
                    <span className="text-[10.5px] font-semibold text-[#b91c1c]">
                      {parsedSpotify.error}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="spotifyTitleInput" className="text-[10.5px] font-bold text-slate-700">
                    Label Judul - Artis (opsional):
                  </label>
                  <input
                    id="spotifyTitleInput"
                    type="text"
                    className="win-input w-full text-xs"
                    placeholder="Contoh: Foto Kita Blur - Sal Priadi"
                    value={spotifyTitle}
                    onChange={(e) => handleSpotifyTitleChange(e.target.value)}
                  />
                  {isFetchingMeta && (
                    <span className="text-[10.5px] font-mono text-[#0058e6]">
                      Mengambil judul lagu dari Spotify...
                    </span>
                  )}
                </div>
              </div>

              <SpotifyMiniCardPreview url={parsedSpotify.normalizedUrl} title={spotifyTitle} />
            </div>
          </section>

          {/* Grid Kartu Bingkai */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {/* KARTU KHUSUS PRO: BINGKAI KOSONGAN BEBAS EDIT */}
            <button
              type="button"
              onClick={() => {
                if (typeof onOpenCustomBlankBuilder === 'function') {
                  onOpenCustomBlankBuilder(customBlankId);
                } else {
                  const ok = onSelectTemplate(customBlankId);
                  if (ok !== false) onClose();
                }
              }}
              className={`group relative flex flex-col gap-2 rounded-[5px] border-2 p-2 text-left transition-all ${
                activeTemplateId === customBlankId
                  ? 'border-[#d97706] bg-[#fef3c7] shadow-md'
                  : 'border-dashed border-[#d97706] bg-[#fffbeb] hover:border-[#b45309]'
              }`}
            >
              <div className="relative flex h-36 w-full flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[3px] border border-amber-400 bg-gradient-to-br from-slate-900 via-indigo-950 to-amber-950 p-2 text-center">
                <span className="font-mono text-2xl font-bold text-[#fcd34d]">✦</span>
                <span className="font-mono text-[11px] font-bold text-white">
                  KANVAS KOSONGAN
                </span>
                <span className="text-[9.5px] text-amber-200">
                  Bebas atur ukuran, warna, slot &amp; emote
                </span>
                <span className="absolute top-1.5 right-1.5 rounded bg-[#fcd34d] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-[#1c1917] shadow">
                  {isPro ? 'PRO AKTIF ★' : 'PRO ★'}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 px-0.5">
                <span className="font-mono text-[11px] font-bold leading-tight text-[#92400e]">
                  Bingkai Kustom Bebas ★
                </span>
                <span className="text-[10.5px] leading-snug text-amber-900">
                  Desain bingkaimu sendiri dari nol (warna, ukuran, emote &amp; layout).
                </span>
              </div>
            </button>

            {/* SELURUH BINGKAI PRESET (TERMASUK BINGKAI EKSKLUSIF EVENT) */}
            {filteredTemplates.map((tpl) => {
              const isSelected = tpl.id === activeTemplateId;
              const eventAvail = isTemplateAvailableForDate(tpl.id, new Date());
              const isEventFrame = Boolean(tpl.eventId);
              const isLockedEvent = isEventFrame && !eventAvail.unlocked;
              const thumbUrl = renderTemplatePreviewDataUrl(tpl.id, isStrip, rawComposite, customFrameConfig);
              const cleanName = tpl.name.replace(/\s*★/g, '');
              const slotCount = getTemplateSlotCount(tpl.id, {
                isStrip,
                cols: stripCols,
                rows: stripRows,
                customFrameConfig
              });

              return (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={isLockedEvent}
                  onClick={() => {
                    if (isLockedEvent) return;
                    const ok = onSelectTemplate(tpl.id);
                    if (ok !== false) onClose();
                  }}
                  title={
                    isLockedEvent
                      ? `Terkunci — hanya tersedia saat ${eventAvail.event?.name || 'periode event'}`
                      : cleanName
                  }
                  className={`group relative flex flex-col gap-2 rounded-[5px] border-2 p-2 text-left transition-all ${
                    isLockedEvent
                      ? 'border-slate-300 bg-slate-100/90 opacity-65 cursor-not-allowed'
                      : isSelected
                        ? 'border-[#0058e6] bg-[#dbeafe] shadow-md'
                        : isEventFrame
                          ? 'border-amber-500 bg-amber-50/70 hover:border-[#0058e6]'
                          : 'border-[#aca899] bg-white hover:border-[#2563eb] hover:bg-[#f8fafc]'
                  }`}
                >
                  <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-[3px] border border-slate-300 bg-[#e2e8f0] p-1.5">
                    <img
                      src={thumbUrl}
                      alt={`Pratinjau desain ${cleanName}`}
                      className={`max-h-full max-w-full object-contain transition-transform duration-200 ${
                        isLockedEvent ? 'grayscale opacity-50' : 'group-hover:scale-[1.03]'
                      }`}
                      loading="lazy"
                    />
                    <span className="absolute top-1.5 right-1.5 rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white shadow">
                      {tr(`${slotCount} FOTO`)}
                    </span>
                    {isLockedEvent ? (
                      <span className="absolute top-1.5 left-1.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-amber-300 shadow">
                        TERKUNCI ({eventAvail.event?.badge || 'EVENT'})
                      </span>
                    ) : isSelected ? (
                      <span className="absolute top-1.5 left-1.5 rounded bg-[#1d4ed8] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white shadow">
                        AKTIF
                      </span>
                    ) : isEventFrame ? (
                      <span className="absolute top-1.5 left-1.5 rounded bg-[#b45309] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white shadow">
                        EVENT AKTIF
                      </span>
                    ) : isNewReleaseItem('frame', tpl.id) ? (
                      <span className="absolute top-1.5 left-1.5 rounded bg-[#dc2626] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white shadow">
                        BARU
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-0.5 px-0.5">
                    <span className="font-mono text-[11px] font-bold leading-tight text-[#0f172a]">
                      {cleanName}
                    </span>
                    {tpl.desc && (
                      <span className="text-[10.5px] leading-snug text-slate-600">
                        {isLockedEvent
                          ? `Terkunci — aktif kembali saat ${eventAvail.event?.name || 'event'}.`
                          : tpl.desc}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
