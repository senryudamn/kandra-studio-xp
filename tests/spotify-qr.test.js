import test from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import { DEFAULT_CONFIG } from '../src/modules/config.js';
import { fetchSpotifyTrackMeta, parseSpotifyUrl } from '../src/modules/spotifyQr.js';

test('parseSpotifyUrl allows empty optional input and normalizes Spotify track/URI links', () => {
  assert.deepEqual(parseSpotifyUrl(''), {
    valid: true,
    normalizedUrl: '',
    kind: '',
    id: '',
    error: ''
  });

  const track = parseSpotifyUrl('https://open.spotify.com/intl-id/track/4cOdK2wGLETKBW3PvgPWqT?si=abc123');
  assert.equal(track.valid, true);
  assert.equal(track.normalizedUrl, 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT');
  assert.equal(track.kind, 'track');

  const uri = parseSpotifyUrl('spotify:track:4cOdK2wGLETKBW3PvgPWqT');
  assert.equal(uri.valid, true);
  assert.equal(uri.normalizedUrl, 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT');

  const shortLink = parseSpotifyUrl('https://spotify.link/demoTrack12');
  assert.equal(shortLink.valid, true);
  assert.equal(shortLink.normalizedUrl, 'https://spotify.link/demoTrack12');
});

test('parseSpotifyUrl rejects invalid non-Spotify domains gracefully', () => {
  const youtube = parseSpotifyUrl('https://youtube.com/watch?v=12345');
  assert.equal(youtube.valid, false);
  assert.match(youtube.error, /Spotify/i);

  const junk = parseSpotifyUrl('bukan url');
  assert.equal(junk.valid, false);
});

test('fetchSpotifyTrackMeta extracts track title from Spotify oEmbed and QRCode builds valid matrix', async () => {
  const fakeFetch = async (url) => {
    assert.match(url, /https:\/\/open\.spotify\.com\/oembed\?url=/);
    return {
      ok: true,
      async json() {
        return { title: 'Foto Kita Blur', provider_name: 'Spotify' };
      }
    };
  };

  const res = await fetchSpotifyTrackMeta(
    'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT?si=123',
    fakeFetch
  );
  assert.deepEqual(res, {
    ok: true,
    title: 'Foto Kita Blur',
    normalizedUrl: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT'
  });

  const qr = QRCode.create(res.normalizedUrl, { errorCorrectionLevel: 'M' });
  assert.ok(qr.modules.size >= 21);
  assert.deepEqual(DEFAULT_CONFIG.spotifySong, { url: '', title: '' });
});
