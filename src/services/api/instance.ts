import axios from 'axios';
import { env } from '@/config/env';
import { createApiClient } from './client';
import { SessionManager } from '@/services/auth/sessionManager';
import { secureSessionStorage } from '@/services/storage/secureSessionStorage';

const config = env();

/** Interceptor-free client for auth endpoints. */
const bare = axios.create({ baseURL: config.apiUrl, timeout: 20000, headers: { Accept: 'application/json' } });

export const session = new SessionManager(secureSessionStorage);

export const bareClient = bare;
export const api = createApiClient(config.apiUrl, session);
