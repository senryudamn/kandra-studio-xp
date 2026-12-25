import test from 'node:test';
import assert from 'node:assert/strict';
import { FILTERS } from '../src/modules/filters.js';
import { PRINT_TEMPLATES, STRIP_TEMPLATES } from '../src/modules/renderer.js';
import {
  CURRENT_RELEASE,
  RELEASE_STORAGE_KEY,
  getSeenReleaseVersion,
  hasUnseenRelease,
  isNewReleaseItem,
  markReleaseSeen
} from '../src/modules/whatsNew.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v));
    }
  };
}

test('catalog includes all 31 filters and 45 print/strip templates all marked free', () => {
  assert.equal(FILTERS.length, 31);
  assert.equal(PRINT_TEMPLATES.length, 45);
  assert.equal(STRIP_TEMPLATES.length, 45);

  assert.equal(new Set(FILTERS.map((f) => f.id)).size, 31);
  assert.equal(new Set(PRINT_TEMPLATES.map((t) => t.id)).size, 45);
  assert.equal(new Set(STRIP_TEMPLATES.map((t) => t.id)).size, 45);

  assert.ok(FILTERS.every((f) => f.isPro === false));
  assert.ok(PRINT_TEMPLATES.every((t) => t.isPro === false));
  assert.ok(STRIP_TEMPLATES.every((t) => t.isPro === false));
});

test('CURRENT_RELEASE references valid new frame, strip, filter IDs, and feature highlights', () => {
  assert.equal(CURRENT_RELEASE.version, '2.8.0');
  assert.equal(CURRENT_RELEASE.frames.length, 7);
  assert.equal(CURRENT_RELEASE.filters.length, 6);
  assert.ok(Array.isArray(CURRENT_RELEASE.features) && CURRENT_RELEASE.features.length >= 3);

  const printIds = new Set(PRINT_TEMPLATES.map((t) => t.id));
  const stripIds = new Set(STRIP_TEMPLATES.map((t) => t.id));
  const filterIds = new Set(FILTERS.map((f) => f.id));

  for (const frame of CURRENT_RELEASE.frames) {
    assert.ok(printIds.has(frame.id), `Missing print template: ${frame.id}`);
    assert.ok(stripIds.has(frame.stripId), `Missing strip template: ${frame.stripId}`);
    assert.equal(isNewReleaseItem('frame', frame.id), true);
    assert.equal(isNewReleaseItem('frame', frame.stripId), true);
  }

  for (const filter of CURRENT_RELEASE.filters) {
    assert.ok(filterIds.has(filter.id), `Missing filter: ${filter.id}`);
    assert.equal(isNewReleaseItem('filter', filter.id), true);
  }
});

test('release notification state shows automatically on unseen version and persists after dismissal', () => {
  const mem = createMemoryStorage();
  assert.equal(getSeenReleaseVersion(mem), '');
  assert.equal(hasUnseenRelease(CURRENT_RELEASE, mem), true);

  markReleaseSeen(CURRENT_RELEASE.version, mem);
  assert.equal(getSeenReleaseVersion(mem), CURRENT_RELEASE.version);
  assert.equal(hasUnseenRelease(CURRENT_RELEASE, mem), false);

  const olderStorage = createMemoryStorage({ [RELEASE_STORAGE_KEY]: '2.6.0' });
  assert.equal(hasUnseenRelease(CURRENT_RELEASE, olderStorage), true);

  const futureRelease = { ...CURRENT_RELEASE, version: '2.9.0' };
  assert.equal(hasUnseenRelease(futureRelease, mem), true);
});
