import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import {
  Screen,
  AppText,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  FormError,
  PrimaryButton,
  SecondaryButton,
  SettingsRow,
  SkeletonLoader,
  TextField,
} from '@/components/ui';
import { useConversations } from '@/hooks/queries';
import { conversationsApi, AppError } from '@/services/api';
import { qk } from '@/services/api/queryKeys';
import { paths } from '@/navigation/paths';
import { useTheme, spacing } from '@/theme';

function convBadge(status?: string, approval?: string): { label: string; tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral' } {
  const s = (status || '').toLowerCase();
  if (s === 'pending_approval' || approval === 'pending') return { label: 'Pending MRD approval', tone: 'warning' };
  if (s === 'closed') return { label: 'Closed', tone: 'neutral' };
  if (s === 'rejected') return { label: 'Declined', tone: 'danger' };
  if (s === 'pending_member') return { label: 'Awaiting your reply', tone: 'info' };
  if (s === 'open' || s === 'pending_staff') return { label: 'Active', tone: 'success' };
  return { label: status || 'Open', tone: 'info' };
}

export default function ConciergeHub() {
  const router = useRouter();
  const c = useTheme();
  const qc = useQueryClient();
  const q = useConversations();

  const [composing, setComposing] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const createConv = useMutation({
    mutationFn: () =>
      conversationsApi.createConversation({
        subject: subject.trim(),
        category: 'general',
        initialMessage: message.trim(),
      }),
    onSuccess: (conv) => {
      setComposing(false);
      setSubject('');
      setMessage('');
      setErr(null);
      void qc.invalidateQueries({ queryKey: qk.conversations.all() });
      router.push(paths.conciergeThread(conv._id));
    },
    onError: (e) => setErr(e instanceof AppError ? e.message : 'Could not start conversation.'),
  });

  const items = q.data ?? [];

  return (
    <Screen onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <View style={{ gap: 2 }}>
        <AppText variant="eyebrow">Member Assistance</AppText>
        <AppText variant="title" accessibilityRole="header">Concierge</AppText>
      </View>

      <Card tone="soft" style={{ paddingVertical: spacing.xs }}>
        <SettingsRow
          icon="sparkles-outline"
          title="Ask AI Concierge"
          subtitle="Instant answers on membership tiers, stays & policies"
          onPress={() => router.push(paths.conciergeAi)}
        />
      </Card>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <PrimaryButton
          title={composing ? 'Cancel' : 'New MRD Conversation'}
          icon={composing ? 'close-outline' : 'add-circle-outline'}
          style={{ flex: 1 }}
          onPress={() => { setComposing((v) => !v); setErr(null); }}
        />
        <SecondaryButton
          title="Contact Form"
          icon="mail-outline"
          size="lg"
          onPress={() => router.push(paths.enquiry)}
        />
      </View>

      {composing ? (
        <Card style={{ gap: spacing.md }}>
          <AppText variant="heading">Message our Member Relations Desk</AppText>
          <TextField label="Subject" placeholder="e.g. Membership renewal or stay question" value={subject} onChangeText={setSubject} />
          <TextField
            label="Message"
            placeholder="How can our MRD team assist you?"
            multiline
            style={{ minHeight: 90, textAlignVertical: 'top', paddingTop: 12 }}
            value={message}
            onChangeText={setMessage}
          />
          <FormError message={err} />
          <PrimaryButton
            title="Start Conversation"
            icon="send-outline"
            onPress={() => createConv.mutate()}
            loading={createConv.isPending}
            disabled={!subject.trim() || !message.trim()}
          />
        </Card>
      ) : null}

      <AppText variant="eyebrow" muted>Human Support Threads</AppText>

      {q.isLoading ? (
        <><SkeletonLoader height={96} /><SkeletonLoader height={96} /></>
      ) : q.isError ? (
        <ErrorState message="Could not load your concierge conversations." onRetry={() => void q.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon="chatbubbles-outline"
          title="No conversations yet"
          body="Stay requests open an MRD thread automatically, or you can start one above."
        />
      ) : (
        items.map((conv) => {
          const unread = conv.unreadCountCustomer ?? 0;
          const badge = convBadge(conv.status, conv.approvalStatus);
          return (
            <Pressable
              key={conv._id}
              accessibilityRole="button"
              onPress={() => router.push(paths.conciergeThread(conv._id))}
            >
              <Card style={[{ gap: spacing.xs }, unread > 0 ? { borderColor: c.primary, borderWidth: 1.5 } : undefined]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="bodyStrong">{conv.subject || 'Concierge Thread'}</AppText>
                    {conv.bookingReference ? <AppText variant="caption" color={c.primary}>Ref: {conv.bookingReference}</AppText> : null}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                    {unread > 0 ? (
                      <View style={{ minWidth: 22, height: 22, borderRadius: 11, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
                        <AppText variant="caption" color="#FFFFFF" style={{ fontSize: 11 }}>{unread}</AppText>
                      </View>
                    ) : null}
                    <Badge label={badge.label} tone={badge.tone} />
                  </View>
                </View>

                {conv.lastMessageText ? (
                  <AppText variant="caption" muted numberOfLines={2}>{conv.lastMessageText}</AppText>
                ) : null}

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                  <AppText variant="caption" muted>
                    {conv.lastMessageAt ? new Date(String(conv.lastMessageAt)).toLocaleString() : ''}
                  </AppText>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <AppText variant="caption" color={c.primary}>Open chat</AppText>
                    <Ionicons name="chevron-forward" size={14} color={c.primary} />
                  </View>
                </View>
              </Card>
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}
