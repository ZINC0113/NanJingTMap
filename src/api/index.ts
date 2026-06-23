import client from './client';

// ===== 公开 API =====

export async function fetchAttractions(params?: Record<string, string>) {
  const { data } = await client.get('/attractions', { params });
  return data.data;
}

export async function fetchAttraction(id: number) {
  const { data } = await client.get(`/attractions/${id}`);
  return data.data;
}

export async function fetchRestaurants(params?: Record<string, string>) {
  const { data } = await client.get('/restaurants', { params });
  return data.data;
}

export async function fetchRestaurant(id: number) {
  const { data } = await client.get(`/restaurants/${id}`);
  return data.data;
}

export async function fetchRoutes(search?: string) {
  const { data } = await client.get('/routes', { params: { search } });
  return data.data;
}

export async function fetchRoute(id: number) {
  const { data } = await client.get(`/routes/${id}`);
  return data.data;
}

export async function fetchStreets(params?: Record<string, string>) {
  const { data } = await client.get('/streets', { params });
  return data.data;
}

export async function fetchStreet(id: number) {
  const { data } = await client.get(`/streets/${id}`);
  return data.data;
}

export async function fetchReviews(
  targetType: string, targetId: number, page = 0, size = 10
) {
  const { data } = await client.get(`/${targetType}/${targetId}/reviews`, {
    params: { page, size },
  });
  return data.data;
}

export async function fetchPosts(page = 0, size = 10) {
  const { data } = await client.get('/posts', { params: { page, size } });
  return data.data;
}

export async function fetchPost(id: number) {
  const { data } = await client.get(`/posts/${id}`);
  return data.data;
}

// ===== 认证 =====

export async function register(email: string, nickname: string, password: string) {
  const { data } = await client.post('/auth/register', { email, nickname, password });
  return data.data;
}

export async function login(email: string, password: string) {
  const { data } = await client.post('/auth/login', { email, password });
  return data.data;
}

// ===== 用户操作（需登录） =====

export async function fetchMyProfile() {
  const { data } = await client.get('/user/profile');
  return data.data;
}

export async function updateProfile(payload: Record<string, string>) {
  const { data } = await client.put('/user/profile', payload);
  return data.data;
}

export async function fetchUserProfile(id: number) {
  const { data } = await client.get(`/user/${id}/profile`);
  return data.data;
}

export async function fetchMyBookmarks(type?: string) {
  const { data } = await client.get('/user/bookmarks', { params: { type } });
  return data.data;
}

export async function toggleBookmark(
  targetType: string, targetId: number, type: string
) {
  const { data } = await client.post(`/${targetType}/${targetId}/bookmark`, { type });
  return data.data;
}

export async function createReview(
  targetType: string, targetId: number, payload: { rating: number; content: string; images?: string }
) {
  const { data } = await client.post(`/${targetType}/${targetId}/review`, payload);
  return data.data;
}

export async function deleteReview(reviewId: number) {
  const { data } = await client.delete(`/reviews/${reviewId}`);
  return data.data;
}

export async function likeReview(reviewId: number) {
  const { data } = await client.post(`/reviews/${reviewId}/like`);
  return data.data;
}

export async function createPost(payload: {
  title: string; content: string; images?: string; relatedTargetType?: string; relatedTargetId?: number;
}) {
  const { data } = await client.post('/posts', payload);
  return data.data;
}

export async function deletePost(id: number) {
  const { data } = await client.delete(`/posts/${id}`);
  return data.data;
}

export async function likePost(id: number) {
  const { data } = await client.post(`/posts/${id}/like`);
  return data.data;
}

export async function fetchComments(postId: number) {
  const { data } = await client.get(`/posts/${postId}/comments`);
  return data.data;
}

export async function addComment(postId: number, content: string, parentId?: number) {
  const { data } = await client.post(`/posts/${postId}/comments`, { content, parentId });
  return data.data;
}

export async function deleteComment(commentId: number) {
  const { data } = await client.delete(`/posts/comments/${commentId}`);
  return data.data;
}

// ===== 用户旅行数据 =====

export async function fetchUserTravels() {
  const { data } = await client.get('/user/travels');
  return data.data;
}

export async function fetchUserReviews(page = 0, size = 20) {
  const { data } = await client.get('/user/reviews', { params: { page, size } });
  return data.data;
}

// ===== 管理员：POI 导入 =====

export async function importPoi(keyword = '景点', type = 'attraction', district?: string) {
  const { data } = await client.post('/admin/import-poi', { keyword, type, district });
  return data.data;
}

// ===== 联系人 =====

export async function fetchContacts() {
  const { data } = await client.get('/contacts');
  return data.data;
}

export async function addContact(contactId: number) {
  const { data } = await client.post('/contacts', { contactId });
  return data.data;
}

export async function removeContact(contactId: number) {
  const { data } = await client.delete(`/contacts/${contactId}`);
  return data.data;
}

// ===== 消息 =====

export async function fetchMessages(contactId: number, page = 0, size = 50) {
  const { data } = await client.get(`/messages/${contactId}`, { params: { page, size } });
  return data.data;
}

export async function fetchMessagesSince(contactId: number, since: string) {
  const { data } = await client.get(`/messages/${contactId}/since`, { params: { since } });
  return data.data;
}

export async function sendMessage(receiverId: number, content: string) {
  const { data } = await client.post('/messages', { receiverId, content });
  return data.data;
}

export async function markMessagesRead(contactId: number) {
  const { data } = await client.put(`/messages/${contactId}/read`);
  return data.data;
}

// ===== 用户搜索 =====

export async function searchUsers(q: string) {
  const { data } = await client.get('/user/search', { params: { q } });
  return data.data;
}
