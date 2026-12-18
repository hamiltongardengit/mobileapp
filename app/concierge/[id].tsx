import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AppText, Badge, Button, Card, ErrorState, FormError, Loading } from '@/components/ui';
import { useConversationDetail, useSendMessage } from '@/hooks/queries';
import { conversationsApi, AppError } from '@/services/api';
import { qk } from '@/services/api/queryKeys';
import { useTheme, radius, spacing, fonts } from '@/theme';

export default function ConciergeThread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const convId = String(id);
  const c = useTheme();
  const qc = useQueryClient();
  const q = useConversationDetail(convId);
  const sendMsg = useSendMessage(convId);

  const [draft, setDraft] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const reopen = useMutation({
    mutationFn: () => conversationsApi.requestReopenConversation(convId),
    onSuccess: () => void qc.invalidateQueries({ queryKey: qk.conversations.detail(convId) }),
    onError: (e) => setErr(e instanceof AppError ? e.message : 'Could not request reopen.'),
  });

  if (q.isLoading) return <Loading />;
  if (q.isError || !q.data) return <ErrorState message="Could not load this conversation." onRetry={() => void q.refetch()} />;

  const { conversation, messages } = q.data;
  const isClosed = (conversation.status || '').toLowerCase() === 'closed';
  const isPendingApproval = conversation.status === 'pending_approval' || conversation.approvalStatus === 'pending';
  const isLocked = !!conversation.isLocked;
  const readOnly = isClosed || isPendingApproval || isLocked || !!conversation.isClientReadOnly;

  const handleSend = async () => {
    if (!draft.trim() || sendMsg.isPending) return;
    setErr(null);
    const text = draft.trim();
    try {
      await sendMsg.mutateAsync({ content: text, clientMessageId: Crypto.randomUUID() });
      setDraft('');
    } catch (e) {
      setErr(e instanceof AppError ? e.message : 'Could not send message.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: c.border, backgroundColor: c.surface, gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm }}>
            <AppText variant="bodyStrong" color={c.primary} numberOfLines={1} style={{ flex: 1 }}>
              {conversation.subject || 'Concierge Thread'}
            </AppText>
            <Badge
              label={isClosed ? 'Closed' : isLocked ? 'Locked' : isPendingApproval ? 'Pending approval' : 'Active'}
              tone={isClosed ? 'neutral' : isLocked ? 'danger' : isPendingApproval ? 'warning' : 'success'}
            />
          </View>
          {conversation.bookingReference ? <AppText variant="caption" color={c.link}>Booking Ref: {conversation.bookingReference}</AppText> : null}
        </View>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}>
          {messages.length === 0 ? (
            <Card tone="alt"><AppText muted>No messages yet.</AppText></Card>
          ) : (
            messages.map((m) => {
              const isMine = !!m.isClient || m.senderType === 'customer';
              const isSystem = !!m.isSystem || m.senderType === 'system';
              if (isSystem) {
                return (
                  <View key={m._id} style={{ alignSelf: 'center', backgroundColor: c.infoBg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, maxWidth: '92%' }}>
                    <AppText variant="caption" color={c.info} style={{ textAlign: 'center' }}>{m.content}</AppText>
                  </View>
                );
              }
              return (
                <View
                  key={m._id}
                  style={{
                    alignSelf: isMine ? 'flex-end' : 'flex-start',
                    maxWidth: '84%',
                    backgroundColor: isMine ? c.cta : c.surface,
                    borderWidth: isMine ? 0 : 1,
                    borderColor: c.border,
                    borderRadius: radius.lg,
                    padding: spacing.md,
                    gap: 4,
                  }}
                >
                  <AppText variant="eyebrow" color={isMine ? c.onPrimary : c.primary}>
                    {m.senderName || (isMine ? 'You' : 'Concierge Desk')}
                  </AppText>
                  <AppText color={isMine ? c.onPrimary : c.text}>{m.isDeleted ? '(Message removed)' : m.content}</AppText>
                  {m.createdAt ? (
                    <AppText variant="caption" color={isMine ? c.onPrimary : c.textMuted} style={{ fontSize: 11, opacity: isMine ? 0.85 : 1 }}>
                      {new Date(String(m.createdAt)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </AppText>
                  ) : null}
                </View>
              );
            })
          )}
        </ScrollView>

        <View style={{ padding: spacing.md, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.border, gap: spacing.sm }}>
          <FormError message={err} />
          {readOnly ? (
            <View style={{ gap: spacing.sm }}>
              <AppText variant="caption" muted>
                {isPendingApproval
                  ? 'This thread is awaiting MRD approval. You can message once approved.'
                  : isLocked
                    ? 'This conversation is currently locked by staff.'
                    : isClosed
                      ? 'This conversation is closed.'
                      : 'This conversation is currently read-only.'}
              </AppText>
              {isClosed ? (
                <Button title="Request to reopen" variant="secondary" size="md" onPress={() => reopen.mutate()} loading={reopen.isPending} />
              ) : null}
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' }}>
              <TextInput
                placeholder="Write a message..."
                placeholderTextColor={c.textMuted}
                value={draft}
                onChangeText={setDraft}
                multiline
                style={{
                  flex: 1,
                  minHeight: 44,
                  maxHeight: 110,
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
              <Button title="Send" size="md" onPress={handleSend} loading={sendMsg.isPending} disabled={!draft.trim()} />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
