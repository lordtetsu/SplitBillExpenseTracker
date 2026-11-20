import {
  makeLtReceipt,
  mapIntakeError,
} from '../../src/infrastructure/receipt/ltReceipt';
import type { Spec } from '../../src/infrastructure/receipt/specs/NativeLtReceipt';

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
    ]) {
      expect(mapIntakeError({ code })).toEqual({ code });
    }
    expect(mapIntakeError({ code: 'OCR_FAILED' })).toEqual({ code: 'FAILED' });
    expect(mapIntakeError({ code: 'SOMETHING_NEW' })).toEqual({
      code: 'FAILED',
    });
    expect(mapIntakeError(new Error('boom'))).toEqual({ code: 'FAILED' });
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
