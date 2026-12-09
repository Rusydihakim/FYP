import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

test('RLS blocks unauthenticated reads on sensitive tables', async (t) => {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    t.skip('Supabase env vars not set');
    return;
  }

  const anon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  });

  const { data: readiness, error: rErr } = await anon
    .from('daily_readiness_logs')
    .select('id');
  if (rErr?.message?.toLowerCase().includes('fetch failed')) {
    t.skip('Supabase host unreachable in current network environment');
    return;
  }
  assert.equal((readiness ?? []).length, 0);

  const { data: injuries } = await anon.from('athlete_injuries').select('id');
  assert.equal((injuries ?? []).length, 0);
});

test('RLS isolates athlete private readiness & injury records across players', async (t) => {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    t.skip('Supabase env vars not set');
    return;
  }

  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  });

  const { data: authData, error: authErr } = await client.auth.signInWithPassword({
    email: 'joe.marler@harlequins.com',
    password: 'DemoPass123!',
  });
  if (authErr?.message?.toLowerCase().includes('fetch failed')) {
    t.skip('Supabase host unreachable in current network environment');
    return;
  }
  assert.ifError(authErr);
  assert.ok(authData.user);

  const { data: rows, error } = await client
    .from('daily_readiness_logs')
    .select('athlete_id');
  assert.ifError(error);
  assert.ok((rows ?? []).length >= 1);
  for (const row of rows ?? []) {
    assert.equal(row.athlete_id, authData.user.id);
  }
});
