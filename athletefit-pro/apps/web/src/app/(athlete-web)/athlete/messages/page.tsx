'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '../../../../lib/supabase/client';
import {
  getChatThreadsForUser,
  getThreadMessages,
  sendThreadMessage,
  type ChatThreadSummary,
} from '@athletefit/database';

interface MessageRow {
  id: string;
  sender_id: string;
  message_text: string;
  created_at: string | null;
}

export default function AthleteMessagesPage() {
  const [userId, setUserId] = useState<string>('');
  const [thread, setThread] = useState<ChatThreadSummary | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || !active) return;
        setUserId(user.id);
        const list = await getChatThreadsForUser(supabase, user.id, false);
        if (!active) return;
        const first = list[0] ?? null;
        setThread(first);
        if (first) {
          const msgs = await getThreadMessages(supabase, first.id);
          if (active) setMessages(msgs);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!thread) return;
    const supabase = createClient();
    const threadId = thread.id;
    const channel = supabase
      .channel(`chat-athlete-web-${threadId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `thread_id=eq.${threadId}`,
        },
        (payload) => {
          const incoming = payload.new as MessageRow;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .subscribe();

    const poll = setInterval(async () => {
      try {
        const latest = await getThreadMessages(supabase, threadId);
        setMessages((prev) => (latest.length !== prev.length ? latest : prev));
      } catch {
        // ignore transient poll errors
      }
    }, 3000);

    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [thread]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !thread || !userId) return;
    const supabase = createClient();
    const sent = await sendThreadMessage(supabase, {
      threadId: thread.id,
      senderId: userId,
      messageText: inputMessage.trim(),
      msgType: 'text',
    });
    setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
    setInputMessage('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Coach Direct Communication</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(360px, 2fr) minmax(260px, 1fr)', gap: 'var(--space-md)', minHeight: '500px' }}>
        <section style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ borderBottom: '1px solid var(--border-divider)', paddingBottom: '0.5rem', marginBottom: 'var(--space-md)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700 }}>
                {thread ? `${thread.counterpartName} (${thread.counterpartRole})` : 'Coach Thread'}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--status-cleared)' }}>
                ● Supabase Connected
              </span>
            </div>

            {loading ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                Loading conversation...
              </p>
            ) : messages.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                No messages in this thread yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {messages.map((m) => {
                  const isMine = m.sender_id === userId;
                  return (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: isMine ? 'flex-end' : 'flex-start',
                        maxWidth: '80%',
                        padding: '0.625rem 0.875rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: isMine ? 'var(--accent-primary)' : 'var(--bg-app)',
                        color: isMine ? 'var(--color-midnight-indigo)' : 'var(--text-primary)',
                        fontSize: '0.8125rem',
                      }}
                    >
                      <p>{m.message_text}</p>
                      <span style={{ fontSize: '0.625rem', opacity: 0.8, display: 'block', marginTop: '0.25rem' }}>
                        {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', gap: 'var(--space-xs)', marginTop: 'var(--space-md)' }}>
            <input
              type="text"
              placeholder={thread ? `Message ${thread.counterpartName}...` : 'No thread assigned'}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={!thread}
              style={{
                flex: 1,
                padding: '0.625rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-divider)',
                backgroundColor: 'var(--bg-app)',
                color: 'var(--text-primary)',
                fontSize: '0.8125rem',
              }}
            />
            <button
              type="submit"
              disabled={!thread}
              style={{
                paddingBlock: '0.625rem',
                paddingInline: '1rem',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--color-midnight-indigo)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              Send
            </button>
          </form>
        </section>

        <section style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-md)' }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>Video Submission</h2>
          <div
            style={{
              padding: '1.5rem',
              backgroundColor: 'var(--bg-app)',
              border: '2px dashed var(--border-divider)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span style={{ fontSize: '1.75rem' }}>📹</span>
            <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Drop training form video here</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>MP4, MOV up to 250MB</div>
          </div>
        </section>
      </div>
    </div>
  );
}
