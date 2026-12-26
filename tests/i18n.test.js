import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from '../src/modules/config.js';
import {
  DEFAULT_LANGUAGE,
  I18N_DICTIONARY,
  SUPPORTED_LANGUAGES,
  formatCalendarMonthTitle,
  getLanguageMeta,
  getWeekdayShortNames,
  normalizeLanguage,
  t,
  tr
} from '../src/modules/i18n.js';

test('config defaults to Indonesian language (id) and supports all 5 requested languages', () => {
  assert.equal(DEFAULT_LANGUAGE, 'id');
  assert.equal(DEFAULT_CONFIG.language, 'id');
  assert.deepEqual(
    SUPPORTED_LANGUAGES.map((l) => l.id),
    ['id', 'en', 'ja', 'ko', 'zh']
  );

  assert.equal(getLanguageMeta('ja').nativeName, '日本語');
  assert.equal(getLanguageMeta('ko').nativeName, '한국어');
  assert.equal(getLanguageMeta('zh').nativeName, '中文');
  assert.equal(getLanguageMeta('en').nativeName, 'English');
  assert.equal(normalizeLanguage('en-US'), 'en');
  assert.equal(normalizeLanguage('ja-JP'), 'ja');
  assert.equal(normalizeLanguage('unknown-xx'), 'id');
});

test('every dictionary key defines complete non-empty translations across all 5 languages', () => {
  const keys = Object.keys(I18N_DICTIONARY);
  assert.ok(keys.length >= 90, `Expected comprehensive dictionary keys, got ${keys.length}`);

  for (const key of keys) {
    const entry = I18N_DICTIONARY[key];
    for (const lang of ['id', 'en', 'ja', 'ko', 'zh']) {
      assert.equal(
        typeof entry?.[lang],
        'string',
        `Missing ${lang} translation for key "${key}"`
      );
      assert.ok(
        entry[lang].trim().length > 0,
        `Empty ${lang} translation for key "${key}"`
      );
    }
  }
});

test('t and tr translate exact UI strings, templates, and dynamic patterns across ID/EN/JA/KO/ZH', () => {
  assert.equal(t('en', 'nav.reels'), 'Reels');
  assert.equal(t('ja', 'common.close'), '閉じる');
  assert.equal(t('ko', 'common.close'), '닫기');
  assert.equal(t('zh', 'common.close'), '关闭');

  // Dynamic phrase patterns
  assert.equal(tr('en', 'Galeri (4)'), 'Gallery (4)');
  assert.equal(tr('ja', 'Galeri (4)'), 'ギャラリー (4)');
  assert.equal(tr('ko', 'Bingkai (45)'), '프레임 (45)');
  assert.equal(tr('zh', 'Bingkai (45)'), '相框 (45)');

  assert.equal(tr('en', 'Ekspor 3 Video Carousel (Gratis)'), 'Export 3 Carousel Videos (Free)');
  assert.equal(tr('ja', '6 media ditambahkan ke proyek.'), 'プロジェクトに 6 件のメディアを追加しました。');
  assert.equal(tr('en', 'Putar Preview'), 'Play Preview');
  assert.equal(tr('ko', 'Putar Preview'), '미리보기 재생');

  // Indonesian passthrough stays intact
  assert.equal(tr('id', 'Putar Preview'), 'Putar Preview');

  // Calendar weekday headers
  assert.equal(getWeekdayShortNames('en')[0], 'Sun');
  assert.equal(getWeekdayShortNames('ja')[0], '日');
  assert.equal(getWeekdayShortNames('ko')[0], '일');
  assert.equal(getWeekdayShortNames('zh')[0], '日');
  assert.ok(formatCalendarMonthTitle('ja', 2026, 11).includes('2026'));
});
