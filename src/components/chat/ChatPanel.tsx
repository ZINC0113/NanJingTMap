import { useEffect } from 'react';
import { X, MessageSquare } from 'lucide-react';
import { useChatStore } from '@/store/chatStore';
import { useAppStore } from '@/store/appStore';
import ContactList from './ContactList';
import ChatThread from './ChatThread';

export default function ChatPanel() {
  const logged = useAppStore((s) => s.isLoggedIn);
  const chatOpen = useChatStore((s) => s.chatOpen);
  const activeContactId = useChatStore((s) => s.activeContactId);
  const toggleChat = useChatStore((s) => s.toggleChat);
  const startPolling = useChatStore((s) => s.startPolling);
  const stopPolling = useChatStore((s) => s.stopPolling);

  // 清理轮询
  useEffect(() => {
    return () => { stopPolling(); };
  }, [stopPolling]);

  if (!logged) return null;

  return (
    <>
      {/* 关闭态：浮动小按钮 */}
      {!chatOpen && (
        <button
          onClick={toggleChat}
          className="absolute top-3 right-3 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
          title="私信"
        >
          <MessageSquare size={18} className="text-slate-400" />
        </button>
      )}

      {/* 展开态：侧边面板 */}
      {chatOpen && (
        <aside className="w-[360px] shrink-0 bg-white border-l border-gray-200 flex flex-col overflow-hidden z-40 transition-[width] duration-300 ease-out relative">
          {/* 关闭按钮 */}
          <button
            onClick={toggleChat}
            className="absolute top-2 right-2 z-20 p-1 rounded-md hover:bg-gray-100 transition-colors duration-150 cursor-pointer"
            aria-label="关闭私信"
          >
            <X size={16} className="text-slate-400" />
          </button>

          {activeContactId ? (
            <ChatThread contactId={activeContactId} />
          ) : (
            <ContactList />
          )}
        </aside>
      )}
    </>
  );
}
