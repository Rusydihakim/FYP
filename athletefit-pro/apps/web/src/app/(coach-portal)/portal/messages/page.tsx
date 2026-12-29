'use client';

import React, { useEffect, useState } from 'react';
import '../../../../styles/coach-portal/messages.css';
import { createClient } from '../../../../lib/supabase/client';
import {
  getAthleteFullDetail,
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

export default function CoachMessagesPage() {
  const [userId, setUserId] = useState<string>('');
  const [threads, setThreads] = useState<ChatThreadSummary[]>([]);
  const [selectedThread, setSelectedThread] = useState<ChatThreadSummary | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [playerContext, setPlayerContext] = useState<{
    readiness: number | null;
    contactCleared: boolean;
    microcycle: string;
  }>({ readiness: null, contactCleared: true, microcycle: '—' });
  const [inputText, setInputText] = useState('');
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
        const list = await getChatThreadsForUser(supabase, user.id, true);
        if (!active) return;
        setThreads(list);
        if (list.length > 0) {
          setSelectedThread(list[0]);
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
    if (!selectedThread) return;
    let active = true;
    async function loadThread() {
      const supabase = createClient();
      const [msgs, detail] = await Promise.all([
        getThreadMessages(supabase, selectedThread!.id),
        getAthleteFullDetail(supabase, selectedThread!.athleteId),
      ]);
      if (!active) return;
      setMessages(msgs);
      const latestLog = detail.readinessLogs[0];
      const openHold = detail.injuries.some(
        (inj) => inj.cleared_at === null && inj.contact_cleared === false
      );
      setPlayerContext({
        readiness: latestLog?.recovery_score ?? null,
        contactCleared: !openHold,
        microcycle: detail.scheduledWorkouts[0]?.microcycle_day ?? 'Unscheduled',
      });
    }
    loadThread();
    return () => {
      active = false;
    };
  }, [selectedThread]);

  useEffect(() => {
    if (!selectedThread) return;
    const supabase = createClient();
    const threadId = selectedThread.id;
    const channel = supabase
      .channel(`chat-coach-${threadId}`)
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
  }, [selectedThread]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedThread || !userId) return;
    const supabase = createClient();
    const sent = await sendThreadMessage(supabase, {
      threadId: selectedThread.id,
      senderId: userId,
      messageText: inputText.trim(),
      msgType: 'coach_macro',
    });
    setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
    setInputText('');
  };

  return (
    <div className="messages-container">
      <div className="messages-header">
        <h1 className="messages-title">Squad Video &amp; Feedback Desk</h1>
      </div>

      <div className="messages-grid">
        <section className="messages-card">
          <h2 className="messages-card-title">Squad Threads ({threads.length})</h2>
          <div className="messages-threads-list">
            {loading ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                Loading threads...
              </p>
            ) : threads.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                No athlete threads in database.
              </p>
            ) : (
              threads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setSelectedThread(thread)}
                  className={`messages-player-btn ${selectedThread?.id === thread.id ? 'messages-player-btn--active' : ''}`}
                >
                  {thread.counterpartName}
                </button>
              ))
            )}
          </div>
        </section>

        <section className="messages-card messages-chat-card">
          <div>
            <div className="messages-chat-header">
              <h2 className="messages-chat-title">
                Thread: {selectedThread?.counterpartName ?? 'Select Player'}
              </h2>
              <span className="messages-chat-status">● Supabase Live</span>
            </div>

            <div className="messages-history">
              {messages.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                  No messages in this thread yet.
                </p>
              ) : (
                messages.map((m) => {
                  const isCoach = m.sender_id === userId;
                  return (
                    <div
                      key={m.id}
                      className={`messages-bubble ${isCoach ? 'messages-bubble--coach' : 'messages-bubble--athlete'}`}
                    >
                      <p>{m.message_text}</p>
                      <span className="messages-time">
                        {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <form onSubmit={handleSend} className="messages-form">
            <input
              type="text"
              placeholder={
                selectedThread
                  ? `Send instructions to ${selectedThread.counterpartName}...`
                  : 'Select an athlete thread...'
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={!selectedThread}
              className="messages-input"
            />
            <button type="submit" disabled={!selectedThread} className="messages-send-btn">
              Send
            </button>
          </form>
        </section>

        <section className="messages-card">
          <h2 className="messages-card-title">Player Context</h2>
          <div className="messages-context-list">
            <div className="messages-context-item">
              <span className="messages-context-label">Readiness Score: </span>
              <strong>
                {playerContext.readiness !== null ? `${playerContext.readiness}%` : 'No log'}
              </strong>
            </div>
            <div className="messages-context-item">
              <span className="messages-context-label">Contact Status: </span>
              <strong>
                {playerContext.contactCleared ? 'Full Clearance' : 'Non-Contact Hold'}
              </strong>
            </div>
            <div className="messages-context-item">
              <span className="messages-context-label">Target Microcycle: </span>
              <strong>{playerContext.microcycle}</strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
