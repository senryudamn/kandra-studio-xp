import { XpSvgSprite } from './components/XpSvgSprite.jsx';
import { BootSplash } from './components/BootSplash.jsx';
import { DesktopWorkspace } from './components/DesktopWorkspace.jsx';
import { AboutWindow } from './components/AboutWindow.jsx';
import { PlayerWindow } from './components/PlayerWindow.jsx';
import { CommentsExplorerWindow } from './components/CommentsExplorerWindow.jsx';
import { BoothWindow } from './components/BoothWindow.jsx';
import { StartMenu, Taskbar, VolumePopup } from './components/TaskbarAndMenus.jsx';
import { ResultViewerModal } from './components/ResultViewerModal.jsx';
import { LdrModal } from './components/LdrModal.jsx';
import { ProPassModal } from './components/ProPassModal.jsx';
import { FramePickerModal } from './components/FramePickerModal.jsx';
import { CustomFrameBuilderModal } from './components/CustomFrameBuilderModal.jsx';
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

export function App() {
  const {
    refs,
    bootState,
    windows,
    modals,
    startMenuOpen,
    volumeOpen,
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
    rawCompositeCanvas,
    actions
  } = useBoothEngine();

  return (
    <>
      <XpSvgSprite />

      {/* Elemen video tersembunyi untuk webcam lokal & stream PeerJS LDR */}
      <video ref={refs.webcamVideoRef} id="webcamVideo" className="hidden-media" playsInline muted />
      <video ref={refs.remoteVideoRef} id="remoteVideo" className="hidden-media" playsInline />

      <BootSplash bootState={bootState} />

      <main id="xpDesktop" className="xp-desktop">
        <DesktopWorkspace
          commentsCount={commentsState.items.length}
          galleryCount={galleryItems.length}
          isPro={proState.isPro}
          onOpenBooth={() => actions.openWindow('booth')}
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
          }}
        />

        <AboutWindow
          winState={windows.about}
          onFocus={() => actions.focusWindow('about')}
          onMinimize={() => actions.minimizeWindow('about')}
          onClose={() => actions.closeWindow('about')}
          onLaunchBooth={() => actions.openWindow('booth')}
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
          onOpenBooth={() => actions.openWindow('booth')}
          onOpenLdr={() => actions.openModal('ldr')}
          onSubmitComment={actions.submitComment}
        />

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

        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed top-14 left-1/2 z-[160] w-[min(92vw,420px)] -translate-x-1/2 rounded-[4px] border border-[#003c9d] bg-[#0f172a] px-4 py-2 text-center font-mono text-xs font-bold text-[#a7f432] shadow-lg"
          >
            {toastMsg}
          </div>
        )}

        <StartMenu
          open={startMenuOpen}
          isPro={proState.isPro}
          onOpenWindow={(id) => actions.openWindow(id)}
          onOpenModal={(name) => actions.openModal(name)}
          onOpenPro={() => actions.openProModal('')}
          onClose={actions.closeStartMenu}
        />

        <VolumePopup
          open={volumeOpen}
          playerState={playerState}
          onSetVolume={actions.setVolume}
          onToggleMute={actions.toggleMute}
        />

        <Taskbar
          windows={windows}
          playerState={playerState}
          startMenuOpen={startMenuOpen}
          onToggleStart={actions.toggleStartMenu}
          onToggleWindow={actions.toggleWindowFromTaskbar}
          onToggleVolume={actions.toggleVolumePopup}
          onOpenSupport={() => actions.openModal('support')}
        />
      </main>

      <ResultViewerModal
        open={modals.result}
        resultState={resultState}
        rawComposite={rawCompositeCanvas}
        customFrameConfig={customFrameConfig}
        frameOutputSize={frameOutputSize}
        customBgPreviewUrl={customBgPreviewUrl}
        onUploadCustomBackground={actions.uploadCustomBackground}
        onClearCustomBackground={actions.clearCustomBackground}
        onClose={() => actions.closeModal('result')}
        onDownloadPng={() =>
          triggerDownloadUrl(resultState.imageDataUrl, `Kandra_Studio_${Date.now()}.png`)
        }
        onOpenStickerStudio={actions.openStickerStudio}
        onOpenVisualFramePicker={() => actions.openModal('framePicker')}
        onOpenCustomBlankBuilder={actions.openCustomBlankBuilder}
        onUpdateFrameOutputSize={actions.updateFrameOutputSize}
        onGenerateCloudQr={actions.generateCloudQr}
        onChangeLayout={actions.changeResultLayout}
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
        isPro={proState.isPro}
        onSelectFilter={actions.selectFilterById}
        onClose={() => actions.closeModal('filterPicker')}
      />

      <FramePickerModal
        open={modals.framePicker}
        mode={modals.result ? (resultState.isStrip ? 'strip' : 'freeform') : hud.boothMode === 'strip' ? 'strip' : 'freeform'}
        activeTemplateId={
          modals.result
            ? resultState.layout
            : hud.boothMode === 'strip'
              ? hud.stripThemeId
              : config.printLayout || 'xp-viewer'
        }
        rawComposite={modals.result ? rawCompositeCanvas : null}
        customFrameConfig={customFrameConfig}
        stripCols={hud.stripCols}
        stripRows={hud.stripRows}
        isPro={proState.isPro}
        onSelectTemplate={(id) => {
          if (modals.result) {
            return actions.changeResultLayout(id);
          }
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

      <div id="printArea" className="print-only">
        {printUrl && <img id="printImage" src={printUrl} alt="Cetak foto Kandra Studio" />}
      </div>
    </>
  );
}
export default App;
