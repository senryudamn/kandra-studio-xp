import { useState } from 'react';
import { DecryptedText } from './reactbits/DecryptedText.jsx';
import { PixelTransition } from './reactbits/PixelTransition.jsx';

export function BootSplash({ bootState }) {
  const [logoError, setLogoError] = useState(false);

  if (bootState.stage === 'done') return null;

  const isWelcome = bootState.stage === 'welcome';

  return (
    <div id="xpBootScreen" className="xp-boot-screen" aria-live="polite">
      <div className={`xp-boot-stage ${isWelcome ? 'stage-out' : ''}`}>
        <div className="xp-boot-center">
          <div className="xp-logo-lockup">
            <PixelTransition triggerKey={bootState.stage} pixelColor="#0a246a" gridSize={8} durationMs={320}>
              <div className={`xp-logo-img-box ${logoError ? 'hidden' : ''}`}>
                <img
                  src="/logo.png?v=2"
                  className="xp-custom-logo"
                  alt="Logo Kandra Studio XP"
                  onError={() => setLogoError(true)}
                />
              </div>
            </PixelTransition>
            <div className="xp-brand-wordmark">
              <div className="xp-ms-label">KANDRA PERSONAL EDITION</div>
              <div className="xp-title-line">
                <span className="xp-title-bold">Kandra</span>
                <span className="xp-title-sub">Studio</span>
                <span className="xp-title-xp">XP</span>
              </div>
            </div>
          </div>

          <div className="xp-boot-bar">
            <div className="xp-boot-bar-fill" />
          </div>

          <p className="xp-boot-status">
            <DecryptedText text={bootState.statusText} revealKey={bootState.statusText} speed={22} />
          </p>
        </div>

        <div className="xp-boot-footer">
          <span>Interactive Hand Gesture, Photo Strip &amp; LDR Photobooth</span>
          <span className="xp-footer-logo">Kandra® Studio • by @imam_maajiid</span>
        </div>
      </div>

      <div className={`xp-welcome-stage ${isWelcome ? 'stage-in' : ''}`}>
        <div className="xp-welcome-text">
          <DecryptedText text="Selamat Datang" revealKey={String(isWelcome)} speed={24} />
        </div>
      </div>
    </div>
  );
}
