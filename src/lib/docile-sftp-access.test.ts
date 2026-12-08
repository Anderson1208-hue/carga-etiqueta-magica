import { describe, expect, it } from 'vitest';
import { operatorAccessStatus } from '../../supabase/functions/_shared/approved-operator';

function accessClient(user: boolean, active: boolean) {
  return {
    auth: {
      getUser: async (_token: string) => ({ data: { user: user ? { id: 'operator' } : null }, error: null }),
    },
    from: (_table: string) => ({
      select: (_columns: string) => ({
        eq: (_column: string, _value: string) => ({
          maybeSingle: async () => ({ data: { ativo: active }, error: null }),
        }),
      }),
    }),
  };
}

describe('Docile SFTP requires an authenticated approved operator', () => {
  it('rejects signed-out access with 401', async () => {
    expect(await operatorAccessStatus(null, accessClient(false, false))).toBe(401);
  });

  it('rejects an authenticated but inactive operator with 403', async () => {
    expect(await operatorAccessStatus('Bearer test-token', accessClient(true, false))).toBe(403);
  });

  it('allows an authenticated approved operator', async () => {
    expect(await operatorAccessStatus('Bearer test-token', accessClient(true, true))).toBe(null);
  });
});