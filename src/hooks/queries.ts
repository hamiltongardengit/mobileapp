import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  authApi,
  bookingsApi,
  conversationsApi,
  destinationsApi,
  documentsApi,
  memberApi,
} from '@/services/api';
import { qk } from '@/services/api/queryKeys';
import { useAuth } from '@/stores/authStore';

const useSignedIn = () => useAuth((s) => s.status === 'signedIn');

export const useMe = () =>
  useQuery({ queryKey: qk.me(), queryFn: ({ signal }) => authApi.getMe(signal), enabled: useSignedIn() });

export const useProfile = () =>
  useQuery({ queryKey: qk.profile(), queryFn: ({ signal }) => memberApi.getProfile(signal), enabled: useSignedIn() });

export const usePolicy = () =>
  useQuery({ queryKey: qk.policy(), queryFn: ({ signal }) => memberApi.getPolicy(signal), enabled: useSignedIn() });

export const useUsageHistory = () =>
  useQuery({ queryKey: qk.usage(), queryFn: ({ signal }) => memberApi.getUsageHistory(undefined, signal), enabled: useSignedIn() });

export const useMyInvoices = () =>
  useQuery({ queryKey: qk.invoices(), queryFn: ({ signal }) => memberApi.getMyInvoices(signal), enabled: useSignedIn() });

export const useMyPayments = () =>
  useQuery({ queryKey: qk.payments(), queryFn: ({ signal }) => memberApi.getMyPayments(signal), enabled: useSignedIn() });

export const useMyDocuments = () =>
  useQuery({ queryKey: qk.documents(), queryFn: ({ signal }) => documentsApi.listMyDocuments(signal), enabled: useSignedIn() });

export const useMyBookings = () =>
  useQuery({ queryKey: qk.bookings.list(), queryFn: ({ signal }) => bookingsApi.getMyBookings(signal), enabled: useSignedIn() });

export const useDestinations = (filters: { keyword: string; category: string; location?: string }) =>
  useInfiniteQuery({
    queryKey: qk.destinations.list(filters),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => destinationsApi.listDestinations({ page: pageParam, ...filters }, signal),
    getNextPageParam: (last) => (last.pagination.current_page < last.pagination.total_pages ? last.pagination.current_page + 1 : undefined),
  });

export const useDestination = (id: string) =>
  useQuery({ queryKey: qk.destinations.detail(id), queryFn: ({ signal }) => destinationsApi.getDestination(id, signal), enabled: !!id });

export const useDestinationReviews = (id: string) => {
  const signedIn = useSignedIn();
  return useQuery({
    queryKey: qk.destinations.reviews(id),
    queryFn: ({ signal }) => destinationsApi.getDestinationReviews(id, signal),
    enabled: !!id && signedIn,
  });
};

export const useConversations = () =>
  useQuery({
    queryKey: qk.conversations.list(),
    queryFn: ({ signal }) => conversationsApi.listMyConversations(signal),
    enabled: useSignedIn(),
    refetchInterval: 30_000,
  });

export const useConversationDetail = (id: string) => {
  const signedIn = useSignedIn();
  return useQuery({
    queryKey: qk.conversations.detail(id),
    queryFn: ({ signal }) => conversationsApi.getConversation(id, signal),
    enabled: !!id && signedIn,
    refetchInterval: 15_000,
  });
};

export const useSendMessage = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ content, clientMessageId }: { content: string; clientMessageId?: string }) =>
      conversationsApi.sendMessage(id, content, clientMessageId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.conversations.detail(id) });
      void qc.invalidateQueries({ queryKey: qk.conversations.list() });
    },
  });
};
