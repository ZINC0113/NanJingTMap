import { create } from 'zustand';
import type { Attraction, Restaurant, Route, Street, MapView, Bookmark, UserProfile } from '@/types';

export interface LotteryItem { type: string; id: number; name: string; lng: number; lat: number; }
export interface LotteryOrigin { lng: number; lat: number; name: string; }

interface AppState {
  // 数据
  attractions: Attraction[];
  restaurants: Restaurant[];
  routes: Route[];
  streets: Street[];
  bookmarks: Bookmark[];
  profile: UserProfile | null;

  // 视图
  mapView: MapView;
  sidebarOpen: boolean;
  selectedId: number | null;
  selectedType: string | null; // 'attraction' | 'restaurant' | 'street' | 'route'
  showDetail: boolean;

  // 搜索筛选
  searchQuery: string;
  categoryFilter: string;
  districtFilter: string;

  // 地图
  mapCenter: [number, number];
  mapZoom: number;

  // 加载状态
  dataLoading: boolean;

  // 抽签
  lotteryMode: boolean;
  lotteryItems: LotteryItem[];
  lotteryLines: Array<[number, number][]>;
  lotteryOrigin: LotteryOrigin | null;

  // 认证
  token: string | null;
  userId: number | null;
  isLoggedIn: boolean;

  // Actions
  setAttractions: (d: Attraction[]) => void;
  setRestaurants: (d: Restaurant[]) => void;
  setRoutes: (d: Route[]) => void;
  setStreets: (d: Street[]) => void;
  setBookmarks: (d: Bookmark[]) => void;
  setProfile: (d: UserProfile | null) => void;

  setMapView: (v: MapView) => void;
  toggleSidebar: () => void;
  selectItem: (type: string | null, id: number | null) => void;
  setShowDetail: (v: boolean) => void;

  setSearchQuery: (q: string) => void;
  setCategoryFilter: (c: string) => void;
  setDistrictFilter: (d: string) => void;
  resetFilters: () => void;

  setMapCenter: (c: [number, number]) => void;
  setMapZoom: (z: number) => void;

  setDataLoading: (v: boolean) => void;

  startLottery: (items: LotteryItem[], lines: Array<[number, number][]>) => void;
  setLotteryOrigin: (origin: LotteryOrigin | null) => void;
  clearLottery: () => void;

  login: (token: string, userId: number) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  attractions: [],
  restaurants: [],
  routes: [],
  streets: [],
  bookmarks: [],
  profile: null,

  mapView: 'overview',
  sidebarOpen: true,
  selectedId: null,
  selectedType: null,
  showDetail: false,

  searchQuery: '',
  categoryFilter: 'all',
  districtFilter: 'all',

  mapCenter: [118.796877, 32.060255],
  mapZoom: 11,

  dataLoading: true,

  lotteryMode: false,
  lotteryItems: [],
  lotteryLines: [],
  lotteryOrigin: null,

  token: localStorage.getItem('token'),
  userId: Number(localStorage.getItem('userId')) || null,
  isLoggedIn: !!localStorage.getItem('token'),

  setAttractions: (d) => set({ attractions: d }),
  setRestaurants: (d) => set({ restaurants: d }),
  setRoutes: (d) => set({ routes: d }),
  setStreets: (d) => set({ streets: d }),
  setBookmarks: (d) => set({ bookmarks: d }),
  setProfile: (d) => set({ profile: d }),

  setMapView: (v) => set({ mapView: v, selectedId: null, selectedType: null, showDetail: false }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  selectItem: (type, id) => set({ selectedType: type, selectedId: id, showDetail: !!id }),
  setShowDetail: (v) => set({ showDetail: v }),

  setSearchQuery: (q) => set({ searchQuery: q }),
  setCategoryFilter: (c) => set({ categoryFilter: c }),
  setDistrictFilter: (d) => set({ districtFilter: d }),
  resetFilters: () => set({ searchQuery: '', categoryFilter: 'all', districtFilter: 'all' }),

  setMapCenter: (c) => set({ mapCenter: c }),
  setMapZoom: (z) => set({ mapZoom: z }),

  setDataLoading: (v) => set({ dataLoading: v }),

  startLottery: (items, lines) => set({ lotteryMode: true, lotteryItems: items, lotteryLines: lines }),
  setLotteryOrigin: (origin) => set({ lotteryOrigin: origin }),
  clearLottery: () => set({ lotteryMode: false, lotteryItems: [], lotteryLines: [] }),

  login: (token, userId) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userId', String(userId));
    set({ token, userId, isLoggedIn: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    set({ token: null, userId: null, isLoggedIn: false, bookmarks: [], profile: null });
  },
}));
