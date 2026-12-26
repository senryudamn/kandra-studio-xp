import { useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { useWindowDrag } from '../hooks/useWindowDrag.js';
import { AnimatedList } from './reactbits/AnimatedList.jsx';
import { CountUp } from './reactbits/CountUp.jsx';

export function CommentsExplorerWindow({
  winState,
  commentsState,
  onFocus,
  onMinimize,
  onClose,
  onOpenBooth,
  onOpenLdr,
  onSubmitComment
}) {
  const { t, tr } = useI18n();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { windowRef, dragStyle, handleTitlebarPointerDown } = useWindowDrag({ onFocus });

  if (!winState.open || winState.minimized) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !message.trim()) {
      setErrorMsg('Nama dan pesan kesan wajib diisi terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await onSubmitComment({ name, message });
      if (!res?.ok) {
        setErrorMsg(res?.error || 'Gagal menyimpan komentar. Coba lagi.');
      } else {
        setMessage('');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Terjadi kesalahan saat mengirim.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="winComments"
      ref={windowRef}
      className="xp-window win-comments"
      style={{ zIndex: winState.z, ...dragStyle }}
      onMouseDown={onFocus}
      aria-label="Folder Komentar Pengunjung"
    >
      <div className="xp-titlebar" onPointerDown={handleTitlebarPointerDown}>
        <div className="titlebar-left">
          <svg className="ico" aria-hidden="true">
            <use href="#ico-folder" />
          </svg>
          <span className="titlebar-text">C:\Kandra_Studio\Komentar_Pengunjung\</span>
        </div>
        <div
          className="titlebar-controls"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="xp-ctrl-btn"
            onClick={onMinimize}
            title="Minimize"
            aria-label="Perkecil jendela komentar"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-min" />
            </svg>
          </button>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            title="Tutup"
            aria-label="Tutup jendela komentar"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>
      </div>

      <div className="explorer-addressbar">
        <span className="address-label">Address</span>
        <div className="address-box flex items-center gap-2">
          <svg className="ico" aria-hidden="true">
            <use href="#ico-folder" />
          </svg>
          <span className="truncate">C:\Kandra_Studio\Komentar_Pengunjung\</span>
        </div>
        <span className="address-count">
          <CountUp to={commentsState.items.length} /> Item
        </span>
      </div>

      <div className="explorer-split">
        <aside className="explorer-sidebar flex flex-col gap-3">
          <div className="xp-task-card">
            <div className="xp-task-head">{tr('Aksi Cepat Folder')}</div>
            <div className="p-2 flex flex-col gap-1.5">
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-[3px] px-2.5 py-2 text-left text-[11.5px] font-semibold text-[#0b2459] transition-colors hover:bg-[#bfd2f7]"
                onClick={onOpenBooth}
              >
                <svg className="ico shrink-0" aria-hidden="true">
                  <use href="#ico-kandra-mark" />
                </svg>
                <span>{tr('Buka Photobooth')}</span>
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-[3px] px-2.5 py-2 text-left text-[11.5px] font-semibold text-[#0b2459] transition-colors hover:bg-[#bfd2f7]"
                onClick={onOpenLdr}
              >
                <svg className="ico shrink-0" aria-hidden="true">
                  <use href="#ico-ldr" />
                </svg>
                <span>{t('booth.ldr')}</span>
              </button>
            </div>
          </div>

          <div className="xp-task-card">
            <div className="xp-task-head">{tr('Tulis Kesanmu')}</div>
            <form className="comment-form" onSubmit={handleSubmit} noValidate>
              <label className="sr-only" htmlFor="commentNameInput">
                Nama Pengunjung
              </label>
              <input
                id="commentNameInput"
                className="win-input w-full"
                type="text"
                maxLength={32}
                placeholder={tr('Nama kamu...')}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
              />

              <label className="sr-only" htmlFor="commentMsgInput">
                Pesan Kesan
              </label>
              <textarea
                id="commentMsgInput"
                className="win-input w-full"
                rows={3}
                maxLength={200}
                placeholder={tr('Tulis kesanmu setelah mencoba Kandra Studio XP...')}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
              />

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-[3px] border border-red-400 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-900"
                >
                  {errorMsg}
                </div>
              )}

              <button type="submit" disabled={submitting} className="win-btn btn-primary full-width min-h-[36px]">
                <svg className="ico" aria-hidden="true">
                  <use href="#ico-comment" />
                </svg>
                <span>{submitting ? '...' : tr('Kirim Komentar')}</span>
              </button>
            </form>
          </div>
        </aside>

        <div className="explorer-main">
          {commentsState.loading ? (
            <p className="py-4 font-mono text-xs text-slate-600">Memuat folder komentar...</p>
          ) : (
            <AnimatedList
              items={commentsState.items}
              getKey={(item, idx) => item.id || `${item.name}-${idx}`}
              className="comments-grid"
              emptyContent={
                <div className="col-span-full rounded-[4px] border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <p className="font-mono text-xs font-bold text-slate-700">
                    Belum ada catatan pengunjung di folder ini.
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Isi formulir di panel kiri untuk meninggalkan jejak pertamamu!
                  </p>
                </div>
              }
              renderItem={(item) => (
                <article className="comment-card">
                  <div className="comment-card-head">
                    <strong className="comment-author">{item.name || 'Anonim'}</strong>
                    <span className="comment-filter-tag">{item.filterUsed || 'XP Classic'}</span>
                  </div>
                  <p className="comment-text">{item.message}</p>
                </article>
              )}
            />
          )}
        </div>
      </div>

      <div className="os-statusbar">
        <span>
          {commentsState.items.length} file catatan ({commentsState.source === 'firebase' ? 'Cloud' : 'Lokal'})
        </span>
        <span>Kandra Explorer</span>
      </div>
    </section>
  );
}
