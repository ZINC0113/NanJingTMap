import { create } from 'zustand';
import type { ContactItem, ChatMessage, UserProfile } from '@/types';
import { fetchContacts, fetchMessages, fetchMessagesSince, sendMessage, markMessagesRead, searchUsers } from '@/api';

interface ChatState {
  activeContactId: number | null;
  contacts: ContactItem[];
  messages: Record<number, ChatMessage[]>;
  totalUnread: number;
  pollingId: ReturnType<typeof setInterval> | null;
  searchResults: UserProfile[];
  searchLoading: boolean;
  polling: boolean;

  setActiveContact: (userId: number | null) => void;
  loadContacts: () => Promise<void>;
  loadMessages: (contactId: number) => Promise<void>;
  doSendMessage: (receiverId: number, content: string) => Promise<void>;
  doMarkRead: (contactId: number) => void;
  doSearch: (q: string) => Promise<void>;
  clearSearch: () => void;
  startPolling: () => void;
  stopPolling: () => void;
}

let lastPollTimes: Record<number, string> = {};
let failCount = 0;

export const useChatStore = create<ChatState>((set, get) => ({
  activeContactId: null,
  contacts: [],
  messages: {},
  totalUnread: 0,
  pollingId: null,
  searchResults: [],
  searchLoading: false,
  polling: false,

  setActiveContact: (userId) => {
    set({ activeContactId: userId });
    if (userId) {
      get().loadMessages(userId);
      get().doMarkRead(userId);
      lastPollTimes[userId] = new Date().toISOString().replace('Z', '');
    }
  },

  loadContacts: async () => {
    const token = localStorage.getItem('token');
    if (!token) { get().stopPolling(); return; }
    try {
      const data = await fetchContacts();
      set({ contacts: data.contacts || [], totalUnread: data.totalUnread || 0 });
      failCount = 0;
    } catch {
      if (++failCount > 5) get().stopPolling();
    }
  },

  loadMessages: async (contactId) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const page = await fetchMessages(contactId, 0, 50);
      const msgs: ChatMessage[] = page.content || page || [];
      set((s) => ({ messages: { ...s.messages, [contactId]: msgs.reverse() } }));
      if (msgs.length > 0) lastPollTimes[contactId] = msgs[msgs.length - 1].createdAt;
    } catch { /* silent */ }
  },

  doSendMessage: async (receiverId, content) => {
    try {
      const msg = await sendMessage(receiverId, content);
      set((s) => ({ messages: { ...s.messages, [receiverId]: [...(s.messages[receiverId] || []), msg] } }));
      if (msg) lastPollTimes[receiverId] = msg.createdAt;
      get().loadContacts();
    } catch { /* silent */ }
  },

  doMarkRead: (contactId) => {
    markMessagesRead(contactId).catch(() => {});
    set((s) => ({
      contacts: s.contacts.map((c) => c.userId === contactId ? { ...c, unreadCount: 0 } : c),
      totalUnread: Math.max(0, s.totalUnread - (s.contacts.find((c) => c.userId === contactId)?.unreadCount || 0)),
    }));
  },

  doSearch: async (q) => {
    if (!q.trim()) { set({ searchResults: [], searchLoading: false }); return; }
    set({ searchLoading: true });
    try { set({ searchResults: await searchUsers(q) || [], searchLoading: false }); }
    catch { set({ searchLoading: false }); }
  },

  clearSearch: () => set({ searchResults: [], searchLoading: false }),

  startPolling: () => {
    const state = get();
    if (state.polling) return;
    if (!localStorage.getItem('token')) return;
    failCount = 0;
    get().loadContacts();
    const id = setInterval(() => {
      const s = get();
      if (!s.polling) return;
      s.loadContacts();
      if (s.activeContactId) pollMessages(s.activeContactId);
    }, 5000);
    set({ polling: true, pollingId: id });
  },

  stopPolling: () => {
    const id = get().pollingId;
    if (id) { clearInterval(id); }
    set({ polling: false, pollingId: null });
  },
}));

// 未暴露的轮询方法（内部使用）
function pollMessages(contactId: number) {
  const token = localStorage.getItem('token');
  if (!token) return;
  const since = lastPollTimes[contactId];
  if (!since) return;
  fetchMessagesSince(contactId, since).then((newMsgs) => {
    if (newMsgs && newMsgs.length > 0) {
      useChatStore.setState((s) => ({
        messages: { ...s.messages, [contactId]: [...(s.messages[contactId] || []), ...newMsgs] },
      }));
      lastPollTimes[contactId] = newMsgs[newMsgs.length - 1].createdAt;
      useChatStore.getState().doMarkRead(contactId);
    }
  }).catch(() => {});
}
