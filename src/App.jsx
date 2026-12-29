import { useState } from 'react';
import { I18nProvider, useI18n } from './hooks/useI18n.jsx';
import { XpSvgSprite } from './components/XpSvgSprite.jsx';
import { BootSplash } from './components/BootSplash.jsx';
import { DesktopWorkspace } from './components/DesktopWorkspace.jsx';
import { AboutWindow } from './components/AboutWindow.jsx';
import { PlayerWindow } from './components/PlayerWindow.jsx';
import { CommentsExplorerWindow } from './components/CommentsExplorerWindow.jsx';
import { ReelsWindow } from './components/ReelsWindow.jsx';
import { CalendarWindow } from './components/CalendarWindow.jsx';
import { ReelThankYouModal } from './components/ReelThankYouModal.jsx';
import { BoothWindow } from './components/BoothWindow.jsx';
import { LanguagePopup, StartMenu, Taskbar, ThemePopup, VolumePopup } from './components/TaskbarAndMenus.jsx';
import { ResultViewerModal } from './components/ResultViewerModal.jsx';
import { LdrModal } from './components/LdrModal.jsx';
import { ProPassModal } from './components/ProPassModal.jsx';
import { FramePickerModal } from './components/FramePickerModal.jsx';
import { CustomFrameBuilderModal } from './components/CustomFrameBuilderModal.jsx';
import { WhatsNewModal } from './components/WhatsNewModal.jsx';
import { AtelierWorkspace } from './components/AtelierWorkspace.jsx';
import { LookGalleryModal } from './components/LookGalleryModal.jsx';
import { ManualModal } from './components/ManualModal.jsx';
import {
  FilterPickerModal,
  GalleryModal,
  SetupModal,
  SupportModal
} from './components/ModalsCollection.jsx';
import { useBoothEngine } from './hooks/useBoothEngine.js';

function triggerDownloadUrl(dataUrl, filename) {
  if (!dataUrl) return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.click();
}

function ToastBanner({ msg, isAtelier = false }) {
  const { tr } = useI18n();
  if (!msg) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        isAtelier
          ? 'pointer-events-none fixed bottom-9 right-4 z-[270] w-[min(92vw,420px)] border border-[#ff9f89] bg-[#111113]/95 px-3 py-2 text-left font-mono text-[11px] font-bold text-[#ff9f89] shadow-2xl'
          : 'pointer-events-none fixed top-1.5 left-1/2 z-[270] w-[min(92vw,440px)] -translate-x-1/2 rounded-[4px] border border-[#003c9d] bg-[#0f172a]/95 px-3 py-1.5 text-center font-mono text-[11px] font-bold text-[#a7f432] shadow-xl backdrop-blur-xs'
      }
    >
      {tr(msg)}
    </div>
  );
}

export function App() {
  const [reelExportResult, setReelExportResult] = useState(null);
  const [activeAtelierView, setActiveAtelierView] = useState('booth');
  const {
    refs,
    bootState,
    windows,
    modals,
    startMenuOpen,
    volumeOpen,
    themeMenuOpen,
    languageMenuOpen,
    toastMsg,
    printUrl,
    config,
    proState,
    hud,
    playerState,
    ldrState,
    saweriaQrUrl,
    resultState,
    galleryItems,
    commentsState,
    customFrameConfig,
    frameOutputSize,
    customBgPreviewUrl,
    virtualBgState,
    activeEvent,
    actions
  } = useBoothEngine();

  const workspaceMode = config.workspaceMode === 'xp' ? 'xp' : 'atelier';

  const handleOpenWindowUnified = (id) => {
    if (workspaceMode === 'atelier') {
      if (id === 'booth') {
        setActiveAtelierView('booth');
        actions.openWindow('booth');
        return;
      }
      if (id === 'reels') {
        setActiveAtelierView('reels');
        return;
      }
    }
    actions.openWindow(id);
  };

  const handleReelsExportComplete = (res) => {
    setReelExportResult((prev) => {
      if (prev?.slides?.length) {
        prev.slides.forEach((s) => {
          try { URL.revokeObjectURL(s.url); } catch {}
        });
      } else if (prev?.url) {
        try { URL.revokeObjectURL(prev.url); } catch {}
      }
      return res;
    });
    actions.openModal('reelThankYou');
  };

  return (
    <I18nProvider language={config.language || 'id'} onChangeLanguage={actions.setLanguage}>
      <XpSvgSprite />

      {/* Elemen video tersembunyi untuk webcam lokal & stream PeerJS LDR */}
      <video ref={refs.webcamVideoRef} id="webcamVideo" className="hidden-media" playsInline muted />
      <video ref={refs.remoteVideoRef} id="remoteVideo" className="hidden-media" playsInline />

      <BootSplash bootState={bootState} />

      <main
        id="xpDesktop"
        className={`xp-desktop ${workspaceMode === 'atelier' ? 'is-atelier-mode' : ''}`}
        data-ui-theme={config.uiTheme || 'atelier-noir'}
        data-workspace-mode={workspaceMode}
      >
        {workspaceMode === 'atelier' ? (
          <AtelierWorkspace
            activeView={activeAtelierView}
            onChangeView={setActiveAtelierView}
            config={config}
            hud={hud}
            proState={proState}
            activeEvent={activeEvent}
            galleryCount={galleryItems.length}
            galleryItems={galleryItems}
            commentsCount={commentsState.items.length}
            customBgPreviewUrl={customBgPreviewUrl}
            virtualBgState={virtualBgState}
            stageCanvasRef={refs.stageCanvasRef}
            actions={{ ...actions, openWindow: handleOpenWindowUnified }}
            onReelsExportComplete={handleReelsExportComplete}
          />
        ) : (
          <DesktopWorkspace
            commentsCount={commentsState.items.length}
            galleryCount={galleryItems.length}
            isPro={proState.isPro}
            uiTheme={config.uiTheme || 'xp'}
            activeEvent={activeEvent}
            onOpenBooth={() => actions.openWindow('booth')}
            onOpenReels={() => actions.openWindow('reels')}
            onOpenCalendar={() => actions.openWindow('calendar')}
            onOpenAbout={() => actions.openWindow('about')}
            onOpenComments={() => actions.openWindow('comments')}
            onOpenPlayer={() => actions.openWindow('player')}
            onOpenGallery={() => actions.openModal('gallery')}
            onOpenLdr={() => actions.openModal('ldr')}
            onOpenPro={() => actions.openProModal('')}
            onOpenSupport={() => actions.openModal('support')}
            onClearDesktopMenus={() => {
              if (startMenuOpen) actions.closeStartMenu();
              if (volumeOpen) actions.toggleVolumePopup();
              if (themeMenuOpen) actions.closeThemeMenu();
              if (languageMenuOpen) actions.closeLanguageMenu();
            }}
          />
        )}

        <AboutWindow
          winState={windows.about}
          onFocus={() => actions.focusWindow('about')}
          onMinimize={() => actions.minimizeWindow('about')}
          onClose={() => actions.closeWindow('about')}
          onLaunchBooth={() => handleOpenWindowUnified('booth')}
          onOpenComments={() => actions.openWindow('comments')}
          onOpenLdr={() => actions.openModal('ldr')}
          onOpenPro={() => actions.openProModal('')}
          onOpenSupport={() => actions.openModal('support')}
        />

        <PlayerWindow
          winState={windows.player}
          playerState={playerState}
          visualizerCanvasRef={refs.visualizerCanvasRef}
          onFocus={() => actions.focusWindow('player')}
          onMinimize={() => actions.minimizeWindow('player')}
          onClose={() => actions.closeWindow('player')}
          onTogglePlay={actions.togglePlay}
          onNext={actions.nextTrack}
          onPrev={actions.prevTrack}
        />

        <CommentsExplorerWindow
          winState={windows.comments}
          commentsState={commentsState}
          onFocus={() => actions.focusWindow('comments')}
          onMinimize={() => actions.minimizeWindow('comments')}
          onClose={() => actions.closeWindow('comments')}
          onOpenBooth={() => handleOpenWindowUnified('booth')}
          onOpenLdr={() => actions.openModal('ldr')}
          onSubmitComment={actions.submitComment}
        />

        {workspaceMode === 'xp' && (
          <>
            <BoothWindow
              winState={windows.booth}
              hud={hud}
              config={config}
              isPro={proState.isPro}
              customFrameConfig={customFrameConfig}
              frameOutputSize={frameOutputSize}
              customBgPreviewUrl={customBgPreviewUrl}
              virtualBgState={virtualBgState}
              stageCanvasRef={refs.stageCanvasRef}
              galleryCount={galleryItems.length}
              actions={actions}
            />

            <ReelsWindow
              winState={windows.reels}
              galleryItems={galleryItems}
              onFocus={() => actions.focusWindow('reels')}
              onMinimize={() => actions.minimizeWindow('reels')}
              onClose={() => actions.closeWindow('reels')}
              onExportComplete={handleReelsExportComplete}
            />
          </>
        )}

        <CalendarWindow
          winState={windows.calendar}
          currentUiTheme={config.uiTheme || 'xp'}
          onFocus={() => actions.focusWindow('calendar')}
          onMinimize={() => actions.minimizeWindow('calendar')}
          onClose={() => actions.closeWindow('calendar')}
          onActivateEventBundle={actions.activateEventBundle}
        />

        <ToastBanner msg={toastMsg} isAtelier={workspaceMode === 'atelier'} />

        {workspaceMode === 'xp' && (
          <>
            <StartMenu
              open={startMenuOpen}
              isPro={proState.isPro}
              onOpenWindow={(id) => actions.openWindow(id)}
              onOpenModal={(name) => actions.openModal(name)}
              onOpenWhatsNew={actions.openWhatsNew}
              onOpenPro={() => actions.openProModal('')}
              onClose={actions.closeStartMenu}
            />

            <VolumePopup
              open={volumeOpen}
              playerState={playerState}
              onSetVolume={actions.setVolume}
              onToggleMute={actions.toggleMute}
            />

            <ThemePopup
              open={themeMenuOpen}
              currentTheme={config.uiTheme || 'xp'}
              onSelectTheme={actions.setUiTheme}
              onOpenCalendar={() => actions.openWindow('calendar')}
              onClose={actions.closeThemeMenu}
            />

            <LanguagePopup
              open={languageMenuOpen}
              currentLanguage={config.language || 'id'}
              onSelectLanguage={actions.setLanguage}
              onClose={actions.closeLanguageMenu}
            />

            <Taskbar
              windows={windows}
              playerState={playerState}
              startMenuOpen={startMenuOpen}
              uiTheme={config.uiTheme || 'xp'}
              currentLanguage={config.language || 'id'}
              activeEvent={activeEvent}
              themeMenuOpen={themeMenuOpen}
              languageMenuOpen={languageMenuOpen}
              onToggleStart={actions.toggleStartMenu}
              onToggleWindow={actions.toggleWindowFromTaskbar}
              onOpenCalendar={() => actions.openWindow('calendar')}
              onToggleVolume={actions.toggleVolumePopup}
              onToggleThemeMenu={actions.toggleThemeMenu}
              onToggleLanguageMenu={actions.toggleLanguageMenu}
              onOpenSupport={() => actions.openModal('support')}
            />
          </>
        )}
      </main>

      <ResultViewerModal
        open={modals.result}
        resultState={resultState}
        frameOutputSize={frameOutputSize}
        onClose={() => actions.closeModal('result')}
        onDownloadPng={() =>
          triggerDownloadUrl(resultState.imageDataUrl, `Kandra_Studio_${Date.now()}.png`)
        }
        onOpenStickerStudio={actions.openStickerStudio}
        onUpdateFrameOutputSize={actions.updateFrameOutputSize}
        onGenerateCloudQr={actions.generateCloudQr}
        onPrint={() => actions.triggerPrint(resultState.imageDataUrl)}
        onRetake={() => {
          actions.closeModal('result');
          actions.resetSession();
        }}
      />

      <LdrModal
        open={modals.ldr}
        ldrState={ldrState}
        isPro={proState.isPro}
        onClose={() => actions.closeModal('ldr')}
        onCreateRoom={actions.createLdrRoom}
        onJoinRoom={actions.joinLdrRoom}
        onSetLayout={actions.setLdrLayout}
        onStartSoloTest={actions.startSoloTest}
        onDisconnect={actions.disconnectLdr}
      />

      <SetupModal
        open={modals.setup}
        config={config}
        onClose={() => actions.closeModal('setup')}
        onUpdateConfig={actions.updateConfig}
        onResetConfig={actions.resetConfig}
      />

      <SupportModal
        open={modals.support}
        saweriaQrUrl={saweriaQrUrl}
        onClose={() => actions.closeModal('support')}
        onOpenPro={() => {
          actions.closeModal('support');
          actions.openProModal('');
        }}
      />

      <FilterPickerModal
        open={modals.filterPicker}
        activeFilterIndex={hud.filterIndex}
        isEditingAirFrame={hud.hasActiveFrame}
        baseFilterName={hud.baseFilterName}
        filterLocked={hud.filterLocked}
        onToggleFilterLock={actions.toggleFilterLock}
        isPro={proState.isPro}
        onSelectFilter={actions.selectFilterById}
        onClose={() => actions.closeModal('filterPicker')}
      />

      <FramePickerModal
        open={modals.framePicker}
        mode={hud.boothMode === 'strip' ? 'strip' : 'freeform'}
        activeTemplateId={
          hud.boothMode === 'strip' ? hud.stripThemeId : config.printLayout || 'xp-viewer'
        }
        rawComposite={null}
        customFrameConfig={customFrameConfig}
        stripCols={hud.stripCols}
        stripRows={hud.stripRows}
        isPro={proState.isPro}
        spotifySong={config.spotifySong}
        onChangeSpotifySong={actions.setSpotifySong}
        onSelectTemplate={(id) => {
          if (hud.boothMode === 'strip') {
            return actions.setStripTheme(id);
          }
          return actions.setPrintLayoutPreference(id);
        }}
        onOpenCustomBlankBuilder={(customId) => actions.openCustomBlankBuilder(customId)}
        onClose={() => actions.closeModal('framePicker')}
      />

      <CustomFrameBuilderModal
        open={modals.customFrameBuilder}
        initialConfig={customFrameConfig}
        onSave={actions.saveCustomFrameConfig}
        onClose={() => actions.closeModal('customFrameBuilder')}
      />

      <WhatsNewModal
        open={modals.whatsNew}
        currentUiTheme={config.uiTheme || 'xp'}
        onSelectUiTheme={actions.setUiTheme}
        onClose={() => actions.closeModal('whatsNew')}
        onTryItem={actions.tryReleaseFeature}
        onOpenStudio={actions.openStudioFromWhatsNew}
        onOpenReels={() => handleOpenWindowUnified('reels')}
        onOpenCalendar={() => actions.openWindow('calendar')}
      />

      <LookGalleryModal
        open={modals.lookGallery}
        activeLookId={hud.activeLookId}
        onClose={() => actions.closeModal('lookGallery')}
        onApplyLook={actions.applyLookPreset}
        onRollRandom={actions.rollRandomLook}
      />

      <ManualModal
        open={modals.manual}
        onClose={() => actions.closeModal('manual')}
        onSwitchWorkspace={(mode) => actions.setWorkspaceMode?.(mode)}
      />

      <GalleryModal
        open={modals.gallery}
        items={galleryItems}
        onClose={() => actions.closeModal('gallery')}
        onSelectItem={actions.openGalleryItem}
      />

      <ProPassModal
        proState={proState}
        onClose={actions.closeProModal}
        onOpenSaweria={actions.proOpenSaweria}
        onCheckPayment={actions.proCheckPayment}
        onClaimCode={actions.proClaimCode}
        onClaimPromo={actions.proClaimPromo}
      />

      <ReelThankYouModal
        open={modals.reelThankYou}
        exportResult={reelExportResult}
        saweriaQrUrl={saweriaQrUrl}
        onClose={() => actions.closeModal('reelThankYou')}
      />

      <div id="printArea" className="print-only">
        {printUrl && <img id="printImage" src={printUrl} alt="Cetak foto Kandra Studio" />}
      </div>
    </I18nProvider>
  );
}
export default App;
