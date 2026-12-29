import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import {
  getChatThreadsForUser,
  getThreadMessages,
  sendThreadMessage,
  type ChatThreadSummary,
} from '@athletefit/database';
import { supabase } from '../../lib/supabase';
import { useTheme } from '../../theme/ThemeContext';
import { BadgePill } from '../../components/AppPrimitives';

interface MessagesScreenProps {
  userId: string;
}

interface MessageRow {
  id: string;
  sender_id: string;
  message_text: string;
  created_at: string | null;
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'ST'
  );
}

export function MessagesScreen({ userId }: MessagesScreenProps) {
  const { colors } = useTheme();
  const [threads, setThreads] = useState<ChatThreadSummary[]>([]);
  const [activeThread, setActiveThread] = useState<ChatThreadSummary | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadThreads() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const list = await getChatThreadsForUser(supabase, userId, false);
        if (!active) return;
        setThreads(list);
        const first = list[0] ?? null;
        setActiveThread(first);
        if (first) {
          const msgs = await getThreadMessages(supabase, first.id);
          if (active) setMessages(msgs);
        }
      } catch (err: unknown) {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load messages.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadThreads();
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!activeThread) return;
    const threadId = activeThread.id;
    const channel = supabase
      .channel(`chat-mobile-${threadId}`)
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
  }, [activeThread]);

  const handleSelectThread = async (thread: ChatThreadSummary) => {
    setActiveThread(thread);
    setErrorMsg(null);
    try {
      const msgs = await getThreadMessages(supabase, thread.id);
      setMessages(msgs);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to switch thread.');
    }
  };

  const handleSend = async () => {
    const content = draft.trim();
    if (!content || !activeThread || sending) return;
    setSending(true);
    setErrorMsg(null);
    try {
      const sent = await sendThreadMessage(supabase, {
        threadId: activeThread.id,
        senderId: userId,
        messageText: content,
        msgType: 'text',
      });
      setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
      setDraft('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={colors.accentPrimary} />
        <Text style={[styles.mutedText, { color: colors.textMuted }]}>
          Loading staff conversations...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.coachBar,
          { backgroundColor: colors.bgSurface, borderBottomColor: colors.borderSubtle },
        ]}
      >
        <View style={[styles.coachAvatar, { backgroundColor: colors.accentTertiary }]}>
          <Text style={styles.coachInitials}>
            {activeThread ? getInitials(activeThread.counterpartName) : 'AF'}
          </Text>
        </View>
        <View style={styles.coachMeta}>
          <Text style={[styles.coachName, { color: colors.textPrimary }]}>
            {activeThread ? activeThread.counterpartName : 'No Active Coach Thread'}
          </Text>
          <Text style={[styles.coachSub, { color: colors.statusConnected }]}>
            {activeThread
              ? `${activeThread.counterpartRole.replace('_', ' ').toUpperCase()} • Direct Thread`
              : 'Link a club code to start messaging staff'}
          </Text>
        </View>
        <BadgePill
          label={activeThread ? 'Live' : 'Offline'}
          tone={activeThread ? 'connected' : 'neutral'}
          dot={Boolean(activeThread)}
        />
      </View>

      {threads.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.threadSwitchBar, { borderBottomColor: colors.borderSubtle }]}
          contentContainerStyle={styles.threadSwitchContent}
        >
          {threads.map((t) => {
            const selected = activeThread?.id === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={() => handleSelectThread(t)}
                style={[
                  styles.threadChip,
                  {
                    backgroundColor: selected
                      ? colors.accentPrimary
                      : colors.bgSurface,
                    borderColor: selected
                      ? colors.accentPrimary
                      : colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.threadChipText,
                    { color: selected ? colors.textOnAccent : colors.textPrimary },
                  ]}
                >
                  {t.counterpartName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : null}

      <ScrollView
        style={styles.chatArea}
        contentContainerStyle={styles.chatScroll}
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? (
          <View
            style={[
              styles.errorBanner,
              { backgroundColor: colors.dangerBg, borderColor: colors.statusDanger },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.statusDanger }]}>
              {errorMsg}
            </Text>
          </View>
        ) : null}

        {!activeThread ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.mutedText, { color: colors.textMuted }]}>
              No chat threads have been started for your account yet.
            </Text>
          </View>
        ) : messages.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.mutedText, { color: colors.textMuted }]}>
              No messages in this thread yet. Send a message below.
            </Text>
          </View>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_id === userId;
            return (
              <View
                key={msg.id}
                style={[
                  styles.bubbleWrap,
                  isMine ? styles.alignRight : styles.alignLeft,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    {
                      backgroundColor: isMine
                        ? colors.bgSurface
                        : colors.coachBubbleBg,
                      borderColor: isMine
                        ? colors.accentPrimary
                        : colors.accentSecondary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.bubbleText,
                      { color: isMine ? colors.textPrimary : colors.coachBubbleText },
                    ]}
                  >
                    {msg.message_text}
                  </Text>
                </View>
                <Text style={[styles.timeText, { color: colors.textMuted }]}>
                  {msg.created_at
                    ? new Date(msg.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : ''}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>

      <View
        style={[
          styles.composerArea,
          { backgroundColor: colors.bgSurface, borderTopColor: colors.borderSubtle },
        ]}
      >
        <View style={styles.inputRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            editable={Boolean(activeThread)}
            placeholder={
              activeThread
                ? `Message ${activeThread.counterpartName}...`
                : 'No active thread available'
            }
            placeholderTextColor={colors.textMuted}
            style={[
              styles.composerInput,
              {
                backgroundColor: colors.bgInner,
                borderColor: colors.borderSubtle,
                color: colors.textPrimary,
              },
            ]}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!activeThread || sending || !draft.trim()}
            style={[
              styles.sendBtn,
              {
                backgroundColor: colors.accentPrimary,
                opacity: !activeThread || sending || !draft.trim() ? 0.5 : 1,
              },
            ]}
          >
            <Text style={[styles.sendBtnText, { color: colors.textOnAccent }]}>
              {sending ? '...' : 'Send'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  mutedText: {
    ...typography.captionLabel,
    textAlign: 'center',
  },
  coachBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    gap: spacing.md,
  },
  coachAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachInitials: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  coachMeta: {
    flex: 1,
    gap: 2,
  },
  coachName: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  coachSub: {
    ...typography.micro,
  },
  threadSwitchBar: {
    maxHeight: 52,
    borderBottomWidth: 1,
  },
  threadSwitchContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    gap: 8,
  },
  threadChip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  threadChipText: {
    ...typography.captionBold,
    fontSize: 12,
  },
  chatArea: { flex: 1 },
  chatScroll: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  errorBanner: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  errorText: {
    ...typography.captionBold,
  },
  emptyBox: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  bubbleWrap: {
    gap: 4,
    maxWidth: '86%',
  },
  alignLeft: { alignSelf: 'flex-start' },
  alignRight: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubble: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  bubbleText: {
    ...typography.bodyMedium,
    lineHeight: 20,
  },
  timeText: {
    ...typography.micro,
  },
  composerArea: {
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  composerInput: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  sendBtnText: {
    ...typography.captionBold,
  },
});
