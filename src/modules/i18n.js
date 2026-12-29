export const DEFAULT_LANGUAGE = 'id';

export const SUPPORTED_LANGUAGES = [
  { id: 'id', code: 'ID', flag: 'ID', name: 'Indonesia', nativeName: 'Bahasa Indonesia', locale: 'id-ID' },
  { id: 'en', code: 'EN', flag: 'EN', name: 'English', nativeName: 'English', locale: 'en-US' },
  { id: 'ja', code: 'JA', flag: 'JP', name: 'Jepang', nativeName: '日本語', locale: 'ja-JP' },
  { id: 'ko', code: 'KO', flag: 'KR', name: 'Korea', nativeName: '한국어', locale: 'ko-KR' },
  { id: 'zh', code: 'ZH', flag: 'CN', name: 'Mandarin', nativeName: '中文', locale: 'zh-CN' }
];

const SUPPORTED_IDS = new Set(SUPPORTED_LANGUAGES.map((l) => l.id));

export function normalizeLanguage(code) {
  if (!code || typeof code !== 'string') return DEFAULT_LANGUAGE;
  const raw = code.trim().toLowerCase();
  if (SUPPORTED_IDS.has(raw)) return raw;
  const prefix = raw.split(/[-_]/)[0];
  if (prefix === 'jp') return 'ja';
  if (prefix === 'kr') return 'ko';
  if (prefix === 'cn') return 'zh';
  return SUPPORTED_IDS.has(prefix) ? prefix : DEFAULT_LANGUAGE;
}

export function getLanguageMeta(code) {
  const id = normalizeLanguage(code);
  return SUPPORTED_LANGUAGES.find((l) => l.id === id) || SUPPORTED_LANGUAGES[0];
}

export const I18N_DICTIONARY = {
  // === Navigation & Taskbar & Start Menu ===
  'nav.start': { id: 'Start', en: 'Start', ja: 'スタート', ko: '시작', zh: '开始' },
  'nav.about': { id: 'Tentang', en: 'About', ja: 'ガイド', ko: '안내', zh: '关于' },
  'nav.studio': { id: 'Studio', en: 'Studio', ja: 'スタジオ', ko: '스튜디오', zh: '影棚' },
  'nav.reels': { id: 'Reels', en: 'Reels', ja: 'Reels', ko: 'Reels', zh: 'Reels' },
  'nav.calendar': { id: 'Kalender', en: 'Calendar', ja: 'カレンダー', ko: '달력', zh: '日历' },
  'nav.comments': { id: 'Komentar', en: 'Comments', ja: 'ゲストブック', ko: '방명록', zh: '留言' },
  'nav.player': { id: 'Musik', en: 'Music', ja: '音楽', ko: '음악', zh: '音乐' },
  'desktop.studio': { id: 'Kandra Studio', en: 'Kandra Studio', ja: 'Kandra Studio', ko: 'Kandra Studio', zh: 'Kandra Studio' },
  'desktop.reels': { id: 'Kandra Reels', en: 'Kandra Reels', ja: 'Kandra Reels', ko: 'Kandra Reels', zh: 'Kandra Reels' },
  'desktop.calendar': { id: 'Kalender', en: 'Calendar', ja: 'カレンダー', ko: '달력', zh: '日历' },
  'desktop.guide': { id: 'Panduan.txt', en: 'Guide.txt', ja: 'ガイド.txt', ko: '가이드.txt', zh: '指南.txt' },
  'desktop.guestbook': { id: 'Buku Tamu', en: 'Guestbook', ja: 'ゲストブック', ko: '방명록', zh: '留言簿' },
  'desktop.music': { id: 'Musik XP', en: 'Music XP', ja: 'Music XP', ko: 'Music XP', zh: 'Music XP' },
  'desktop.gallery': { id: 'Galeri Foto', en: 'Photo Gallery', ja: '写真ギャラリー', ko: '사진 갤러리', zh: '照片图库' },
  'desktop.ldr': { id: 'LDR Bareng', en: 'LDR Together', ja: '遠距離撮影', ko: '장거리 촬영', zh: '异地合照' },
  'desktop.pro': { id: 'Kandra Pro', en: 'Kandra Pro', ja: 'Kandra Pro', ko: 'Kandra Pro', zh: 'Kandra Pro' },
  'desktop.proActive': { id: 'Pro Aktif', en: 'Pro Active', ja: 'Pro有効', ko: 'Pro 활성', zh: 'Pro已激活' },
  'desktop.support': { id: 'Trakteer', en: 'Support', ja: '応援する', ko: '후원하기', zh: '支持赞赏' },

  // === Common Actions ===
  'common.close': { id: 'Tutup', en: 'Close', ja: '閉じる', ko: '닫기', zh: '关闭' },
  'common.minimize': { id: 'Minimize', en: 'Minimize', ja: '最小化', ko: '최소화', zh: '最小化' },
  'common.save': { id: 'Simpan & Tutup', en: 'Save & Close', ja: '保存して閉じる', ko: '저장 후 닫기', zh: '保存并关闭' },
  'common.reset': { id: 'Reset', en: 'Reset', ja: 'リセット', ko: '초기화', zh: '重置' },
  'common.free': { id: 'Gratis', en: 'Free', ja: '無料', ko: '무료', zh: '免费' },
  'common.new': { id: 'BARU', en: 'NEW', ja: '新着', ko: '신규', zh: '最新' },
  'common.today': { id: 'Hari Ini', en: 'Today', ja: '今日', ko: '오늘', zh: '今天' },
  'common.cancel': { id: 'Batalkan', en: 'Cancel', ja: 'キャンセル', ko: '취소', zh: '取消' },
  'common.copy': { id: 'Salin', en: 'Copy', ja: 'コピー', ko: '복사', zh: '复制' },
  'common.closeMenu': { id: 'Tutup Menu', en: 'Close Menu', ja: 'メニューを閉じる', ko: '메뉴 닫기', zh: '关闭菜单' },

  // === Language Switcher & System Tray ===
  'lang.title': { id: 'Bahasa Tampilan Web', en: 'Website Language', ja: '表示言語の切替', ko: '웹사이트 언어', zh: '网站显示语言' },
  'lang.hint': { id: 'Ganti bahasa seluruh antarmuka secara instan', en: 'Switch all interface text instantly', ja: 'UI全体の言語を即時切り替え', ko: '전체 UI 언어를 즉시 전환', zh: '即时切换全站界面语言' },
  'lang.tooltip': { id: 'Ganti Bahasa (ID / EN / JA / KO / ZH)', en: 'Switch Language (ID / EN / JA / KO / ZH)', ja: '言語切替 (ID / EN / JA / KO / ZH)', ko: '언어 변경 (ID / EN / JA / KO / ZH)', zh: '切换语言 (ID / EN / JA / KO / ZH)' },
  'theme.title': { id: 'Tema Tampilan Web', en: 'Website Theme', ja: 'テーマ設定', ko: '웹사이트 테마', zh: '网站主题外观' },
  'theme.calendarLink': { id: 'Lihat Jadwal Event di Kalender', en: 'View Event Schedule in Calendar', ja: 'カレンダーでイベント予定を見る', ko: '달력에서 이벤트 일정 보기', zh: '在日历查看节日日程' },
  'volume.title': { id: 'Volume Master', en: 'Master Volume', ja: 'マスター音量', ko: '마스터 볼륨', zh: '主音量' },
  'volume.unmute': { id: 'Nyalakan Suara', en: 'Unmute Sound', ja: 'ミュート解除', ko: '음소거 해제', zh: '取消静音' },
  'volume.mute': { id: 'Bisukan (Mute)', en: 'Mute', ja: 'ミュート', ko: '음소거', zh: '静音' },

  // === Start Menu ===
  'start.openBooth': { id: 'Buka Kandra Studio', en: 'Open Kandra Studio', ja: 'Kandra Studio を開く', ko: 'Kandra Studio 열기', zh: '打开 Kandra Studio' },
  'start.openBoothSub': { id: 'Gestur, Strip & Koleksi Bingkai', en: 'Gestures, Strips & Frame Collection', ja: 'ジェスチャー・プリクラ風・フレーム', ko: '제스처 · 스티커사진 · 프레임', zh: '手势自拍 · 拍立得连拍 · 相框' },
  'start.openReels': { id: 'Buka Kandra Reels', en: 'Open Kandra Reels', ja: 'Kandra Reels を開く', ko: 'Kandra Reels 열기', zh: '打开 Kandra Reels' },
  'start.openReelsSub': { id: 'Carousel IG, TikTok & Video (Gratis)', en: 'IG Carousel, TikTok & Video (Free)', ja: 'IGカルーセル・TikTok動画作成 (無料)', ko: '인스타 캐러셀 · 틱톡 영상 (무료)', zh: 'IG轮播 · 抖音竖屏视频 (免费)' },
  'start.openCalendar': { id: 'Kalender Event Nasional', en: 'National & Holiday Calendar', ja: '祝日・イベントカレンダー', ko: '국경일 · 이벤트 달력', zh: '节庆主题日历' },
  'start.openCalendarSub': { id: 'Penanda hari besar & tema otomatis', en: 'Holiday markers & auto seasonal themes', ja: '記念日マーカー＆自動テーマ切替', ko: '기념일 표시 및 자동 시즌 테마', zh: '节日标记与自动季节主题' },
  'start.openLdr': { id: 'Foto Bareng LDR', en: 'LDR Group Photobooth', ja: '遠距離ペア撮影 (LDR)', ko: '원격 커플/단체 촬영 (LDR)', zh: '异地同框连线拍照' },
  'start.openLdrSub': { id: 'Peer-to-Peer 2–6 Kamera', en: 'Peer-to-Peer 2–6 Cameras', ja: 'P2Pリアルタイム 2〜6台', ko: 'P2P 실시간 2~6대 카메라', zh: '点对点实时 2–6 机位' },
  'start.openAbout': { id: 'Panduan & Tentang', en: 'Guide & About', ja: '使い方とアプリ情報', ko: '사용 가이드 및 정보', zh: '使用指南与关于' },
  'start.openAboutSub': { id: 'Cara pakai dalam 3 langkah', en: 'How to use in 3 steps', ja: '3ステップの簡単ガイド', ko: '3단계 간단 사용법', zh: '3步快速上手指南' },
  'start.openComments': { id: 'Komentar Pengunjung', en: 'Visitor Guestbook', ja: 'ビジターゲストブック', ko: '방문자 방명록', zh: '访客留言簿' },
  'start.openCommentsSub': { id: 'Buku tamu real-time', en: 'Real-time guestbook', ja: 'リアルタイム感想ノート', ko: '실시간 방명록', zh: '实时留言板' },
  'start.gallery': { id: 'Galeri Sesi Foto', en: 'Session Photo Gallery', ja: '撮影ギャラリー', ko: '촬영 사진 갤러리', zh: '拍摄相册图库' },
  'start.player': { id: 'Pemutar Musik XP', en: 'XP Music Player', ja: 'XP 音楽プレーヤー', ko: 'XP 음악 플레이어', zh: 'XP 音乐播放器' },
  'start.setup': { id: 'Control Panel', en: 'Control Panel', ja: 'コントロールパネル', ko: '제어판', zh: '控制面板' },
  'start.trakteer': { id: 'Dukung via Trakteer', en: 'Support via Trakteer', ja: 'Trakteer で応援する', ko: 'Trakteer로 후원하기', zh: '通过 Trakteer 赞赏支持' },
  'start.proActive': { id: 'Status Kandra Pro', en: 'Kandra Pro Status', ja: 'Kandra Pro ステータス', ko: 'Kandra Pro 상태', zh: 'Kandra Pro 状态' },
  'start.proUpgrade': { id: 'Upgrade Kandra Pro', en: 'Upgrade to Kandra Pro', ja: 'Kandra Pro にアップグレード', ko: 'Kandra Pro 업그레이드', zh: '升级 Kandra Pro' },

  // === Kandra Studio Toolbar & Dock ===
  'booth.gesture': { id: 'Gestur', en: 'Gesture', ja: 'ジェスチャー', ko: '제스처', zh: '手势' },
  'booth.mouse': { id: 'Mouse', en: 'Mouse', ja: 'マウス', ko: '마우스', zh: '鼠标' },
  'booth.frontCam': { id: 'Depan', en: 'Front', ja: '前面カメラ', ko: '전면', zh: '前置' },
  'booth.rearCam': { id: 'Belakang', en: 'Rear', ja: '背面カメラ', ko: '후면', zh: '后置' },
  'booth.demo': { id: 'Demo', en: 'Demo', ja: 'デモ', ko: '데모', zh: '演示' },
  'booth.modeFrame': { id: 'Mode: Bingkai Live (+◇)', en: 'Mode: Live Frame (+◇)', ja: 'モード: ライブフレーム (+◇)', ko: '모드: 라이브 프레임 (+◇)', zh: '模式：实时相框 (+◇)' },
  'booth.modeStrip': { id: 'Mode: Foto Strip Live (+◇)', en: 'Mode: Live Photo Strip (+◇)', ja: 'モード: 4コマプリクラ (+◇)', ko: '모드: 라이브 포토스트립 (+◇)', zh: '模式：实时四格拍立得 (+◇)' },
  'booth.lockFilter': { id: 'Kunci Filter', en: 'Lock Filter', ja: 'フィルター固定', ko: '필터 잠금', zh: '锁定滤镜' },
  'booth.filterLocked': { id: 'Filter Terkunci', en: 'Filter Locked', ja: 'フィルター固定中', ko: '필터 잠김', zh: '滤镜已锁定' },
  'booth.toolsBg': { id: 'Alat & BG', en: 'Tools & BG', ja: 'ツール・背景', ko: '도구 & 배경', zh: '工具与背景' },
  'booth.ldr': { id: 'LDR Bareng', en: 'LDR Together', ja: '遠距離撮影', ko: '장거리 촬영', zh: '异地合照' },
  'booth.uploadPhoto': { id: 'Upload Foto', en: 'Upload Photo', ja: '写真追加', ko: '사진 업로드', zh: '上传照片' },
  'booth.viewFull': { id: 'Lihat Penuh', en: 'Full View', ja: '全体表示', ko: '전체 보기', zh: '查看全图' },
  'booth.lockDiamond': { id: 'Kunci ◇ [L]', en: 'Lock ◇ [L]', ja: '枠を固定 [L]', ko: '프레임 잠금 [L]', zh: '锁定 ◇ [L]' },
  'booth.undoDiamond': { id: 'Batal ◇', en: 'Undo ◇', ja: '取消 ◇', ko: '취소 ◇', zh: '撤销 ◇' },
  'booth.takePhoto': { id: 'Ambil Foto', en: 'Take Photo', ja: '撮影する', ko: '사진 찍기', zh: '立即拍照' },
  'booth.uploadGallery': { id: '↑ Upload Galeri', en: '↑ Upload Files', ja: '↑ 画像読込', ko: '↑ 사진 불러오기', zh: '↑ 从相册上传' },
  'booth.virtualBgTitle': { id: 'Latar Virtual Kamera (AI BG)', en: 'Virtual Camera Background (AI BG)', ja: 'バーチャル背景 (AI BG)', ko: '가상 카메라 배경 (AI BG)', zh: '虚拟摄像头背景 (AI BG)' },
  'booth.chooseBg': { id: 'Pilih BG Foto', en: 'Choose Photo BG', ja: '背景画像を選ぶ', ko: '배경 사진 선택', zh: '选择背景图' },
  'booth.changeBg': { id: 'Ganti BG Foto', en: 'Change Photo BG', ja: '背景画像を変更', ko: '배경 사진 변경', zh: '更换背景图' },
  'booth.loadingBg': { id: 'Memuat AI BG...', en: 'Loading AI BG...', ja: 'AI背景読込中...', ko: 'AI 배경 로딩중...', zh: '正在加载 AI 背景...' },
  'booth.outputSizeTitle': { id: 'Ukuran Output Cetak', en: 'Print Output Size', ja: '出力サイズ設定', ko: '출력 크기 설정', zh: '输出尺寸' },
  'booth.openSetup': { id: 'Pengaturan Kamera, Gestur & Tema', en: 'Camera, Gesture & Theme Settings', ja: 'カメラ・ジェスチャー・テーマ設定', ko: '카메라 · 제스처 · 테마 설정', zh: '摄像头、手势与主题设置' },
  'booth.controlLabel': { id: 'Kendali: ', en: 'Input: ', ja: '操作: ', ko: '제어: ', zh: '控制: ' },
  'booth.gestureOffline': { id: 'Gestur Offline', en: 'Offline Gesture', ja: 'オフライン手認識', ko: '오프라인 제스처', zh: '离线手势识别' },
  'booth.mouseTouch': { id: 'Mouse / Sentuh', en: 'Mouse / Touch', ja: 'マウス / タッチ', ko: '마우스 / 터치', zh: '鼠标 / 触控' },
  'booth.editCanvasPro': { id: '✎ Edit Kanvas Pro', en: '✎ Edit Pro Canvas', ja: '✎ Proキャンバス編集', ko: '✎ Pro 캔버스 편집', zh: '✎ 编辑 Pro 画布' },

  // === Kandra Reels ===
  'reels.section1': { id: '1. Foto Proyek', en: '1. Project Media', ja: '1. プロジェクト素材', ko: '1. 프로젝트 미디어', zh: '1. 项目媒体' },
  'reels.section2': { id: '2. Pilih Gaya & Ukuran Kanvas (Gratis)', en: '2. Style & Canvas Aspect (Free)', ja: '2. スタイルと比率を選択 (無料)', ko: '2. 스타일 및 비율 선택 (무료)', zh: '2. 选择风格与画布尺寸 (免费)' },
  'reels.section3': { id: '3. Bingkai, Grid & Kecepatan Random', en: '3. Frame, Grid & Timing', ja: '3. フレーム・グリッド・速度調整', ko: '3. 프레임 · 그리드 · 속도', zh: '3. 边框、网格与节奏设置' },
  'reels.btnUpload': { id: '+ Upload', en: '+ Upload', ja: '+ 追加', ko: '+ 업로드', zh: '+ 上传' },
  'reels.btnUploadVid': { id: '+ Foto / MP4', en: '+ Photo / MP4', ja: '+ 写真 / MP4', ko: '+ 사진 / MP4', zh: '+ 照片 / MP4' },
  'reels.btnClear': { id: 'Bersihkan', en: 'Clear All', ja: 'すべて消去', ko: '모두 지우기', zh: '清空' },
  'reels.emptyHint': { id: 'Tarik foto ke preview atau klik Upload / Galeri untuk mulai menyusun urutan.', en: 'Drop photos onto the preview or click Upload / Gallery to arrange slides.', ja: 'プレビューに写真をドロップするか、「追加」からスライドを作成してください。', ko: '미리보기로 사진을 드래그하거나 업로드를 눌러 순서를 구성하세요.', zh: '将照片拖入预览区或点击上传 / 相册开始排序。' },
  'reels.play': { id: 'Putar Preview', en: 'Play Preview', ja: 'プレビュー再生', ko: '미리보기 재생', zh: '播放预览' },
  'reels.pause': { id: 'Jeda', en: 'Pause', ja: '一時停止', ko: '일시정지', zh: '暂停' },
  'reels.exportFree': { id: 'Ekspor Video (Gratis)', en: 'Export Video (Free)', ja: '動画を書き出す (無料)', ko: '영상 내보내기 (무료)', zh: '免费导出视频' },
  'reels.edit4Corners': { id: 'Atur 4 Sudut Kotak', en: 'Adjust 4 Corners', ja: '4隅の位置を調整', ko: '4모서리 위치 조정', zh: '调整四角位置' },
  'reels.editSubject': { id: 'Atur Titik Subjek', en: 'Set Subject Focus', ja: 'フォーカス位置調整', ko: '피사체 초점 조정', zh: '调整主体焦点' },
  'reels.aspectLabel': { id: 'Ukuran Video / Carousel (IG, TikTok, Reels)', en: 'Video / Carousel Size (IG, TikTok, Reels)', ja: '動画・カルーセルサイズ (IG / TikTok)', ko: '영상 / 캐러셀 비율 (IG, 틱톡)', zh: '视频 / 轮播尺寸 (IG、抖音)' },
  'reels.borderLabel': { id: 'Ketebalan Bingkai', en: 'Border Thickness', ja: '枠の太さ', ko: '테두리 두께', zh: '边框粗细' },
  'reels.fitLabel': { id: 'Rasio Foto', en: 'Photo Fit', ja: '写真の収め方', ko: '사진 맞춤', zh: '照片适配' },
  'reels.fitCover': { id: 'Isi Penuh (Crop {badge})', en: 'Fill Frame (Crop {badge})', ja: '枠いっぱいに切り抜き ({badge})', ko: '꽉 채우기 ({badge} 자르기)', zh: '铺满裁剪 ({badge})' },
  'reels.fitContain': { id: 'Muat Utuh (Fit)', en: 'Fit Whole Photo', ja: '全体を収める (余白あり)', ko: '전체 맞추기 (여백 포함)', zh: '完整保留 (留边)' },
  'reels.drosteCadence': { id: 'Ritme Patah-Patah (Stop-Motion Droste)', en: 'Stop-Motion Cadence (Droste Steps)', ja: 'コマ送りステップ数 (Droste)', ko: '스톱모션 컷 수 (Droste)', zh: '定格顿挫节奏 (Droste)' },
  'reels.droste5': { id: '5 Langkah (Ekstra Patah & Beat Berat)', en: '5 Steps (Heavy Stop-Motion Beat)', ja: '5ステップ (強めのコマ送り)', ko: '5단계 (강한 스톱모션)', zh: '5 步 (超强定格顿挫)' },
  'reels.droste7': { id: '7 Langkah (Patah-Patah Klasik IG)', en: '7 Steps (Classic IG Choppy Cadence)', ja: '7ステップ (定番IGストップモーション)', ko: '7단계 (클래식 IG 끊김 리듬)', zh: '7 步 (经典 IG 定格节奏)' },
  'reels.droste9': { id: '9 Langkah (Patah-Patah Cepat)', en: '9 Steps (Snappy Fast)', ja: '9ステップ (テンポ速め)', ko: '9단계 (빠른 템포)', zh: '9 步 (明快节奏)' },
  'reels.frameColor': { id: 'Warna Bingkai:', en: 'Frame Color:', ja: '枠の色:', ko: '테두리 색상:', zh: '边框颜色:' },
  'reels.paperColor': { id: 'Warna Kertas:', en: 'Paper Color:', ja: '紙の色:', ko: '종이 색상:', zh: '纸张颜色:' },
  'reels.customColor': { id: 'Kustom', en: 'Custom', ja: 'カスタム', ko: '직접 선택', zh: '自定义' },
  'reels.resetShape': { id: 'Reset Bentuk', en: 'Reset Shape', ja: '形をリセット', ko: '모양 초기화', zh: '重置形状' },
  'reels.scale': { id: 'Skala:', en: 'Scale:', ja: '拡大:', ko: '배율:', zh: '缩放:' },
  'reels.gridSize': { id: 'Ukuran Kotak Grid Simetris', en: 'Symmetric Grid Cell Size', ja: '対称グリッドサイズ', ko: '대칭 그리드 셀 크기', zh: '对称网格大小' },
  'reels.randomSpeed': { id: 'Kecepatan Random Kotak', en: 'Tile Blink Speed', ja: 'ランダム点滅速度', ko: '타일 깜박임 속도', zh: '方块随机闪烁速度' },
  'reels.cutoutTitle': { id: 'Bentuk Potongan Cutout & Pola Piksel (13 Pilihan)', en: 'Cutout Shape & Pixel Pattern (13 Presets)', ja: '切り抜き＆ピクセル形状 (13種類)', ko: '컷아웃 모양 & 픽셀 패턴 (13종)', zh: '镂空剪纸与像素形状 (13种)' },
  'reels.paperTex': { id: 'Tekstur Kertas', en: 'Paper Texture', ja: '紙の質感', ko: '종이 질감', zh: '纸张纹理' },
  'reels.paperBadge': { id: 'Label Panel Atas', en: 'Top Panel Label', ja: '上部パネルラベル', ko: '상단 패널 라벨', zh: '顶部标签样式' },
  'reels.outputMode': { id: 'Mode Ekspor Hasil (Gabungan 3 & 5)', en: 'Export Output Mode', ja: '書き出しモード', ko: '내보내기 모드', zh: '导出模式' },
  'reels.poeticLabel': { id: 'Teks Catatan Puitis (Opsional)', en: 'Poetic Note Text (Optional)', ja: 'メモテキスト (任意)', ko: '감성 메모 문구 (선택)', zh: '诗意短句备注 (可选)' },
  'reels.zineLayout': { id: 'Komposisi Zine Kolase (REEL 04)', en: 'Zine Collage Layout (REEL 04)', ja: 'Zineコラージュ構成 (REEL 04)', ko: '진 콜라주 레이아웃 (REEL 04)', zh: '杂志拼贴排版 (REEL 04)' },
  'reels.zineQuery': { id: 'Teks Bar Pencarian Zine', en: 'Zine Search Bar Text', ja: '検索バー表示テキスト', ko: '검색창 문구', zh: '杂志搜索栏文字' },

  // === Calendar ===
  'cal.eventActive': { id: 'EVENT AKTIF', en: 'ACTIVE EVENT', ja: '開催中イベント', ko: '진행 중 이벤트', zh: '当前节日活动' },
  'cal.normalDay': { id: 'HARI NORMAL', en: 'REGULAR DAY', ja: '通常日', ko: '일반 일정', zh: '日常模式' },
  'cal.useBundle': { id: 'Pakai Tema & Bingkai', en: 'Apply Theme & Frame', ja: 'テーマと枠を適用', ko: '테마 및 프레임 적용', zh: '启用主题与相框' },
  'cal.activateEvent': { id: 'Aktifkan Tema & Bingkai', en: 'Activate Theme & Frame', ja: 'テーマ＆枠を有効化', ko: '테마 & 프레임 활성화', zh: '激活节日主题与相框' },
  'cal.lockedBtn': { id: 'Terkunci Hingga Event Aktif', en: 'Locked Until Event Window', ja: 'イベント期間外のためロック中', ko: '이벤트 기간 외 잠금', zh: '非活动期内已锁定' },
  'cal.unlockedNow': { id: 'TERBUKA SEKARANG', en: 'UNLOCKED NOW', ja: 'ただいま開放中', ko: '지금 사용 가능', zh: '现已解锁' },
  'cal.lockedNow': { id: 'TERKUNCI SAAT INI', en: 'CURRENTLY LOCKED', ja: '期間外ロック', ko: '현재 잠김', zh: '当前已锁定' },
  'cal.jumpList': { id: 'Daftar Event {year} (Klik untuk lompat)', en: '{year} Event Schedule (Click to jump)', ja: '{year}年 イベント一覧 (クリックで移動)', ko: '{year}년 이벤트 일정 (클릭 시 이동)', zh: '{year}年 节日日程 (点击跳转)' },
  'cal.normalDesc': { id: 'Tema event otomatis mati setelah masa acara lewat dan bingkai eksklusif event terkunci hingga periode berikutnya.', en: 'Seasonal themes automatically turn off once the holiday ends, and exclusive event frames lock until the next window.', ja: 'イベント終了後は自動的に通常テーマへ戻り、限定フレームも次回期間までロックされます。', ko: '이벤트 기간이 지나면 시즌 테마가 자동 해제되며 전용 프레임도 다음 기간까지 잠깁니다.', zh: '节日结束后主题将自动恢复默认，专属相框也会锁定至下次节日开启。' },

  // === Setup / Support / Filter / Frame / Result / About / ThankYou Modals ===
  'setup.title': { id: 'Control_Panel.cpl — Pengaturan Kamera & Gestur', en: 'Control_Panel.cpl — Language, Camera & Gesture Settings', ja: 'Control_Panel.cpl — 言語・カメラ・ジェスチャー設定', ko: 'Control_Panel.cpl — 언어 · 카메라 · 제스처 설정', zh: 'Control_Panel.cpl — 语言、相机与手势设置' },
  'setup.language': { id: 'Bahasa Tampilan Website', en: 'Website Language', ja: '表示言語 (Language)', ko: '웹사이트 언어 (Language)', zh: '网站语言 (Language)' },
  'setup.theme': { id: 'Tema Tampilan Website', en: 'Website Visual Theme', ja: '表示テーマ', ko: '웹사이트 테마', zh: '网站外观主题' },
  'setup.defaultFrame': { id: 'Template Bingkai Default', en: 'Default Frame Template', ja: '既定フレーム', ko: '기본 프레임 템플릿', zh: '默认相框模板' },
  'setup.cameraFacing': { id: 'Kamera HP / Lensa Aktif', en: 'Active Camera Lens', ja: '使用カメラレンズ', ko: '사용 카메라 렌즈', zh: '启用摄像头' },
  'setup.countdown': { id: 'Hitungan Mundur (Detik)', en: 'Timer Countdown (Seconds)', ja: 'カウントダウン (秒)', ko: '카운트다운 (초)', zh: '倒计时 (秒)' },
  'setup.mirror': { id: 'Mirror Kamera Selfie (Cermin)', en: 'Mirror Selfie Camera', ja: '自撮りカメラを左右反転', ko: '셀피 카메라 좌우 반전', zh: '自拍画面镜像翻转' },
  'setup.bright': { id: 'Auto Cerah Wajah', en: 'Auto Face Brightening', ja: '美肌・明るさ自動補正', ko: '얼굴 자동 밝기 보정', zh: '人像自动提亮' },
  'setup.sound': { id: 'Efek Suara & Shutter', en: 'Shutter & Sound Effects', ja: 'シャッター音と効果音', ko: '셔터음 및 효과음', zh: '快门音与音效' },
  'setup.watermark': { id: 'Tampilkan Watermark Tanggal', en: 'Show Date Watermark', ja: '日付透かしを表示', ko: '날짜 워터마크 표시', zh: '显示日期水印' },
  'setup.recap': { id: 'Rekam Video Recap Sesi', en: 'Record Session Video Recap', ja: 'セッション動画を録画', ko: '세션 리캡 영상 녹화', zh: '录制拍摄花絮视频' },
  'setup.resetAll': { id: 'Reset Pengaturan Awal', en: 'Reset to Defaults', ja: '初期設定に戻す', ko: '기본 설정으로 초기화', zh: '恢复默认设置' },

  'thankyou.heading': { id: 'Terima kasih telah menggunakan Kandra Reels', en: 'Thank you for using Kandra Reels', ja: 'Kandra Reels をご利用いただきありがとうございます', ko: 'Kandra Reels를 이용해 주셔서 감사합니다', zh: '感谢使用 Kandra Reels' },
  'thankyou.downloadVideo': { id: 'Unduh Video', en: 'Download Video', ja: '動画をダウンロード', ko: '영상 다운로드', zh: '下载视频' },
  'thankyou.makeAgain': { id: 'Buat Video Lagi', en: 'Create Another Video', ja: 'もう1本作る', ko: '다시 만들기', zh: '再制作一个' },
  'thankyou.supportTitle': { id: 'Mau dukung website ini terus berkembang?', en: 'Want to support this free project?', ja: 'この無料プロジェクトの成長を応援しませんか？', ko: '이 무료 웹사이트의 발전을 응원해 주시겠어요?', zh: '想支持这个免费网站继续发展吗？' },
  'thankyou.supportBtn': { id: 'Dukung via Trakteer', en: 'Support via Trakteer', ja: 'Trakteer で応援する', ko: 'Trakteer로 후원하기', zh: '通过 Trakteer 赞赏' },
  'thankyou.later': { id: 'Nanti Saja', en: 'Maybe Later', ja: 'また今度', ko: '다음에 하기', zh: '下次再说' },

  'result.title': { id: 'XP Picture Viewer — Hasil Sesi Foto', en: 'XP Picture Viewer — Session Photo Result', ja: 'XP フォトビューアー — 撮影結果', ko: 'XP 사진 뷰어 — 촬영 결과', zh: 'XP 图片查看器 — 拍摄成品' },
  'result.ready': { id: 'Foto Siap Disimpan!', en: 'Photo Ready to Save!', ja: '写真の保存準備ができました！', ko: '사진 저장 준비 완료!', zh: '照片已就绪可保存！' },
  'result.downloadPng': { id: 'Unduh Foto Hasil (PNG)', en: 'Download Photo (PNG)', ja: '写真を保存 (PNG)', ko: '사진 다운로드 (PNG)', zh: '下载成品照片 (PNG)' },
  'result.stickers': { id: '✦ Hias Stiker & Latar', en: '✦ Decorate Stickers & BG', ja: '✦ スタンプ・背景編集', ko: '✦ 스티커 & 배경 꾸미기', zh: '✦ 装饰贴纸与背景' },
  'result.makeQr': { id: 'Buat QR Simpan HP', en: 'Create Phone QR Link', ja: 'スマホ保存用QR生成', ko: '모바일 저장용 QR 생성', zh: '生成手机保存二维码' },
  'result.print4r': { id: 'Cetak 4R', en: 'Print 4R', ja: '4R 印刷', ko: '4R 인화', zh: '打印 4R' },
  'result.retake': { id: 'Ambil Foto Baru', en: 'Take New Photo', ja: '新しく撮り直す', ko: '새 사진 찍기', zh: '重新拍摄' },

  'splash.welcome': { id: 'Selamat Datang', en: 'Welcome', ja: 'ようこそ', ko: '환영합니다', zh: '欢迎使用' }
};

// Reverse index from exact Indonesian string -> entry in I18N_DICTIONARY + supplementary phrases
const SUPPLEMENTARY_PHRASES = {
  'Belum ada foto di kanvas': {
    en: 'No media on canvas yet',
    ja: 'キャンバスにまだ写真がありません',
    ko: '캔버스에 사진이 아직 없습니다',
    zh: '画布上还没有照片'
  },
  'Tambah 1 foto lagi untuk mengaktifkan transisi video': {
    en: 'Add 1 more photo to enable video transitions',
    ja: 'トランジションを有効にするには写真をあと1枚追加してください',
    ko: '영상 전환을 활성화하려면 사진을 1장 더 추가하세요',
    zh: '再添加 1 张照片即可开启视频过渡效果'
  },
  'Semua gaya gratis tanpa watermark.': {
    en: 'All video styles are 100% free with zero watermarks.',
    ja: 'すべての動画スタイルが完全無料・透かしなし。',
    ko: '모든 영상 스타일은 워터마크 없이 무료입니다.',
    zh: '所有视频风格完全免费且无水印。'
  },
  'Bersihkan': { id: 'Bersihkan', en: 'Clear All', ja: 'すべて消去', ko: '모두 지우기', zh: '清空' },
  'Tutup': { id: 'Tutup', en: 'Close', ja: '閉じる', ko: '닫기', zh: '关闭' },
  'Simpan': { id: 'Simpan', en: 'Save', ja: '保存', ko: '저장', zh: '保存' },
  'Filter Terkunci': { id: 'Filter Terkunci', en: 'Filter Locked', ja: 'フィルター固定中', ko: '필터 잠김', zh: '滤镜已锁定' },
  'Kunci Filter': { id: 'Kunci Filter', en: 'Lock Filter', ja: 'フィルター固定', ko: '필터 잠금', zh: '锁定滤镜' },
  'Dukung Kreator (Trakteer)': { en: 'Support Creator (Trakteer)', ja: 'クリエイターを応援 (Trakteer)', ko: '제작자 후원 (Trakteer)', zh: '赞赏支持作者 (Trakteer)' },
  'Atur Volume & Mute': { en: 'Volume & Mute', ja: '音量・ミュート', ko: '볼륨 및 음소거', zh: '音量与静音' },
  'Buka Kandra Photobooth Sekarang': { en: 'Open Kandra Photobooth Now', ja: '今すぐフォトブースを開く', ko: '지금 포토부스 열기', zh: '立即打开 Kandra 照相馆' },
  'Cara Pakai dalam 3 Langkah': { en: 'How to Use in 3 Steps', ja: '3ステップの使い方', ko: '3단계 사용 방법', zh: '3步使用说明' },
  'Kontrol Gestur & Mouse': { en: 'Gesture & Mouse Controls', ja: 'ジェスチャー＆マウス操作', ko: '제스처 및 마우스 제어', zh: '手势与鼠标控制' },
  'Pilih Filter & Desain Bingkai': { en: 'Choose Filter & Frame Design', ja: 'フィルターとフレームを選択', ko: '필터 및 프레임 디자인 선택', zh: '选择滤镜与相框设计' },
  'Foto Bareng Jarak Jauh': { en: 'Long-Distance Group Photo', ja: '遠距離ペアフォト撮影', ko: '장거리 원격 합동 촬영', zh: '异地远程合照' },
  'Traktir Kopi': { en: 'Buy Me a Coffee', ja: 'コーヒーを奢る', ko: '커피 후원하기', zh: '请喝一杯咖啡' },
  'Tulis Kesanmu': { en: 'Write Your Note', ja: '感想を書く', ko: '방명록 남기기', zh: '写下你的留言' },
  'Nama kamu...': { en: 'Your name...', ja: 'お名前...', ko: '이름 입력...', zh: '你的名字...' },
  'Tulis kesanmu setelah mencoba Kandra Studio XP...': { en: 'Share your thoughts after trying Kandra Studio XP...', ja: 'Kandra Studio XPを使った感想を教えてください...', ko: 'Kandra Studio XP 사용 소감을 남겨주세요...', zh: '分享你体验 Kandra Studio XP 的感受...' },
  'Kirim Komentar': { en: 'Post Comment', ja: 'コメントを投稿', ko: '댓글 남기기', zh: '发送留言' },
  'Aksi Cepat Folder': { en: 'Quick Actions', ja: 'クイック操作', ko: '빠른 작업', zh: '快速操作' },
  'Buka Photobooth': { en: 'Open Photobooth', ja: 'フォトブースを開く', ko: '포토부스 열기', zh: '打开照相馆' },
  'Putar BGM': { en: 'Play BGM', ja: 'BGM再生', ko: '배경음악 재생', zh: '播放背景音乐' },
  'Jeda Musik': { en: 'Pause Music', ja: '音楽を一時停止', ko: '음악 일시정지', zh: '暂停音乐' },
  'Tipis': { en: 'Thin', ja: '細い', ko: '얇게', zh: '细边框' },
  'Sedang': { en: 'Medium', ja: '普通', ko: '보통', zh: '中等边框' },
  'Tebal': { en: 'Thick', ja: '太い', ko: '두껍게', zh: '粗边框' },
  'Tanpa Bingkai': { en: 'No Border', ja: '枠なし', ko: '테두리 없음', zh: '无边框' },
  'Dukung Kandra Studio XP!': { en: 'Support Kandra Studio XP!', ja: 'Kandra Studio XP を応援しよう！', ko: 'Kandra Studio XP를 응원해주세요!', zh: '支持 Kandra Studio XP！' },
  'Buka Halaman Trakteer': { en: 'Open Trakteer Page', ja: 'Trakteer ページを開く', ko: 'Trakteer 페이지 열기', zh: '打开 Trakteer 页面' },
  'Aktifkan Kandra Pro (24 Jam)': { en: 'Activate Kandra Pro (24 Hours)', ja: 'Kandra Pro を有効化 (24時間)', ko: 'Kandra Pro 활성화 (24시간)', zh: '激活 Kandra Pro (24小时)' },
  'Kamera Depan (Selfie)': { en: 'Front Camera (Selfie)', ja: 'フロントカメラ (自撮り)', ko: '전면 카메라 (셀피)', zh: '前置摄像头 (自拍)' },
  'Kamera Belakang (HP / Tablet)': { en: 'Rear Camera (Phone / Tablet)', ja: '背面カメラ (スマホ・タブレット)', ko: '후면 카메라 (모바일)', zh: '后置摄像头 (手机 / 平板)' },
  'Simpan & Tutup': { en: 'Save & Close', ja: '保存して閉じる', ko: '저장 후 닫기', zh: '保存并关闭' },
  'Mengerti & Tutup': { en: 'Got It & Close', ja: '確認して閉じる', ko: '확인 후 닫기', zh: '知道了并关闭' },
  'Coba Filter Ini': { en: 'Try This Filter', ja: 'このフィルターを試す', ko: '이 필터 적용하기', zh: '试用此滤镜' },
  'Buka Kalender Event': { en: 'Open Event Calendar', ja: 'イベントカレンダーを開く', ko: '이벤트 달력 열기', zh: '打开节日日历' },
  'Hapus Lagu': { en: 'Remove Track', ja: '曲を削除', ko: '곡 삭제', zh: '移除歌曲' },
  'Buat Room LDR Baru': { en: 'Create New LDR Room', ja: '新しいLDRルームを作成', ko: '새 LDR 방 만들기', zh: '创建新的异地房间' },
  'Gabung ke Room Sekarang': { en: 'Join Room Now', ja: 'ルームに参加する', ko: '지금 방 참여하기', zh: '立即加入房间' },
  'Putuskan Koneksi LDR': { en: 'Disconnect LDR', ja: 'LDR接続を切断', ko: 'LDR 연결 끊기', zh: '断开异地连线' },
  'Salin Link': { en: 'Copy Link', ja: 'リンクをコピー', ko: '링크 복사', zh: '复制链接' },
  'Lanjut ke Studio': { en: 'Continue to Studio', ja: 'スタジオへ進む', ko: '스튜디오로 계속하기', zh: '继续前往影棚' },
  'Batalkan Ekspor': { en: 'Cancel Export', ja: '書き出しを中止', ko: '내보내기 취소', zh: '取消导出' },
  'Video Selesai Diekspor - Kandra Reels': { en: 'Video Exported - Kandra Reels', ja: '動画の書き出し完了 - Kandra Reels', ko: '영상 내보내기 완료 - Kandra Reels', zh: '视频导出完成 - Kandra Reels' },
  'Zoom-out patah-patah (stop-motion): foto mengecil bertahap masuk ke 4 sudut kotak target.': {
    en: 'Choppy stop-motion Droste pull-back: photos shrink step-by-step into a custom 4-corner frame.',
    ja: 'コマ送りドロップズーム：写真が段階的に縮小して次の写真の4隅フレームに収まります。',
    ko: '스톱모션 드로스테 줌아웃: 사진이 단계별로 작아지며 다음 사진의 4모서리 프레임 안으로 들어갑니다.',
    zh: '定格画中画缩放：照片逐帧顿挫缩小并嵌进下一张照片的四角区域。'
  },
  'Carousel panorama (foto/MP4) dengan garis milimeter simetris & mosaik pixel bleed di batas slide.': {
    en: 'Panoramic carousel (photo/MP4) with symmetric millimeter grid and mosaic pixel bleed at slide seams.',
    ja: '対称方眼グリッド＆スライド境界にモザイク・ピクセルブリードが散るパノラマカルーセル (写真/MP4)。',
    ko: '대칭 모눈 그리드와 슬라이드 경계 모자이크 픽셀 블리드가 적용된 파노라마 캐러셀 (사진/MP4).',
    zh: '对称毫米网格与滑块边界马赛克像素渗透效果的全景轮播（支持照片/MP4）。'
  },
  'Gabungan kertas linen lusuh/origami & lubang foto timbal-balik dengan 12+ pola piksel dan bentuk unik Pinterest.': {
    en: 'Aged linen/origami paper & reversible photo cutouts featuring 13 pixel art and collage shapes.',
    ja: 'リネン・折り紙ペーパー＆表裏カットアウト（ドット絵猫や鍵穴など13種類）。',
    ko: '리넨·오리가미 종이와 양면 컷아웃 프레임 (픽셀 고양이 등 13가지 모양).',
    zh: '亚麻/折纸质感双面镂空拼贴（含像素猫等 13 种独特形状）。'
  },
  'Zine eksperimental: filmstrip 3-panel & flare anamorfik, kapsul search bar, risograph & kelopak sobek.': {
    en: 'Experimental zine collage: 3-panel filmstrip with anamorphic flare, search pill, risograph & torn petals.',
    ja: '実験的Zineコラージュ：3コマフィルム＆フレア、検索カプセル、リソグラフ、ちぎり花びら。',
    ko: '실험적 진 콜라주: 3단 필름스트립 & 플레어, 검색 캡슐, 리소그래프, 찢긴 꽃잎.',
    zh: '实验杂志拼贴：三格胶片光斑、搜索胶囊栏、孔版印刷与撕裂花瓣风格。'
  },
  'Linen Lusuh & Lipat': { en: 'Aged Folded Linen', ja: '風合いリネン＆折り目', ko: '빈티지 리넨 & 접힘', zh: '复古亚麻折痕纸' },
  'Krem Origami Halus': { en: 'Smooth Cream Origami', ja: 'なめらか折り紙クリーム', ko: '부드러운 크림 오리가미', zh: '细腻奶油折纸' },
  'Catatan Puitis': { en: 'Poetic Note', ja: 'ポエムノート', ko: '감성 메모', zh: '诗意短句' },
  'Jam Kamera Kuning': { en: 'Amber Camera Stamp', ja: 'イエロー日付スタンプ', ko: '노란 카메라 시간 스탬프', zh: '黄色胶片时间印章' },
  'Catatan + Jam': { en: 'Note + Timestamp', ja: 'ノート＋時刻スタンプ', ko: '메모 + 시간 스탬프', zh: '短句 + 时间戳' },
  'Polos Tanpa Teks': { en: 'Clean (No Text)', ja: 'テキストなし', ko: '텍스트 없음', zh: '纯图无字' },
  'Carousel Per Slide (Foto / MP4)': { en: 'Per-Slide Carousel (Photo / MP4)', ja: 'スライド別カルーセル (写真/MP4)', ko: '슬라이드별 캐러셀 (사진/MP4)', zh: '逐页轮播导出 (照片 / MP4)' },
  'Halus (36 px)': { en: 'Fine (36 px)', ja: '細かい (36 px)', ko: '작게 (36 px)', zh: '精细 (36 px)' },
  'Standar IG (45 px)': { en: 'IG Standard (45 px)', ja: 'IG標準 (45 px)', ko: 'IG 표준 (45 px)', zh: 'IG 标准 (45 px)' },
  'Besar (54 px)': { en: 'Large (54 px)', ja: '大きめ (54 px)', ko: '크게 (54 px)', zh: '大格 (54 px)' },
  'Mengerti': { en: 'Got It', ja: '確認', ko: '확인', zh: '知道了' },
  '1 Sumber, Multi Dunia': {
    en: 'One Source, Many Worlds',
    ja: '1つの素材、無数の世界',
    ko: '하나의 소스, 다채로운 세계',
    zh: '一处画源，多元视觉世界'
  },
  'Pilih resep gaya siap pakai untuk langsung mengganti filter prosedural, format bingkai, dan komposisi studio dalam 1 klik.': {
    en: 'Pick a curated recipe to swap procedural shaders, frame architecture, and layout in one click.',
    ja: 'ワンクリックでシェーダー、フレーム構成、レイアウトをまとめて切り替えます。',
    ko: '원클릭으로 프로시저럴 셰이더, 프레임, 스튜디오 구성을 한 번에 적용하세요.',
    zh: '一键切换预设配方，即刻联动程序化滤镜、相框版式与影棚构图。'
  },
  'ROLL Acak': { en: 'ROLL Random', ja: 'ランダム ROLL', ko: '랜덤 ROLL', zh: '随机 ROLL' },
  'Terapkan Gaya': { en: 'Apply Look', ja: '適用する', ko: '스타일 적용', zh: '应用造型' },
  'Sedang Aktif': { en: 'Currently Active', ja: '適用中', ko: '현재 적용됨', zh: '当前使用中' },
  'Terkunci di luar periode event': {
    en: 'Locked outside event window',
    ja: 'イベント期間外のためロック中',
    ko: '이벤트 기간 외 잠금됨',
    zh: '非活动期间已锁定'
  },
  'Semua': { en: 'All', ja: 'すべて', ko: '전체', zh: '全部' },
  'Geometri & Sobel': { en: 'Geometry & Sobel', ja: '幾何学＆エッジ', ko: '지오메트리 & 엣지', zh: '几何与边缘映射' },
  'Retro Y2K & CRT': { en: 'Retro Y2K & CRT', ja: 'レトロ Y2K・CRT', ko: '레트로 Y2K & CRT', zh: '复古 Y2K 与 CRT' },
  'Editorial & Film': { en: 'Editorial & Film', ja: 'エディトリアル＆フィルム', ko: '에디토리얼 & 필름', zh: '杂志编辑与胶片' },
  'Event Musiman': { en: 'Seasonal Events', ja: '季節イベント', ko: '시즌 이벤트', zh: '节庆限定' },
  'Galeri': { en: 'Gallery', ja: 'ギャラリー', ko: '갤러리', zh: '灵感图库' },
  'Panduan': { en: 'Manual', ja: 'マニュアル', ko: '가이드', zh: '手册隐私' },
  'Ambil Foto': { en: 'Take Photo', ja: '撮影する', ko: '사진 찍기', zh: '立即拍照' },
  'Simpan & Bagikan': { en: 'Save & Share', ja: '保存・共有', ko: '저장 및 공유', zh: '保存并分享' },
  'Compare': { en: 'Compare', ja: '元画像比較', ko: '원본 비교', zh: '对比原图' },
  'Kembali Normal': { en: 'Back to Shader', ja: '通常表示に戻る', ko: '기본 보기로', zh: '恢复滤镜' },
  'KAMERA & INPUT': { en: 'CAMERA & INPUT', ja: 'カメラ＆入力', ko: '카메라 및 입력', zh: '摄像头与输入' },
  'BINGKAI & FORMASI': { en: 'FRAME & LAYOUT', ja: 'フレーム構成', ko: '프레임 및 구성', zh: '相框与版式' },
  'SHADER & FILTER': { en: 'SHADERS & FILTERS', ja: 'シェーダー＆フィルター', ko: '셰이더 및 필터', zh: '程序滤镜' },
  'AUDIO, KONFIG & ALAT': { en: 'AUDIO, SETUP & TOOLS', ja: '音楽・設定・ツール', ko: '오디오 · 설정 · 도구', zh: '音频 · 设置 · 工具' },
  'KALENDER EVENT': { en: 'EVENT CALENDAR', ja: 'イベント予定', ko: '이벤트 달력', zh: '节日日历' },
  'EKSPOR & DUKUNGAN': { en: 'EXPORT & SUPPORT', ja: '書き出し＆応援', ko: '내보내기 및 후원', zh: '导出与赞赏' },
  'Bingkai Single': { en: 'Single Frame', ja: 'シングル枠', ko: '단일 프레임', zh: '单框模式' },
  'Foto Strip': { en: 'Photo Strip', ja: '4コマストリップ', ko: '포토 스트립', zh: '多格拍立得' },
  'Pilih 45+ Bingkai & Strip': { en: 'Browse 45+ Frames & Strips', ja: '45種以上のフレーム一覧', ko: '45종 이상 프레임 선택', zh: '浏览 45+ 款相框与贴纸边框' },
  'Semua 35 Filter Visual': { en: 'All 35 Visual Filters', ja: '全35種のビジュアルフィルター', ko: '전체 35종 필터 보기', zh: '查看全部 35 款视觉滤镜' },
  'Privasi & Panduan': { en: 'Privacy & Manual', ja: 'プライバシー＆使い方', ko: '개인정보 및 가이드', zh: '隐私声明与指南' },
  'TUJUAN PUBLIKASI (RESIZE INSTAN)': {
    en: 'PUBLISH DESTINATION (INSTANT RESIZE)',
    ja: '書き出し先プリセット (自動リサイズ)',
    ko: '게시 대상 프리셋 (즉시 리사이즈)',
    zh: '发布平台预设（一键调整尺寸）'
  },
  'Mode Ruang Kerja': { en: 'Workspace Mode', ja: 'ワークスペースモード', ko: '작업 공간 모드', zh: '工作区模式' },
  'Tingkat Kontrol Atelier': { en: 'Atelier Control Tier', ja: '操作レベル (Easy / Pro)', ko: '아틀리에 제어 단계', zh: '工作室控制层级' },
  'Geometri & Garis': { en: 'Geometry & Lines', ja: '幾何学＆ライン', ko: '기하학 & 선', zh: '几何与线条' },
  'Dither & Cetak': { en: 'Dither & Print', ja: 'ディザ＆プリント', ko: '디더 & 프린트', zh: '抖动与印刷' },
  'Aksara & Retro': { en: 'Type & Retro', ja: '文字＆レトロ', ko: '타이포 & 레트로', zh: '文字与复古' },
  'Ganti BG': { en: 'Swap BG', ja: '背景変更', ko: '배경 변경', zh: '更换背景' },
  'Reset Latar Virtual': { en: 'Reset Virtual BG', ja: 'バーチャル背景解除', ko: '가상 배경 초기화', zh: '重置虚拟背景' },
  'Fokus Slot': { en: 'Focus Slot', ja: '枠にズーム', ko: '슬롯 확대', zh: '聚焦槽位' },
  'Hapus Slot': { en: 'Clear Slot', ja: '写真消去', ko: '슬롯 비우기', zh: '清空槽位' },
  'Bingkai': { en: 'Frame', ja: 'フレーム', ko: '프레임', zh: '相框' },
  'Selesai': { en: 'Finish', ja: '完了', ko: '완료', zh: '完成' },
  'Album': { en: 'Album', ja: 'アルバム', ko: '앨범', zh: '相册' },
  'Jadwal Event': { en: 'Event Schedule', ja: 'イベント予定', ko: '일정 보기', zh: '活动日程' },
  'Selesai & Ekspor': { en: 'Finish & Export', ja: '完了＆書き出し', ko: '완료 및 내보내기', zh: '完成并导出' },
  'IG Feed Portrait': { en: 'IG Feed Portrait', ja: 'IGフィード 4:5', ko: 'IG 피드 4:5', zh: 'IG 信息流竖图' },
  'IG Story / Reels': { en: 'IG Story / Reels', ja: 'IGストーリー 9:16', ko: 'IG 스토리 / 릴스', zh: 'IG 快拍 / Reels' },
  'TikTok / Rasio Asli': { en: 'TikTok / Native Ratio', ja: 'TikTok / 標準比率', ko: 'TikTok / 원본 비율', zh: 'TikTok / 原始比例' },
  'Cetak 4R / Lab': { en: '4R Lab Print', ja: 'L判 / 4R印刷', ko: '4R 사진 인화', zh: '4R 相片冲印' },
  'Tersalin!': { en: 'Copied!', ja: 'コピー完了!', ko: '복사됨!', zh: '已复制!' },
  'Beralih ke Klasik XP OS': { en: 'Switch to Classic XP OS', ja: 'クラシック XP OS へ切替', ko: '클래식 XP OS로 전환', zh: '切换至经典 XP OS' },
  'Kembali ke Studio': { en: 'Back to Studio', ja: 'スタジオに戻る', ko: '스튜디오로 돌아가기', zh: '返回工作室' }
};

const EXACT_PHRASE_MAP = new Map();
for (const entry of Object.values(I18N_DICTIONARY)) {
  if (entry?.id) EXACT_PHRASE_MAP.set(entry.id, entry);
}
for (const [idText, entry] of Object.entries(SUPPLEMENTARY_PHRASES)) {
  EXACT_PHRASE_MAP.set(idText, { id: idText, ...entry });
}

function applyVars(str, vars = {}) {
  if (!str || typeof str !== 'string') return '';
  return str.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

export function t(lang, key, vars = {}) {
  const safeLang = normalizeLanguage(lang);
  const entry = I18N_DICTIONARY[key];
  if (!entry) return applyVars(key, vars);
  const text = entry[safeLang] || entry.id || key;
  return applyVars(text, vars);
}

const DYNAMIC_RULES = [
  {
    re: /^Galeri \((\d+)\)$/,
    map: { en: 'Gallery ($1)', ja: 'ギャラリー ($1)', ko: '갤러리 ($1)', zh: '相册 ($1)' }
  },
  {
    re: /^Bingkai \((\d+)\)$/,
    map: { en: 'Frames ($1)', ja: 'フレーム ($1)', ko: '프레임 ($1)', zh: '相框 ($1)' }
  },
  {
    re: /^Bingkai:\s*(.+)$/,
    map: { en: 'Frame: $1', ja: 'フレーム: $1', ko: '프레임: $1', zh: '相框: $1' }
  },
  {
    re: /^Filter Awal:\s*(.+)$/,
    map: { en: 'Base Filter: $1', ja: '基本フィルター: $1', ko: '기본 필터: $1', zh: '基础滤镜: $1' }
  },
  {
    re: /^Filter ◇:\s*(.+)$/,
    map: { en: 'Frame Filter ◇: $1', ja: '枠フィルター ◇: $1', ko: '프레임 필터 ◇: $1', zh: '框内滤镜 ◇: $1' }
  },
  {
    re: /^\[Terkunci\]\s*(.+)$/,
    map: { en: '[Locked] $1', ja: '[固定中] $1', ko: '[잠김] $1', zh: '[已锁定] $1' }
  },
  {
    re: /^Upload Foto #(\d+)$/,
    map: { en: 'Upload Photo #$1', ja: '写真 #$1 を追加', ko: '사진 #$1 업로드', zh: '上传照片 #$1' }
  },
  {
    re: /^Foto Ulang #(\d+)$/,
    map: { en: 'Retake #$1', ja: '撮り直し #$1', ko: '재촬영 #$1', zh: '重拍 #$1' }
  },
  {
    re: /^Foto #(\d+)$/,
    map: { en: 'Photo #$1', ja: '写真 #$1', ko: '사진 #$1', zh: '拍照 #$1' }
  },
  {
    re: /^✓ Foto #(\d+)$/,
    map: { en: '✓ Photo #$1', ja: '✓ 写真 #$1', ko: '✓ 사진 #$1', zh: '✓ 照片 #$1' }
  },
  {
    re: /^✓ Selesai \((\d+)\/(\d+)\)$/,
    map: { en: '✓ Finish ($1/$2)', ja: '✓ 完了 ($1/$2)', ko: '✓ 완료 ($1/$2)', zh: '✓ 完成 ($1/$2)' }
  },
  {
    re: /^Ekspor (\d+) Video Carousel \(Gratis\)$/,
    map: {
      en: 'Export $1 Carousel Videos (Free)',
      ja: 'カルーセル動画 $1 本を書き出す (無料)',
      ko: '캐러셀 영상 $1개 내보내기 (무료)',
      zh: '导出 $1 个轮播视频 (免费)'
    }
  },
  {
    re: /^(\d+) Video Carousel Selesai Diekspor - Kandra Reels$/,
    map: {
      en: '$1 Carousel Videos Exported - Kandra Reels',
      ja: 'カルーセル動画 $1 本の書き出し完了 - Kandra Reels',
      ko: '캐러셀 영상 $1개 내보내기 완료 - Kandra Reels',
      zh: '已导出 $1 个轮播视频 - Kandra Reels'
    }
  },
  {
    re: /^Unduh Semua \((\d+) Video Terpisah\)$/,
    map: {
      en: 'Download All ($1 Separate Videos)',
      ja: 'すべて保存 ($1本の個別動画)',
      ko: '전체 다운로드 (영상 $1개)',
      zh: '全部下载 ($1 个独立视频)'
    }
  },
  {
    re: /^(\d+) media ditambahkan ke proyek\.$/,
    map: {
      en: '$1 media added to project.',
      ja: 'プロジェクトに $1 件のメディアを追加しました。',
      ko: '$1개의 미디어가 프로젝트에 추가되었습니다.',
      zh: '已将 $1 个媒体添加到项目中。'
    }
  },
  {
    re: /^Mode: Slide #(\d+)$/,
    map: { en: 'Mode: Slide #$1', ja: '表示: スライド #$1', ko: '모드: 슬라이드 #$1', zh: '模式：第 $1 页' }
  },
  {
    re: /^Mode: Simulasi Geser$/,
    map: { en: 'Mode: Swipe Preview', ja: '表示: スワイプ比較', ko: '모드: 스와이프 미리보기', zh: '模式：滑动对比预览' }
  },
  {
    re: /^Durasi per Video \(Maks (\d+) detik\)$/,
    map: {
      en: 'Duration per Video (Max $1s)',
      ja: '1本あたりの長さ (最大 $1秒)',
      ko: '영상당 길이 (최대 $1초)',
      zh: '单条视频时长 (最长 $1 秒)'
    }
  },
  {
    re: /^Durasi per Foto \(Total ([0-9.]+)s \/ Maks (\d+)s\)$/,
    map: {
      en: 'Duration per Photo (Total $1s / Max $2s)',
      ja: '1枚あたりの時間 (合計 $1秒 / 最大 $2秒)',
      ko: '사진당 시간 (총 $1초 / 최대 $2초)',
      zh: '每张照片时长 (总计 $1秒 / 最长 $2秒)'
    }
  },
  {
    re: /^1 Video Reel Gabungan \(Maks (\d+) detik\)$/,
    map: {
      en: '1 Combined Reel Video (Max $1s)',
      ja: '1本のまとめ動画 (最大 $1秒)',
      ko: '1개의 통합 릴스 영상 (최대 $1초)',
      zh: '1 个合集短视频 (最长 $1 秒)'
    }
  },
  {
    re: /^1\. Foto Proyek \((\d+)\/(\d+)\)$/,
    map: {
      en: '1. Project Media ($1/$2)',
      ja: '1. プロジェクト素材 ($1/$2)',
      ko: '1. 프로젝트 미디어 ($1/$2)',
      zh: '1. 项目媒体 ($1/$2)'
    }
  },
  {
    re: /^(\d+) FOTO$/,
    map: { en: '$1 PHOTOS', ja: '$1枚用', ko: '$1컷', zh: '$1 张照片' }
  },
  {
    re: /^SEMUA (\d+) BINGKAI GRATIS!$/,
    map: {
      en: 'ALL $1 FRAMES FREE!',
      ja: '全$1種フレーム無料！',
      ko: '전체 $1종 프레임 무료!',
      zh: '全部 $1 款相框免费！'
    }
  },
  {
    re: /^SEMUA (\d+) GRATIS$/,
    map: { en: 'ALL $1 FREE', ja: '全$1種無料', ko: '전체 $1종 무료', zh: '全部 $1 款免费' }
  },
  {
    re: /^Tema tampilan aktif:\s*(.+)\.$/,
    map: {
      en: 'Active website theme: $1.',
      ja: '適用中のテーマ: $1',
      ko: '적용된 테마: $1.',
      zh: '当前主题外观：$1。'
    }
  },
  {
    re: /^Bahasa tampilan:\s*(.+)\.$/,
    map: {
      en: 'Website language set to $1.',
      ja: '表示言語を「$1」に変更しました。',
      ko: '웹사이트 언어가 $1(으)로 변경되었습니다.',
      zh: '网站语言已切换为 $1。'
    }
  },
  {
    re: /^Pakai Tema & Bingkai (.+)$/,
    map: {
      en: 'Apply $1 Theme & Frame',
      ja: '$1 のテーマと枠を使う',
      ko: '$1 테마 및 프레임 적용',
      zh: '使用 $1 主题与相框'
    }
  },
  {
    re: /^Aktifkan Tema & Bingkai$/,
    map: {
      en: 'Activate Theme & Frame',
      ja: 'テーマ＆枠を有効化',
      ko: '테마 & 프레임 활성화',
      zh: '启用主题与相框'
    }
  },
  {
    re: /^Seret sudut 1-4 pada Foto #(\d+) untuk atur bentuk bebas$/,
    map: {
      en: 'Drag corners 1-4 on Photo #$1 to fit custom perspective',
      ja: '写真 #$1 の角 1〜4 をドラッグして形を自由に調整',
      ko: '사진 #$1의 모서리 1~4를 드래그해 모양을 자유롭게 맞추세요',
      zh: '拖动照片 #$1 的四角 1-4 自由调整透视形状'
    }
  },
  {
    re: /^Fokus FOTO #(\d+)\/(\d+) • Bentuk wajik ◇ \/ seret di slot buat bingkai udara, atau \[Space\] \/ 🖐️ langsung foto!$/,
    map: {
      en: 'Focus PHOTO #$1/$2 • Make diamond ◇ / drag slot to place air frame, or press [Space] / 🖐️ to snap!',
      ja: '選択中 PHOTO #$1/$2 • ◇サインまたはドラッグで枠作成、[Space] / 🖐️ で撮影！',
      ko: '초점 PHOTO #$1/$2 • ◇ 손모양 또는 드래그로 프레임 생성, [Space] / 🖐️ 로 촬영!',
      zh: '当前 PHOTO #$1/$2 • 比出 ◇ 或拖拽放置画框，按 [Space] / 🖐️ 直接拍照！'
    }
  },
  {
    re: /^Semua fitur & (\d+) bingkai gratis! Buat frame wajah kotak dengan tanganmu \(◇\), klik di slot bingkai, atau jepret dengan telapak tangan terbuka \(🖐️\)\.$/,
    map: {
      en: 'All features & $1 frames are free! Make a ◇ hand box, click a frame slot, or hold an open palm 🖐️ to shoot.',
      ja: '全機能と$1種のフレームが無料！◇の手サイン・枠タップ・パー🖐️で撮影できます。',
      ko: '모든 기능과 $1종 프레임 무료! ◇ 손모양, 슬롯 클릭, 🖐️ 손바닥으로 촬영하세요.',
      zh: '全部功能与 $1 款相框免费！比出 ◇ 手势、点击槽位或张开手掌 🖐️ 即可拍照。'
    }
  }
];

export function tr(lang, text, vars = {}) {
  const raw = text == null ? '' : String(text);
  const safeLang = normalizeLanguage(lang);
  if (safeLang === 'id') return applyVars(raw, vars);

  const direct = EXACT_PHRASE_MAP.get(raw.trim());
  if (direct && direct[safeLang]) {
    return applyVars(direct[safeLang], vars);
  }

  for (const rule of DYNAMIC_RULES) {
    if (rule.re.test(raw.trim())) {
      const tpl = rule.map[safeLang] || rule.map.en;
      if (tpl) {
        const replaced = raw.trim().replace(rule.re, tpl);
        return applyVars(replaced, vars);
      }
    }
  }

  return applyVars(raw, vars);
}

const WEEKDAY_MAP = {
  id: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ja: ['日', '月', '火', '水', '木', '金', '土'],
  ko: ['일', '월', '화', '수', '목', '금', '토'],
  zh: ['日', '一', '二', '三', '四', '五', '六']
};

export function getWeekdayShortNames(lang) {
  return WEEKDAY_MAP[normalizeLanguage(lang)] || WEEKDAY_MAP.id;
}

export function formatCalendarMonthTitle(lang, year, monthIndex) {
  const meta = getLanguageMeta(lang);
  try {
    const dt = new Date(year, monthIndex, 15, 12, 0, 0, 0);
    return new Intl.DateTimeFormat(meta.locale, { month: 'long', year: 'numeric' }).format(dt);
  } catch {
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  }
}

export function formatDateByLocale(lang, date, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!date) return '';
  const meta = getLanguageMeta(lang);
  try {
    return new Intl.DateTimeFormat(meta.locale, options).format(date instanceof Date ? date : new Date(date));
  } catch {
    return String(date);
  }
}

export function formatTimeByLocale(lang, date = new Date()) {
  const meta = getLanguageMeta(lang);
  try {
    return new Intl.DateTimeFormat(meta.locale, { hour: '2-digit', minute: '2-digit' }).format(date);
  } catch {
    return '00:00';
  }
}
