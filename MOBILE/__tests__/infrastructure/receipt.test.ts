import {
  makeLtReceipt,
  mapIntakeError,
} from '../../src/infrastructure/receipt/ltReceipt';
import type { Spec } from '../../src/infrastructure/receipt/specs/NativeLtReceipt';
import { intakeMessage } from '../../src/presentation/format/intakeError';

const reject = (code: string) => () =>
  Promise.reject(
    Object.assign(new Error(`/sdcard/secret.jpg ${code}`), { code }),
  );

describe('LtReceipt adapter (ADR-MO-005)', () => {
  test('maps every AC5 rejection code; unknown codes become FAILED, never success', () => {
    for (const code of [
      'UNSUPPORTED',
      'CORRUPT',
      'ENCRYPTED',
      'TOO_LARGE',
      'TOO_MANY_PAGES',
      'TIMEOUT',
      'CANCELLED',
      'NO_CAMERA_APP',
      'UNSUPPORTED_HEIC_OS',
      'UNSUPPORTED_AVIF',
      'TOO_LARGE_SIDE',
      'TOO_MANY_PIXELS',
      'TOO_MANY_PIXELS_PNG_WEBP',
    ]) {
      expect(mapIntakeError({ code })).toEqual({ code });
    }
    expect(mapIntakeError({ code: 'OCR_FAILED' })).toEqual({ code: 'FAILED' });
    expect(mapIntakeError({ code: 'SOMETHING_NEW' })).toEqual({
      code: 'FAILED',
    });
    expect(mapIntakeError(new Error('boom'))).toEqual({ code: 'FAILED' });
    expect(mapIntakeError({ code: 'NO_ACTIVITY' })).toEqual({ code: 'FAILED' });
    expect(mapIntakeError({ code: 'NOT_FOUND', userInfo: { limit: 3 } })).toEqual({ code: 'FAILED' });
    expect(mapIntakeError(undefined)).toEqual({ code: 'FAILED' });
  });

  test('passes through only a whole positive limit from userInfo (HO-0158)', () => {
    expect(mapIntakeError({ code: 'TOO_LARGE', userInfo: { limit: 64 } })).toEqual({ code: 'TOO_LARGE', limit: 64 });
    expect(mapIntakeError({ code: 'TOO_MANY_PIXELS', userInfo: { limit: 256 } })).toEqual({
      code: 'TOO_MANY_PIXELS',
      limit: 256,
    });
    for (const limit of [0, -1, 2.5, '64', null]) {
      expect(mapIntakeError({ code: 'TOO_LARGE', userInfo: { limit } })).toEqual({ code: 'TOO_LARGE' });
    }
  });

  test('RCP §1.1: one code → one key, kebab reason testID, limit as placeholder', () => {
    expect(intakeMessage({ code: 'CANCELLED' })).toEqual({ kind: 'none' });
    expect(intakeMessage({ code: 'NO_CAMERA_APP' })).toEqual({ kind: 'banner', key: 'receipt.camera.unavailable' });
    expect(intakeMessage({ code: 'UNSUPPORTED_HEIC_OS' })).toEqual({
      kind: 'dialog',
      key: 'receipt.error.heicUnsupported',
      reason: 'heic-unsupported',
    });
    expect(intakeMessage({ code: 'TOO_MANY_PIXELS_PNG_WEBP', limit: 50 })).toEqual({
      kind: 'dialog',
      key: 'receipt.error.tooManyPixelsPngWebp',
      reason: 'too-many-pixels-png-webp',
      params: { maxMp: 50 },
    });
    expect(intakeMessage({ code: 'TOO_LARGE', limit: 64 })).toMatchObject({ params: { maxMb: 64 } });
    expect(intakeMessage({ code: 'TOO_LARGE_SIDE' })).toMatchObject({ reason: 'side-too-long' });
    expect(intakeMessage({ code: 'FAILED' })).toMatchObject({ key: 'receipt.error.failed', reason: 'failed' });
    const keys = new Set(
      (['UNSUPPORTED', 'UNSUPPORTED_HEIC_OS', 'UNSUPPORTED_AVIF', 'CORRUPT', 'ENCRYPTED', 'TOO_LARGE', 'TOO_LARGE_SIDE',
        'TOO_MANY_PIXELS', 'TOO_MANY_PIXELS_PNG_WEBP', 'TOO_MANY_PAGES', 'NO_SPACE', 'TIMEOUT', 'BUSY', 'FAILED'] as const)
        .map(code => (intakeMessage({ code }) as { key: string }).key),
    );
    expect(keys.size).toBe(14);
  });

  test('errors carry the code only, never the native message (I10)', async () => {
    const native = { pickImage: reject('TOO_LARGE') } as unknown as Spec;
    const r = await makeLtReceipt(native).pickImage();
    expect(r).toEqual({ ok: false, error: { code: 'TOO_LARGE' } });
    expect(JSON.stringify(r)).not.toContain('sdcard');
  });

  test('share-in: nothing shared is ok(null); first-only flag passes through', async () => {
    const none = { takeSharedFile: async () => null } as unknown as Spec;
    expect(await makeLtReceipt(none).takeSharedFile()).toEqual({
      ok: true,
      value: null,
    });
    const one = {
      takeSharedFile: async () => ({
        firstOnly: true,
        image: { id: 'a', width: 4096, height: 3072, bytes: 10, decodeMs: 5 },
      }),
    } as unknown as Spec;
    expect(await makeLtReceipt(one).takeSharedFile()).toEqual({
      ok: true,
      value: {
        firstOnly: true,
        image: { id: 'a', width: 4096, height: 3072, bytes: 10, decodeMs: 5 },
        pdf: undefined,
      },
    });
  });
});
