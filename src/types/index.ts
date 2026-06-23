// ===== 后端 API 响应类型 =====

export type NanjingDistrict =
  | 'xuanwu' | 'qinhuai' | 'jianye' | 'gulou'
  | 'qixia' | 'yuhuatai' | 'jiangning' | 'pukou'
  | 'luhe' | 'lishui' | 'gaochun';

export const DISTRICT_NAMES: Record<string, string> = {
  xuanwu: '玄武区', qinhuai: '秦淮区', jianye: '建邺区', gulou: '鼓楼区',
  qixia: '栖霞区', yuhuatai: '雨花台区', jiangning: '江宁区', pukou: '浦口区',
  luhe: '六合区', lishui: '溧水区', gaochun: '高淳区',
};

export type AttractionCategory = 'historical' | 'natural' | 'cultural' | 'memorial' | 'modern';
export type RestaurantCategory = 'snack' | 'formal' | 'dessert' | 'noodle' | 'timehonored';

export interface Attraction {
  id: number;
  name: string;
  nameEn?: string;
  category: AttractionCategory;
  lng: number;
  lat: number;
  address: string;
  district: string;
  description: string;
  detail?: string;
  images?: string;
  ratingAvg?: number;
  ticketPrice?: string;
  openingHours?: string;
  bestSeason?: string;
  tags?: string;
  source?: string;
  checkinCount: number;
  wantToGoCount: number;
}

export interface RestaurantSource {
  platform: string;
  url: string;
  platformRating?: number;
  hotNote?: string;
  hotNoteLikes?: number;
}

export interface Restaurant {
  id: number;
  name: string;
  category: RestaurantCategory;
  lng: number;
  lat: number;
  address: string;
  district: string;
  description: string;
  avgPrice?: string;
  openingHours?: string;
  signature?: string;
  images?: string;
  ratingAvg?: number;
  tags?: string;
  reviewCount: number;
  sources: RestaurantSource[];
  checkinCount: number;
  wantToGoCount: number;
}

export interface RouteWaypoint {
  targetType: string;
  targetId: number;
  name: string;
  category: string;
  lng: number;
  lat: number;
  rating?: number;
  sortOrder: number;
}

export interface Route {
  id: number;
  name: string;
  description: string;
  totalDistance?: string;
  estimatedHours?: string;
  tags?: string;
  images?: string;
  likesCount: number;
  waypoints: RouteWaypoint[];
}

export interface HistoryEvent {
  id: number;
  yearLabel: string;
  title: string;
  description: string;
  image?: string;
}

export interface HistoryPeriod {
  id: number;
  era: string;
  startYear?: number;
  endYear?: number;
  summary: string;
  events: HistoryEvent[];
}

export interface LandmarkInfo {
  targetType: string;
  targetId: number;
  name: string;
}

export interface Street {
  id: number;
  name: string;
  district: string;
  type: string;
  centerLng?: number;
  centerLat?: number;
  boundaryJson?: string;
  area?: string;
  population?: string;
  image?: string;
  source?: string;
  history: HistoryPeriod[];
  landmarks: LandmarkInfo[];
}

export interface Review {
  id: number;
  userId: number;
  nickname: string;
  avatar?: string;
  targetType: string;
  targetId: number;
  rating: number;
  content: string;
  images?: string;
  likesCount: number;
  likedByMe?: boolean;
  createdAt: string;
}

export interface Post {
  id: number;
  userId: number;
  nickname: string;
  avatar?: string;
  title: string;
  content: string;
  images?: string;
  relatedTargetType?: string;
  relatedTargetId?: number;
  likesCount: number;
  commentsCount: number;
  likedByMe?: boolean;
  createdAt: string;
}

export interface CommentItem {
  id: number;
  postId: number;
  parentId?: number;
  userId: number;
  nickname: string;
  avatar?: string;
  content: string;
  createdAt: string;
  children: CommentItem[];
}

export interface Bookmark {
  id: number;
  targetType: string;
  targetId: number;
  type: string;
  createdAt: string;
}

export interface UserProfile {
  id: number;
  nickname: string;
  avatar?: string;
  bio?: string;
  role: string;
  createdAt: string;
  attractionsVisited: number;
  restaurantsVisited: number;
  favorites: number;
  reviews: number;
}

export interface AuthResponse {
  token: string;
  userId: number;
  nickname: string;
  avatar?: string;
  role: string;
}

// ===== 前端视图模式 =====

export type MapView = 'overview' | 'food' | 'attraction' | 'route';

export const MAP_VIEW_NAMES: Record<MapView, string> = {
  overview: '总地图',
  food: '美食',
  attraction: '景点',
  route: '路线',
};

// ===== 解码 JSON 字段的工具 =====

export function parseTags(tags?: string): string[] {
  if (!tags) return [];
  try { return JSON.parse(tags); } catch { return [tags]; }
}

export function parseImages(images?: string): string[] {
  if (!images) return [];
  try { return JSON.parse(images); } catch { return [images]; }
}

export function parseSignature(sig?: string): string[] {
  if (!sig) return [];
  try { return JSON.parse(sig); } catch { return [sig]; }
}

// ===== 旅行汇总 =====

export interface TravelsData {
  profile: UserProfile;
  checkins: Bookmark[];
  wantToGo: Bookmark[];
  reviews: Review[];
}

// ===== 私聊 / 联系人 =====

export interface ContactItem {
  contactId: number;
  userId: number;
  nickname: string;
  avatar?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
}

export interface ContactListResponse {
  contacts: ContactItem[];
  totalUnread: number;
}

export interface ChatMessage {
  id: number;
  senderId: number;
  senderNickname: string;
  senderAvatar?: string;
  receiverId: number;
  content: string;
  isRead: boolean;
  createdAt: string;
}
