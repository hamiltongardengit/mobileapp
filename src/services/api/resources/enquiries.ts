import { bareClient } from '../instance';
import { callVoid } from '../request';
import { apiRoutes } from '../routes';

export const submitEnquiry = (b: { name: string; email: string; mobile: string; currentCity: string; age: number; message?: string }) =>
  callVoid(apiRoutes.enquiries.submit, { client: bareClient, body: b });

export const submitContactMessage = (b: { name: string; email: string; subject: string; message: string }) =>
  callVoid(apiRoutes.enquiries.contact, { client: bareClient, body: b });
