import { call, callVoid } from '../request';
import { apiRoutes } from '../routes';
import { destinationsResponse, destinationResponse, reviewsResponseSchema } from '@/schemas/api';

export const listDestinations = (p: { page: number; keyword?: string; category?: string; location?: string }, signal?: AbortSignal) =>
  call(apiRoutes.destinations.list, destinationsResponse, {
    signal,
    body: {
      pagesize: 10,
      current_page: p.page,
      keyword: p.keyword || '',
      category: p.category || '',
      location: p.location || '',
    },
  });

export const getDestination = async (id: string, signal?: AbortSignal) =>
  (await call(apiRoutes.destinations.detail(id), destinationResponse, { signal })).destination;

export const getDestinationReviews = async (id: string, signal?: AbortSignal) =>
  (await call(apiRoutes.destinations.reviews(id), reviewsResponseSchema, { signal })).reviews;

export const submitDestinationReview = (id: string, input: { rating: number; comment: string }) =>
  callVoid(apiRoutes.destinations.submitReview(id), { body: input });
