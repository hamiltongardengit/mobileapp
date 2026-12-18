import { api } from '../instance';
import { call, callVoid } from '../request';
import { apiRoutes } from '../routes';
import { toAppError } from '../errors';
import { documentDownloadResponseSchema, documentsResponseSchema } from '@/schemas/api';

export interface UploadFilePayload {
  uri: string;
  name: string;
  mimeType: string;
}

export const listMyDocuments = async (signal?: AbortSignal) =>
  (await call(apiRoutes.documents.list, documentsResponseSchema, { signal })).documents;

export const getDocumentDownloadUrl = (documentId: string) =>
  call(apiRoutes.documents.download(documentId), documentDownloadResponseSchema, {
    params: { mode: 'url', disposition: 'inline' },
  });

export const deleteDocument = (documentId: string) => callVoid(apiRoutes.documents.remove(documentId));

export async function uploadKycDocument(input: {
  documentType: string;
  documentNumber: string;
  file: UploadFilePayload;
  message?: string;
}) {
  const form = new FormData();
  form.append('documentType', input.documentType);
  form.append('documentNumber', input.documentNumber);
  if (input.message) form.append('message', input.message);
  form.append('file', { uri: input.file.uri, name: input.file.name, type: input.file.mimeType } as unknown as Blob);

  try {
    const res = await api.post(apiRoutes.documents.uploadKyc.path, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  } catch (e) {
    throw toAppError(e);
  }
}

export async function uploadMemberDocument(input: {
  file: UploadFilePayload;
  category?: string;
  message?: string;
}) {
  const form = new FormData();
  if (input.category) form.append('category', input.category);
  if (input.message) form.append('message', input.message);
  form.append('file', { uri: input.file.uri, name: input.file.name, type: input.file.mimeType } as unknown as Blob);

  try {
    const res = await api.post(apiRoutes.documents.upload.path, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  } catch (e) {
    throw toAppError(e);
  }
}
