import { useI18n } from '../hooks/useI18n.jsx';
import { useWindowDrag } from '../hooks/useWindowDrag.js';

export function PlayerWindow({
  winState,
  playerState,
  visualizerCanvasRef,
  onFocus,
  onMinimize,
  onClose,
  onTogglePlay,
  onNext,
  onPrev
}) {
  const { tr } = useI18n();
  const hidden = !winState?.open || winState?.minimized;
  const volPercent = playerState.isMuted ? 'MUTE' : `${Math.round((playerState.volume ?? 0.6) * 100)}%`;
  const { windowRef, dragStyle, handleTitlebarPointerDown } = useWindowDrag({ onFocus });

  return (
    <section
      id="winPlayer"
      ref={windowRef}
      className={`xp-window win-player ${hidden ? 'hidden' : ''}`}
      style={{ zIndex: winState?.z || 26, ...dragStyle }}
      onMouseDown={onFocus}
      aria-label="Pemutar Musik Kandra Player"
    >
      <div className="xp-titlebar" onPointerDown={handleTitlebarPointerDown}>
        <div className="titlebar-left">
          <svg className="ico" aria-hidden="true">
            <use href="#ico-music" />
          </svg>
          <span className="titlebar-text">Kandra_Player.exe</span>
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
            aria-label="Perkecil pemutar musik"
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
            aria-label="Tutup pemutar musik"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>
      </div>

      <div className="player-body">
        <div className="player-lcd">
          <div className="player-lcd-top">
            <span
              className="player-track-title"
              title={playerState.trackTitle || 'XP Breeze'}
            >
              {playerState.trackTitle || 'XP Breeze'}
            </span>
            <span className="player-track-meta">
              {playerState.isPlaying ? 'PLAY' : 'IDLE'} • {volPercent}
            </span>
          </div>
          <canvas
            id="playerVizCanvas"
            ref={visualizerCanvasRef}
            width={246}
            height={42}
          />
        </div>

        <div className="player-controls">
          <button
            type="button"
            className="win-btn win-btn-square"
            onClick={onPrev}
            title="Lagu Sebelumnya"
            aria-label="Lagu sebelumnya"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-prev" />
            </svg>
          </button>
          <button
            type="button"
            className="win-btn btn-primary player-play-btn"
            onClick={onTogglePlay}
          >
            <svg className="ico" aria-hidden="true">
              <use href={playerState.isPlaying ? '#ico-pause' : '#ico-play'} />
            </svg>
            <span>{playerState.isPlaying ? tr('Jeda Musik') : tr('Putar BGM')}</span>
          </button>
          <button
            type="button"
            className="win-btn win-btn-square"
            onClick={onNext}
            title="Lagu Berikutnya"
            aria-label="Lagu berikutnya"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-next" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
