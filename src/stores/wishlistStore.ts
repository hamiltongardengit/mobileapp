import { create } from 'zustand';
import { platformStorage } from '@/services/storage/platformStorage';
import type { Destination } from '@/schemas/api';

const WISHLIST_KEY = 'hg.wishlist.v1';
const RECENT_KEY = 'hg.recent.destinations.v1';

/**
 * Local device-only wishlist and recently viewed store.
 * Note: HamiltonServer-v2 does not yet expose a /wishlist endpoint, so saved items
 * are persisted per-device without claiming cross-device sync.
 */
interface DiscoveryState {
  loaded: boolean;
  wishlist: Destination[];
  recentlyViewed: Destination[];
  loadDiscovery: () => Promise<void>;
  toggleWishlist: (destination: Destination) => Promise<void>;
  isWishlisted: (id: string) => boolean;
  recordViewed: (destination: Destination) => Promise<void>;
}

export const useDiscovery = create<DiscoveryState>((set, get) => ({
  loaded: false,
  wishlist: [],
  recentlyViewed: [],

  async loadDiscovery() {
    try {
      const [rawW, rawR] = await Promise.all([
        platformStorage.getItem(WISHLIST_KEY),
        platformStorage.getItem(RECENT_KEY),
      ]);
      const wishlist = rawW ? (JSON.parse(rawW) as Destination[]) : [];
      const recentlyViewed = rawR ? (JSON.parse(rawR) as Destination[]) : [];
      set({
        loaded: true,
        wishlist: Array.isArray(wishlist) ? wishlist : [],
        recentlyViewed: Array.isArray(recentlyViewed) ? recentlyViewed : [],
      });
    } catch {
      set({ loaded: true });
    }
  },

  async toggleWishlist(destination) {
    const current = get().wishlist;
    const exists = current.some((d) => d._id === destination._id);
    const next = exists
      ? current.filter((d) => d._id !== destination._id)
      : [destination, ...current].slice(0, 30);
    set({ wishlist: next });
    await platformStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  },

  isWishlisted(id) {
    return get().wishlist.some((d) => d._id === id);
  },

  async recordViewed(destination) {
    const current = get().recentlyViewed.filter((d) => d._id !== destination._id);
    const next = [destination, ...current].slice(0, 12);
    set({ recentlyViewed: next });
    await platformStorage.setItem(RECENT_KEY, JSON.stringify(next));
  },
}));
