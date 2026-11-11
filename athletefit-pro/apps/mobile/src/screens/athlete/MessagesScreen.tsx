import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../../theme/ThemeContext';
import { BadgePill, GradientCard } from '../../components/AppPrimitives';

interface ChatMessage {
  id: string;
  sender: 'athlete' | 'coach';
  text: string;
  time: string;
  telemetryCard?: {
    title: string;
    stats: string;
  };
  cueSaved?: boolean;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'athlete',
    time: '09:42 AM',
    text: 'Finished the MD-3 Power & Sprint Intervals block. Top speed felt sharp on repeat #4.',
    telemetryCard: {
      title: 'MD-3 High-Velocity Power',
      stats: '48:12 • 158 avg bpm • 680m High-Speed',
    },
  },
  {
    id: 'm2',
    sender: 'coach',
    time: '09:46 AM',
    text: 'Brilliant velocity exposure, Eliya! Keep MD-2 strictly sub-max tomorrow—focus on hip mobility and neck armor before Saturday vs. Harlequins.',
    cueSaved: false,
  },
];

const QUICK_CHIPS = [
  'Share Latest Workout',
  'Send Tackle Form Video',
  'Log Joint / Head Discomfort',
];

export function MessagesScreen() {
  const { colors } = useTheme();
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');

  const handleSend = (overrideText?: string) => {
    const content = (overrideText ?? draft).trim();
    if (!content) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: 'athlete',
        text: content,
        time: 'Just now',
      },
    ]);
    if (!overrideText) setDraft('');
  };

  const toggleSaveCue = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, cueSaved: !m.cueSaved } : m))
    );
  };

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.coachBar,
          { backgroundColor: colors.bgSurface, borderBottomColor: colors.borderSubtle },
        ]}
      >
        <View style={[styles.coachAvatar, { backgroundColor: colors.accentTertiary }]}>
          <Text style={styles.coachInitials}>ZG</Text>
        </View>
        <View style={styles.coachMeta}>
          <Text style={[styles.coachName, { color: colors.textPrimary }]}>
            Coach Zarif Ghazzi ✓
          </Text>
          <Text style={[styles.coachSub, { color: colors.statusConnected }]}>
            ● Active Now • Harlequins RFC
          </Text>
        </View>
        <BadgePill label="Pitch Audio" tone="violet" />
      </View>

      <ScrollView
        contentContainerStyle={styles.chatScroll}
        showsVerticalScrollIndicator={false}
      >
        <GradientCard highlightBorder style={styles.pinnedCard}>
          <BadgePill label="PINNED TELEMETRY VERIFICATION" tone="connected" dot />
          <Text style={[styles.pinnedText, { color: colors.textPrimary }]}>
            Coach verified your MD-3 Power Session • 1h ago
          </Text>
          <Text style={[styles.pinnedMeta, { color: colors.textMuted }]}>
            7,420 kg Total Tonnage • 4.82 s Repeat Sprint Avg
          </Text>
        </GradientCard>

        {messages.map((msg) => {
          const isCoach = msg.sender === 'coach';
          return (
            <View
              key={msg.id}
              style={[
                styles.bubbleWrap,
                isCoach ? styles.alignLeft : styles.alignRight,
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  {
                    backgroundColor: isCoach
                      ? colors.coachBubbleBg
                      : colors.bgSurface,
                    borderColor: isCoach
                      ? colors.accentSecondary
                      : colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.bubbleText,
                    { color: isCoach ? colors.coachBubbleText : colors.textPrimary },
                  ]}
                >
                  {msg.text}
                </Text>

                {msg.telemetryCard ? (
                  <View
                    style={[
                      styles.telemetryAttach,
                      { backgroundColor: colors.bgInner, borderColor: colors.accentPrimary },
                    ]}
                  >
                    <Text style={[styles.attachTitle, { color: colors.accentPrimary }]}>
                      ⚡ {msg.telemetryCard.title}
                    </Text>
                    <Text style={[styles.attachStats, { color: colors.textPrimary }]}>
                      {msg.telemetryCard.stats}
                    </Text>
                  </View>
                ) : null}

                {isCoach ? (
                  <TouchableOpacity
                    onPress={() => toggleSaveCue(msg.id)}
                    style={[
                      styles.saveCueBtn,
                      {
                        backgroundColor: msg.cueSaved
                          ? colors.accentPrimary
                          : colors.bgApp,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.saveCueText,
                        {
                          color: msg.cueSaved
                            ? colors.textOnAccent
                            : colors.accentPrimary,
                        },
                      ]}
                    >
                      {msg.cueSaved ? '✓ Cue Saved to Plan' : '+ Save Cue'}
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>
                {msg.time}
              </Text>
            </View>
          );
        })}

        <View
          style={[
            styles.typingRow,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <View style={[styles.typingDot, { backgroundColor: colors.accentPrimary }]} />
          <Text style={[styles.typingText, { color: colors.textMuted }]}>
            Zarif is reviewing GPS load...
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.composerArea,
          { backgroundColor: colors.bgSurface, borderTopColor: colors.borderSubtle },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickRow}
        >
          {QUICK_CHIPS.map((chip) => (
            <TouchableOpacity
              key={chip}
              onPress={() => handleSend(chip)}
              style={[
                styles.quickChip,
                { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.quickChipText, { color: colors.accentPrimary }]}>
                {chip}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Message Coach Zarif or attach telemetry..."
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
            onPress={() => handleSend()}
            style={[styles.sendBtn, { backgroundColor: colors.accentPrimary }]}
          >
            <Text style={[styles.sendBtnText, { color: colors.textOnAccent }]}>
              Send
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  coachBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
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
    ...typography.captionLabel,
    fontSize: 11,
  },
  chatScroll: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  pinnedCard: {
    gap: 6,
  },
  pinnedText: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  pinnedMeta: {
    ...typography.captionLabel,
  },
  bubbleWrap: {
    maxWidth: '86%',
    gap: 4,
  },
  alignLeft: {
    alignSelf: 'flex-start',
  },
  alignRight: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  bubble: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  bubbleText: {
    ...typography.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
  },
  telemetryAttach: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.sm,
    gap: 3,
  },
  attachTitle: {
    ...typography.captionBold,
  },
  attachStats: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  saveCueBtn: {
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  saveCueText: {
    ...typography.micro,
  },
  timeText: {
    ...typography.micro,
    fontSize: 10,
  },
  typingRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  typingText: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  composerArea: {
    borderTopWidth: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  quickRow: {
    gap: 8,
  },
  quickChip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  quickChipText: {
    ...typography.micro,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  composerInput: {
    flex: 1,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  sendBtn: {
    height: 44,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: {
    ...typography.captionBold,
  },
});
