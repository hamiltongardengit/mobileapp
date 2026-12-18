import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppText, Badge, Button, Card, FormError } from '@/components/ui';
import { conciergeApi, ConciergeHistoryItem, AppError } from '@/services/api';
import { useAuth } from '@/stores/authStore';
import { paths } from '@/navigation/paths';
import { useTheme, radius, spacing, fonts } from '@/theme';

const STARTERS = [
  'What membership tiers do you offer?',
  'Which destinations are available?',
  'How do stay requests work?',
  'How do I upload KYC documents?',
];

export default function AiConcierge() {
  const c = useTheme();
  const router = useRouter();
  const signedIn = useAuth((s) => s.status === 'signedIn');

  const [messages, setMessages] = useState<(ConciergeHistoryItem & { followUps?: string[] })[]>([
    {
      role: 'assistant',
      content: 'Welcome to Hamilton Garden Concierge. Ask me about memberships, destinations, booking requests, or KYC & billing.',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const send = async (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q || busy) return;
    setErr(null);
    const history: ConciergeHistoryItem[] = messages.map(({ role, content }) => ({ role, content }));
    setMessages((prev) => [...prev, { role: 'user', content: q }]);
    if (!textToSend) setInput('');
    setBusy(true);
    try {
      const res = await conciergeApi.askConcierge(q, history);
      setMessages((prev) => [...prev, { role: 'assistant', content: res.answer, followUps: res.suggestedFollowUps }]);
    } catch (e) {
      setErr(e instanceof AppError ? e.message : 'AI concierge is currently unavailable.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}>
          <Card tone="info" style={{ gap: 4 }}>
            <Badge label="Hamilton Garden AI" tone="info" />
            <AppText variant="caption" muted>Instant answers from verified membership & destination policies.</AppText>
          </Card>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
            {STARTERS.map((s) => (
              <Pressable
                key={s}
                onPress={() => void send(s)}
                style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border }}
              >
                <AppText variant="caption" color={c.link}>{s}</AppText>
              </Pressable>
            ))}
          </View>

          {messages.map((m, idx) => {
            const mine = m.role === 'user';
            return (
              <View key={idx} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '88%', gap: spacing.xs }}>
                <View
                  style={{
                    backgroundColor: mine ? c.cta : c.surface,
                    borderWidth: mine ? 0 : 1,
                    borderColor: c.border,
                    borderRadius: radius.lg,
                    padding: spacing.md,
                    gap: 4,
                  }}
                >
                  <AppText variant="eyebrow" color={mine ? c.onPrimary : c.primary}>{mine ? 'You' : 'AI Concierge'}</AppText>
                  <AppText color={mine ? c.onPrimary : c.text}>{m.content}</AppText>
                </View>
                {m.followUps?.length ? (
                  <Button
                    title={signedIn ? 'Open MRD Concierge Desk' : 'Contact Support'}
                    variant="secondary"
                    size="md"
                    onPress={() => router.push(signedIn ? paths.tabs.alerts : paths.enquiry)}
                  />
                ) : null}
              </View>
            );
          })}
        </ScrollView>

        <View style={{ padding: spacing.md, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.border, gap: spacing.sm }}>
          <FormError message={err} />
          <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' }}>
            <TextInput
              placeholder="Ask a question..."
              placeholderTextColor={c.textMuted}
              value={input}
              onChangeText={setInput}
              multiline
              style={{
                flex: 1,
                minHeight: 44,
                maxHeight: 100,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: c.border,
                backgroundColor: c.bg,
                paddingHorizontal: spacing.md,
                paddingVertical: 10,
                color: c.text,
                fontFamily: fonts.regular,
                fontSize: 15,
              }}
            />
            <Button title="Ask" size="md" onPress={() => void send()} loading={busy} disabled={!input.trim()} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
