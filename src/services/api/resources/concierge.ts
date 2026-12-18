import { bareClient } from '../instance';
import { call } from '../request';
import { apiRoutes } from '../routes';
import { conciergeResponseSchema } from '@/schemas/api';

export interface ConciergeHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export const askConcierge = (message: string, history: ConciergeHistoryItem[] = []) =>
  call(apiRoutes.concierge.ask, conciergeResponseSchema, {
    client: bareClient,
    body: { message: message.trim(), history: history.slice(-8) },
  });
