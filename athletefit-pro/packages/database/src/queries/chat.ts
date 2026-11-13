import type { Database } from '../database.types';
import type { DbClient } from './squad';
import { resolveUserOrganizationId } from './squad';

export interface ChatThreadSummary {
  id: string;
  athleteId: string;
  coachId: string;
  counterpartName: string;
  counterpartRole: string;
  lastMessageAt: string | null;
}

export async function getChatThreadsForUser(
  supabase: DbClient,
  userId: string,
  isCoach: boolean
): Promise<ChatThreadSummary[]> {
  const query = supabase
    .from('chat_threads')
    .select('*')
    .order('last_message_at', { ascending: false });

  const { data: threads } = isCoach
    ? await query.eq('coach_id', userId)
    : await query.eq('athlete_id', userId);

  let resolvedThreads = threads ?? [];

  if (resolvedThreads.length === 0) {
    const orgId = await resolveUserOrganizationId(supabase, userId);
    if (orgId) {
      const { data: orgThreads } = await supabase
        .from('chat_threads')
        .select('*')
        .eq('organization_id', orgId)
        .order('last_message_at', { ascending: false });
      resolvedThreads = (orgThreads ?? []).filter((t) =>
        isCoach ? t.coach_id === userId : t.athlete_id === userId
      );
    }
  }

  const counterpartIds = resolvedThreads.map((t) =>
    isCoach ? t.athlete_id : t.coach_id
  );
  if (counterpartIds.length === 0) return [];

  const { data: profs } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .in('id', counterpartIds);

  const profMap = new Map((profs ?? []).map((p) => [p.id, p]));

  return resolvedThreads.map((t) => {
    const cid = isCoach ? t.athlete_id : t.coach_id;
    const p = profMap.get(cid);
    return {
      id: t.id,
      athleteId: t.athlete_id,
      coachId: t.coach_id,
      counterpartName: p?.full_name ?? 'Squad Member',
      counterpartRole: p?.role ?? 'member',
      lastMessageAt: t.last_message_at,
    };
  });
}

export async function getThreadMessages(supabase: DbClient, threadId: string) {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('thread_id', threadId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function sendThreadMessage(
  supabase: DbClient,
  input: {
    threadId: string;
    senderId: string;
    messageText: string;
    msgType?: Database['public']['Enums']['message_type'];
    relatedExecutionId?: string | null;
  }
) {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      thread_id: input.threadId,
      sender_id: input.senderId,
      message_text: input.messageText,
      msg_type: input.msgType ?? 'text',
      related_execution_id: input.relatedExecutionId ?? null,
    })
    .select('*')
    .single();
  if (error) throw error;

  await supabase
    .from('chat_threads')
    .update({ last_message_at: new Date().toISOString() })
    .eq('id', input.threadId);

  return data;
}
