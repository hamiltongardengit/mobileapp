/** Query-key factory: one place defines cache identity, so invalidation can never drift from fetching. */
export const qk = {
  me: () => ['me'] as const,
  profile: () => ['profile'] as const,
  policy: () => ['policy'] as const,
  usage: () => ['usage'] as const,
  invoices: () => ['invoices'] as const,
  payments: () => ['payments'] as const,
  documents: () => ['documents'] as const,
  bookings: { all: () => ['bookings'] as const, list: () => ['bookings', 'list'] as const },
  destinations: {
    all: () => ['destinations'] as const,
    list: (f: { keyword: string; category: string; location?: string }) => ['destinations', 'list', f] as const,
    detail: (id: string) => ['destinations', 'detail', id] as const,
    reviews: (id: string) => ['destinations', 'reviews', id] as const,
  },
  conversations: {
    all: () => ['conversations'] as const,
    list: () => ['conversations', 'list'] as const,
    detail: (id: string) => ['conversations', 'detail', id] as const,
  },
};
