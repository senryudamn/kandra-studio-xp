import test from 'node:test';
import assert from 'node:assert/strict';
import { uploadPhotoToCloudinary, extractCloudShareUrl } from '../src/modules/cloud.js';

test('uploadPhotoToCloudinary returns structured error when credentials are missing', async () => {
  const res = await uploadPhotoToCloudinary('data:image/png;base64,AAA', {
    cloudName: '',
    uploadPreset: ''
  });
  assert.equal(res.ok, false);
  assert.match(res.reason, /Cloudinary belum diatur/i);
  assert.equal(extractCloudShareUrl(res), '');
});

test('uploadPhotoToCloudinary returns { ok: true, url } on Cloudinary JSON success', async () => {
  let calledUrl = '';
  const fakeFetch = async (url, opts) => {
    calledUrl = url;
    assert.equal(opts.method, 'POST');
    assert.ok(opts.body instanceof FormData);
    assert.equal(opts.body.get('upload_preset'), 'kandra_unsigned');
    return {
      ok: true,
      status: 200,
      async json() {
        return { secure_url: 'https://res.cloudinary.com/aj1qdylv/image/upload/v1/demo.png' };
      }
    };
  };

  const res = await uploadPhotoToCloudinary('data:image/png;base64,AAA', {
    cloudName: 'aj1qdylv',
    uploadPreset: 'kandra_unsigned',
    fetchImpl: fakeFetch
  });

  assert.equal(calledUrl, 'https://api.cloudinary.com/v1_1/aj1qdylv/image/upload');
  assert.deepEqual(res, {
    ok: true,
    url: 'https://res.cloudinary.com/aj1qdylv/image/upload/v1/demo.png'
  });
  assert.equal(
    extractCloudShareUrl(res),
    'https://res.cloudinary.com/aj1qdylv/image/upload/v1/demo.png'
  );
});

test('extractCloudShareUrl accepts both structured result objects and raw URL strings', () => {
  assert.equal(
    extractCloudShareUrl('https://res.cloudinary.com/demo/image/upload/v1/a.png'),
    'https://res.cloudinary.com/demo/image/upload/v1/a.png'
  );
  assert.equal(
    extractCloudShareUrl({ ok: true, url: 'https://res.cloudinary.com/demo/b.png' }),
    'https://res.cloudinary.com/demo/b.png'
  );
  assert.equal(extractCloudShareUrl({ ok: false, reason: 'missing' }), '');
  assert.equal(extractCloudShareUrl(null), '');
});
