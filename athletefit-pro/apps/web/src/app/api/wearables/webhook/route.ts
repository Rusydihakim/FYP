import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@athletefit/database';

const ALLOWED_PROVIDERS = new Set([
  'mi_health',
  'garmin',
  'apple_health',
  'fitbit',
] as const);

type AllowedProvider = 'mi_health' | 'garmin' | 'apple_health' | 'fitbit';

interface WearableWebhookPayload {
  provider: string;
  event_type: string;
  idempotency_key: string;
  user_id?: string | null;
  telemetry?: {
    recorded_at?: string;
    heart_rate?: number | null;
    hr_zone?: number | null;
    speed_mps?: number | null;
    distance_meters?: number | null;
    calories_burned?: number | null;
  };
  data?: Record<string, unknown>;
}

function getServiceOrAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('Supabase environment variables are not configured.');
  }

  return createSupabaseClient<Database>(url, key, {
    auth: { persistSession: false },
  });
}

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    supported_providers: ['mi_health', 'garmin', 'apple_health', 'fitbit'],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<WearableWebhookPayload>;

    if (!body.provider || !ALLOWED_PROVIDERS.has(body.provider as AllowedProvider)) {
      return NextResponse.json(
        {
          error:
            'Unsupported wearable provider. Allowed providers: mi_health, garmin, apple_health, fitbit.',
        },
        { status: 400 }
      );
    }

    if (!body.event_type || !body.idempotency_key) {
      return NextResponse.json(
        { error: 'Missing required fields: event_type and idempotency_key.' },
        { status: 400 }
      );
    }

    const provider = body.provider as AllowedProvider;
    const supabase = getServiceOrAnonClient();

    // Check idempotency to avoid duplicate webhook ingestion
    const { data: existing } = await supabase
      .from('webhook_event_logs')
      .select('id, status')
      .eq('idempotency_key', body.idempotency_key)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({
        status: 'duplicate_ignored',
        webhook_event_id: existing.id,
        provider,
      });
    }

    const { data: loggedEvent, error: logError } = await supabase
      .from('webhook_event_logs')
      .insert({
        provider,
        event_type: body.event_type,
        idempotency_key: body.idempotency_key,
        user_id: body.user_id ?? null,
        payload: (body.data ?? body) as Database['public']['Tables']['webhook_event_logs']['Insert']['payload'],
        status: 'processed',
        processed_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (logError) {
      return NextResponse.json({ error: logError.message }, { status: 500 });
    }

    if (body.user_id && body.telemetry) {
      await supabase.from('athlete_telemetry_samples').insert({
        athlete_id: body.user_id,
        provider,
        recorded_at: body.telemetry.recorded_at ?? new Date().toISOString(),
        heart_rate: body.telemetry.heart_rate ?? null,
        hr_zone: body.telemetry.hr_zone ?? null,
        speed_mps: body.telemetry.speed_mps ?? null,
        distance_meters: body.telemetry.distance_meters ?? null,
        calories_burned: body.telemetry.calories_burned ?? null,
      });
    }

    return NextResponse.json(
      {
        status: 'processed',
        webhook_event_id: loggedEvent.id,
        provider,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid webhook payload.' },
      { status: 400 }
    );
  }
}
