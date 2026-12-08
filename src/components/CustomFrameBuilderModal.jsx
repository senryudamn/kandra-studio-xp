import { useEffect, useRef, useState } from 'react';
import {
  CUSTOM_EMOTE_PALETTE,
  DEFAULT_CUSTOM_FRAME_CONFIG,
  FRAME_SIZE_PRESETS,
  renderCustomBlankFrame
} from '../modules/frameSlotEngine.js';

export function CustomFrameBuilderModal({
  open,
  initialConfig = DEFAULT_CUSTOM_FRAME_CONFIG,
  onSave,
  onClose
}) {
  const [draft, setDraft] = useState(() => ({
    ...DEFAULT_CUSTOM_FRAME_CONFIG,
    ...initialConfig,
    decorations: Array.isArray(initialConfig?.decorations) ? [...initialConfig.decorations] : []
  }));
  const [selectedDecId, setSelectedDecId] = useState(null);
  const [draggingDecId, setDraggingDecId] = useState(null);
  const previewCanvasRef = useRef(null);

  useEffect(() => {
    if (open) {
      setDraft({
        ...DEFAULT_CUSTOM_FRAME_CONFIG,
        ...initialConfig,
        decorations: Array.isArray(initialConfig?.decorations) ? [...initialConfig.decorations] : []
      });
      setSelectedDecId(null);
    }
  }, [open, initialConfig]);

  useEffect(() => {
    if (!open || !previewCanvasRef.current) return;
    const out = document.createElement('canvas');
    renderCustomBlankFrame(out, {
      photos: [],
      customFrameConfig: draft,
      watermark: 'KANDRA STUDIO XP • PRO'
    });

    const pCanvas = previewCanvasRef.current;
    pCanvas.width = out.width;
    pCanvas.height = out.height;
    const pCtx = pCanvas.getContext('2d');
    pCtx.drawImage(out, 0, 0);

    (out._slotRects || []).forEach((sl, idx) => {
      pCtx.fillStyle = '#94a3b8';
      pCtx.font = 'bold 28px "Space Mono", monospace';
      pCtx.textAlign = 'center';
      pCtx.textBaseline = 'middle';
      pCtx.fillText(`FOTO #${idx + 1}`, sl.x + sl.w * 0.5, sl.y + sl.h * 0.5);
    });

    const sel = draft.decorations.find((d) => d.id === selectedDecId);
    if (sel) {
      pCtx.save();
      pCtx.strokeStyle = '#a7f432';
      pCtx.lineWidth = 5;
      pCtx.setLineDash([10, 8]);
      const r = (sel.size || 72) * 0.72;
      pCtx.strokeRect(sel.x * out.width - r, sel.y * out.height - r, r * 2, r * 2);
      pCtx.restore();
    }
  }, [open, draft, selectedDecId]);

  if (!open) return null;

  const updateField = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const applyPresetSize = (presetId) => {
    const found = FRAME_SIZE_PRESETS.find((p) => p.id === presetId);
    if (!found || !found.width || !found.height) return;
    setDraft((prev) => ({ ...prev, width: found.width, height: found.height }));
  };

  const addDecoration = (symbol) => {
    const id = `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const offset = (draft.decorations.length % 5) * 0.05;
    const nextDec = {
      id,
      symbol,
      x: Math.min(0.88, 0.14 + offset),
      y: Math.min(0.88, 0.14 + offset),
      size: 76,
      rotation: 0
    };
    setDraft((prev) => ({ ...prev, decorations: [...prev.decorations, nextDec] }));
    setSelectedDecId(id);
  };

  const updateSelectedDec = (patch) => {
    if (!selectedDecId) return;
    setDraft((prev) => ({
      ...prev,
      decorations: prev.decorations.map((d) => (d.id === selectedDecId ? { ...d, ...patch } : d))
    }));
  };

  const removeSelectedDec = () => {
    if (!selectedDecId) return;
    setDraft((prev) => ({
      ...prev,
      decorations: prev.decorations.filter((d) => d.id !== selectedDecId)
    }));
    setSelectedDecId(null);
  };

  const getNormPos = (ev) => {
    const rect = previewCanvasRef.current.getBoundingClientRect();
    return {
      x: Math.max(0.04, Math.min(0.96, (ev.clientX - rect.left) / rect.width)),
      y: Math.max(0.04, Math.min(0.96, (ev.clientY - rect.top) / rect.height))
    };
  };

  const handleCanvasPointerDown = (ev) => {
    const pos = getNormPos(ev);
    let hit = null;
    for (let i = draft.decorations.length - 1; i >= 0; i -= 1) {
      const d = draft.decorations[i];
      if (Math.hypot(pos.x - d.x, pos.y - d.y) <= 0.09) {
        hit = d;
        break;
      }
    }
    if (hit) {
      setSelectedDecId(hit.id);
      setDraggingDecId(hit.id);
      previewCanvasRef.current?.setPointerCapture?.(ev.pointerId);
    } else {
      setSelectedDecId(null);
    }
  };

  const handleCanvasPointerMove = (ev) => {
    if (!draggingDecId) return;
    const pos = getNormPos(ev);
    setDraft((prev) => ({
      ...prev,
      decorations: prev.decorations.map((d) =>
        d.id === draggingDecId ? { ...d, x: pos.x, y: pos.y } : d
      )
    }));
  };

  const handleCanvasPointerUp = () => {
    setDraggingDecId(null);
  };

  const selectedDec = draft.decorations.find((d) => d.id === selectedDecId) || null;
  const maxRows = draft.cols >= 3 ? 2 : 3;
  const maxCols = draft.rows >= 3 ? 2 : 3;

  return (
    <div
      id="customFrameBuilderModal"
      className="fixed inset-0 z-[230] flex items-center justify-center bg-slate-950/85 p-2.5"
      role="dialog"
      aria-modal="true"
      aria-label="Editor Bingkai Kosongan Kustom Pro"
    >
      <div className="xp-window flex h-[min(94dvh,780px)] w-full max-w-[1060px] flex-col">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span className="titlebar-text">
              ✦ Editor Bingkai Kosongan Kustom (PRO ★) — Bebas Desain Sendiri
            </span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup editor bingkai kustom"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden md:grid-cols-[1.15fr_1fr]">
          <div className="flex min-h-0 flex-col gap-2 bg-[#0f172a] p-3">
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
              <canvas
                ref={previewCanvasRef}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className="max-h-full max-w-full cursor-grab touch-none rounded-[3px] shadow-2xl active:cursor-grabbing"
              />
            </div>

            {selectedDec ? (
              <div className="flex flex-wrap items-center gap-2 rounded border border-slate-600 bg-slate-800 px-2.5 py-1.5 font-mono text-[10.5px] text-slate-100">
                <span>Emote {selectedDec.symbol}</span>
                <label className="flex items-center gap-1">
                  Ukuran
                  <input
                    type="range"
                    min="28"
                    max="180"
                    value={selectedDec.size || 72}
                    onChange={(e) => updateSelectedDec({ size: Number(e.target.value) })}
                    className="w-20"
                  />
                </label>
                <label className="flex items-center gap-1">
                  Putar
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={selectedDec.rotation || 0}
                    onChange={(e) => updateSelectedDec({ rotation: Number(e.target.value) })}
                    className="w-20"
                  />
                </label>
                <button
                  type="button"
                  onClick={removeSelectedDec}
                  className="win-btn btn-danger ml-auto text-[10px]"
                >
                  Hapus Emote
                </button>
              </div>
            ) : (
              <div className="text-center font-mono text-[10.5px] text-slate-300">
                Tip: Klik emote di kanan lalu seret langsung di atas bingkai!
              </div>
            )}
          </div>

          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto border-t-2 border-[#aca899] bg-[#f5f2e8] p-3 md:border-t-0 md:border-l-2">
            <div className="flex flex-col gap-2 rounded border border-[#c5c1b0] bg-white p-2.5">
              <div className="font-mono text-[11px] font-bold text-[#0a246a]">
                1. Ukuran Bingkai &amp; Jumlah Foto
              </div>

              <div className="flex flex-wrap gap-1">
                {FRAME_SIZE_PRESETS.filter((p) => p.width > 0 && p.id !== 'custom-px').map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPresetSize(p.id)}
                    className="win-btn text-[10px]"
                  >
                    {p.label.split(' (')[0]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Lebar (px)
                  <input
                    type="number"
                    min="600"
                    max="2400"
                    step="20"
                    className="win-input"
                    value={draft.width}
                    onChange={(e) => updateField('width', Number(e.target.value))}
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Tinggi (px)
                  <input
                    type="number"
                    min="600"
                    max="2800"
                    step="20"
                    className="win-input"
                    value={draft.height}
                    onChange={(e) => updateField('height', Number(e.target.value))}
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Susunan
                  <select
                    className="win-input"
                    value={draft.layoutPreset}
                    onChange={(e) => updateField('layoutPreset', e.target.value)}
                  >
                    <option value="grid">Grid Bebas</option>
                    <option value="asymmetric-5">Asimetris 5 Foto</option>
                    <option value="hero-top-3">1 Besar + 2 Bawah</option>
                  </select>
                </label>

                {draft.layoutPreset === 'grid' && (
                  <>
                    <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                      Kolom (L)
                      <select
                        className="win-input"
                        value={Math.min(draft.cols, maxCols)}
                        onChange={(e) => {
                          const c = Number(e.target.value);
                          setDraft((prev) => ({
                            ...prev,
                            cols: c,
                            rows: c === 3 && prev.rows > 2 ? 2 : prev.rows
                          }));
                        }}
                      >
                        {Array.from({ length: maxCols }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n} Kolom
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                      Baris (P)
                      <select
                        className="win-input"
                        value={Math.min(draft.rows, maxRows)}
                        onChange={(e) => {
                          const r = Number(e.target.value);
                          setDraft((prev) => ({
                            ...prev,
                            rows: r,
                            cols: r === 3 && prev.cols > 2 ? 2 : prev.cols
                          }));
                        }}
                      >
                        {Array.from({ length: maxRows }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n} Baris
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded border border-[#c5c1b0] bg-white p-2.5">
              <div className="font-mono text-[11px] font-bold text-[#0a246a]">
                2. Warna, Pola Latar &amp; Sudut Bingkai
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Pola Latar
                  <select
                    className="win-input"
                    value={draft.bgType}
                    onChange={(e) => updateField('bgType', e.target.value)}
                  >
                    <option value="solid">Warna Polos</option>
                    <option value="gradient">Gradasi</option>
                    <option value="dots">Polka Dots</option>
                    <option value="grid-paper">Kertas Grid</option>
                    <option value="checker">Papan Catur</option>
                  </select>
                </label>
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Warna Utama
                  <input
                    type="color"
                    className="h-8 w-full cursor-pointer rounded border border-slate-400"
                    value={draft.bgColor}
                    onChange={(e) => updateField('bgColor', e.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Warna Kedua
                  <input
                    type="color"
                    className="h-8 w-full cursor-pointer rounded border border-slate-400"
                    value={draft.bgColor2}
                    onChange={(e) => updateField('bgColor2', e.target.value)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Garis Luar
                  <input
                    type="color"
                    className="h-8 w-full cursor-pointer rounded border border-slate-400"
                    value={draft.frameBorderColor}
                    onChange={(e) => updateField('frameBorderColor', e.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Garis Slot
                  <input
                    type="color"
                    className="h-8 w-full cursor-pointer rounded border border-slate-400"
                    value={draft.slotBorderColor}
                    onChange={(e) => updateField('slotBorderColor', e.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[10.5px] font-bold text-slate-700">
                  Warna Teks
                  <input
                    type="color"
                    className="h-8 w-full cursor-pointer rounded border border-slate-400"
                    value={draft.textColor}
                    onChange={(e) => updateField('textColor', e.target.value)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold text-slate-700">
                <label className="flex flex-col gap-0.5">
                  Tebal Luar: {draft.frameBorderWidth}px
                  <input
                    type="range"
                    min="0"
                    max="32"
                    value={draft.frameBorderWidth}
                    onChange={(e) => updateField('frameBorderWidth', Number(e.target.value))}
                  />
                </label>
                <label className="flex flex-col gap-0.5">
                  Radius Slot: {draft.slotRadius}px
                  <input
                    type="range"
                    min="0"
                    max="64"
                    value={draft.slotRadius}
                    onChange={(e) => updateField('slotRadius', Number(e.target.value))}
                  />
                </label>
                <label className="flex flex-col gap-0.5">
                  Jarak Slot: {draft.slotGap}px
                  <input
                    type="range"
                    min="8"
                    max="56"
                    value={draft.slotGap}
                    onChange={(e) => updateField('slotGap', Number(e.target.value))}
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded border border-[#c5c1b0] bg-white p-2.5">
              <div className="font-mono text-[11px] font-bold text-[#0a246a]">
                3. Teks Judul &amp; Caption Bingkai
              </div>
              <input
                type="text"
                className="win-input text-xs"
                placeholder="Judul atas (kosongkan jika tidak perlu)"
                maxLength={36}
                value={draft.headerText}
                onChange={(e) => updateField('headerText', e.target.value)}
              />
              <input
                type="text"
                className="win-input text-xs"
                placeholder="Teks footer bawah"
                maxLength={48}
                value={draft.footerText}
                onChange={(e) => updateField('footerText', e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2 rounded border border-[#c5c1b0] bg-white p-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[#0a246a]">
                  4. Tambah Emote / Ornamen ({draft.decorations.length})
                </span>
                {draft.decorations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      updateField('decorations', []);
                      setSelectedDecId(null);
                    }}
                    className="win-btn text-[10px]"
                  >
                    Bersihkan
                  </button>
                )}
              </div>
              <div className="grid grid-cols-8 gap-1">
                {CUSTOM_EMOTE_PALETTE.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => addDecoration(sym)}
                    className="flex h-8 items-center justify-center rounded border border-slate-300 bg-slate-50 text-lg hover:border-[#0058e6] hover:bg-[#dbeafe]"
                    title={`Tambah ${sym}`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#aca899] bg-[#dedad0] px-3 py-2">
          <button
            type="button"
            onClick={() => {
              setDraft({ ...DEFAULT_CUSTOM_FRAME_CONFIG, decorations: [] });
              setSelectedDecId(null);
            }}
            className="win-btn"
          >
            Reset Default
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="win-btn">
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
              className="win-btn btn-primary font-bold"
            >
              ✓ Pakai Bingkai Kustom Ini di Layar Foto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
