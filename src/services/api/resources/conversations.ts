import { call, callVoid } from '../request';
import { apiRoutes } from '../routes';
import {
  conversationDetailResponseSchema,
  conversationsListResponseSchema,
  createConversationResponseSchema,
  sendMessageResponseSchema,
} from '@/schemas/api';

export const listMyConversations = async (signal?: AbortSignal) =>
  (await call(apiRoutes.conversations.list, conversationsListResponseSchema, { signal })).conversations;

export const getConversation = (id: string, signal?: AbortSignal) =>
  call(apiRoutes.conversations.detail(id), conversationDetailResponseSchema, { signal });

export const createConversation = async (input: {
  subject: string;
  category?: string;
  priority?: string;
  initialMessage: string;
  bookingQueryId?: string;
  bookingReference?: string;
}) => (await call(apiRoutes.conversations.create, createConversationResponseSchema, { body: input })).conversation;

export const sendMessage = (id: string, content: string, clientMessageId?: string) =>
  call(apiRoutes.conversations.sendMessage(id), sendMessageResponseSchema, {
    body: { content: content.trim(), ...(clientMessageId ? { clientMessageId } : {}) },
  });

export const requestReopenConversation = (id: string, reason?: string) =>
  callVoid(apiRoutes.conversations.reopen(id), { body: { reason: reason || 'Member requested to reopen conversation' } });
