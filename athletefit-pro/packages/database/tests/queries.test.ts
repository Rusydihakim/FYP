import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyClubInviteCode } from '../src/queries/readiness';
import type { DbClient } from '../src/queries/squad';

function createMockSupabase(tables: Record<string, unknown>) {
  const filters: Record<string, unknown> = {};
  let currentTable = '';

  const chain: Record<string, unknown> = {
    from(table: string) {
      currentTable = table;
      for (const key of Object.keys(filters)) delete filters[key];
      return chain;
    },
    select() {
      return chain;
    },
    eq(col: string, val: unknown) {
      filters[col] = val;
      return chain;
    },
    in() {
      return chain;
    },
    limit() {
      return chain;
    },
    async maybeSingle() {
      const handler = tables[currentTable];
      if (typeof handler === 'function') {
        return { data: handler(filters), error: null };
      }
      return { data: handler ?? null, error: null };
    },
  };

  return chain as unknown as DbClient;
}

test('verifyClubInviteCode returns null for blank or whitespace codes', async () => {
  const client = createMockSupabase({});
  assert.equal(await verifyClubInviteCode(client, ''), null);
  assert.equal(await verifyClubInviteCode(client, '   '), null);
});

test('verifyClubInviteCode returns null when organization is not found', async () => {
  const client = createMockSupabase({
    organizations: null,
  });
  assert.equal(await verifyClubInviteCode(client, 'UNKNOWN'), null);
});

test('verifyClubInviteCode uppercases invite code and resolves coach name', async () => {
  const client = createMockSupabase({
    organizations: (filters: Record<string, unknown>) =>
      filters.invite_code === 'HARLEQUINS-2026'
        ? { id: 'org-1', name: 'Harlequins RFC', invite_code: 'HARLEQUINS-2026' }
        : null,
    organization_members: { user_id: 'coach-1', role: 'head_coach' },
    profiles: { full_name: 'Tabai Matson' },
  });

  const result = await verifyClubInviteCode(client, '  harlequins-2026  ');
  assert.deepEqual(result, {
    organizationId: 'org-1',
    organizationName: 'Harlequins RFC',
    inviteCode: 'HARLEQUINS-2026',
    coachName: 'Tabai Matson',
  });
});

test('verifyClubInviteCode falls back to default coach label when no coach member exists', async () => {
  const client = createMockSupabase({
    organizations: { id: 'org-2', name: 'Academy Club', invite_code: 'ACADEMY' },
    organization_members: null,
  });

  const result = await verifyClubInviteCode(client, 'academy');
  assert.equal(result?.coachName, 'Club Coaching Staff');
});
