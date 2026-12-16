// In-memory database store for NexaStream API
// Lazy-loaded: only initializes on first request, not during build

export interface User { id: string; username: string; email: string; password_hash: string; nst_balance: number; reputation: number; is_creator: number; bio: string; created_at: string; }
export interface Video { id: string; user_id: string; title: string; description: string; category: string; duration: number; is_short: number; video_url: string; thumbnail_url: string; torrent_hash: string; views: number; likes: number; comments_count: number; status: string; created_at: string; creator_name?: string; }
export interface Transaction { id: string; user_id: string; type: string; amount: number; description: string; status: string; created_at: string; }
export interface Wallet { id: number; user_id: string; address: string; chain: string; wallet_type: string; connected_at: string; }
export interface Comment { id: string; video_id: string; user_id: string; text: string; created_at: string; username?: string; }
export interface Like { video_id: string; user_id: string; }
export interface Peer { user_id: string; video_id: string; bytes_uploaded: number; last_seen: string; }
export interface WatchRecord { video_id: string; user_id: string; seconds_watched: number; completed: number; created_at: string; }

class Store {
  users: Map<string, User> = new Map();
  videos: Map<string, Video> = new Map();
  transactions: Map<string, Transaction> = new Map();
  wallets: Map<string, Wallet> = new Map();
  comments: Map<string, Comment> = new Map();
  likes: Map<string, Like> = new Map();
  peers: Map<string, Peer> = new Map();
  watchHistory: WatchRecord[] = [];
  private seeded = false;

  seed() {
    // Intentionally empty: no demo users, videos, balances or transactions.
    // Real data only, created through the API.
    this.seeded = true;
  }
}

declare global { var __ns_store: Store | undefined; }
function getStore(): Store {
  if (!globalThis.__ns_store) globalThis.__ns_store = new Store();
  globalThis.__ns_store.seed();
  return globalThis.__ns_store;
}
export default getStore;
