import { useState } from 'react';
import { Search, UserPlus, X } from 'lucide-react';
import { useChatStore } from '@/store/chatStore';
import { addContact } from '@/api';
import ContactItem from './ContactItem';

export default function ContactList() {
  const contacts = useChatStore((s) => s.contacts);
  const activeContactId = useChatStore((s) => s.activeContactId);
  const setActiveContact = useChatStore((s) => s.setActiveContact);
  const searchResults = useChatStore((s) => s.searchResults);
  const searchLoading = useChatStore((s) => s.searchLoading);
  const doSearch = useChatStore((s) => s.doSearch);
  const clearSearch = useChatStore((s) => s.clearSearch);
  const loadContacts = useChatStore((s) => s.loadContacts);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = (q: string) => {
    setQuery(q);
    doSearch(q);
  };

  const handleAddContact = async (contactId: number) => {
    try {
      await addContact(contactId);
      loadContacts();
      clearSearch();
      setShowSearch(false);
      setQuery('');
    } catch { /* silent */ }
  };

  return (
    <div className="flex flex-col h-full">
      {/* 标题栏 */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-100">
        <span className="text-sm font-medium text-slate-600 flex-1">联系人</span>
        <button
          onClick={() => { setShowSearch(!showSearch); if (!showSearch) { clearSearch(); setQuery(''); } }}
          className={`p-1 rounded-md transition-colors duration-150 cursor-pointer ${
            showSearch ? 'bg-blue-100 text-blue-600' : 'text-slate-400 hover:text-slate-600 hover:bg-gray-100'
          }`}
          aria-label="添加联系人"
        >
          <UserPlus size={15} />
        </button>
      </div>

      {/* 搜索面板 */}
      {showSearch && (
        <div className="border-b border-gray-100 p-2 space-y-2">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-50 rounded-md focus-within:ring-1 focus-within:ring-blue-200">
            <Search size={13} className="text-slate-300 shrink-0" />
            <input
              type="text"
              placeholder="搜索用户昵称或邮箱…"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              className="flex-1 bg-transparent text-xs outline-none text-slate-600 placeholder:text-slate-300"
              autoFocus
            />
            {query && (
              <button onClick={() => { handleSearch(''); setQuery(''); clearSearch(); }} className="cursor-pointer">
                <X size={13} className="text-slate-300 hover:text-slate-500" />
              </button>
            )}
          </div>
          {searchLoading && <p className="text-[10px] text-slate-300 text-center">搜索中…</p>}
          {searchResults.length > 0 && (
            <div className="max-h-[200px] overflow-y-auto space-y-0.5">
              {searchResults.map((u) => (
                <button
                  key={u.id}
                  onClick={() => handleAddContact(u.id)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-blue-50 text-xs transition-colors duration-150 cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                    {u.nickname[0]}
                  </div>
                  <span className="text-slate-600">{u.nickname}</span>
                  <span className="ml-auto text-slate-300">添加</span>
                </button>
              ))}
            </div>
          )}
          {query && !searchLoading && searchResults.length === 0 && (
            <p className="text-[10px] text-slate-300 text-center">未找到用户</p>
          )}
        </div>
      )}

      {/* 联系人列表 */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {contacts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-300">
            <UserPlus size={24} className="mb-2 opacity-30" />
            <p className="text-xs">暂无联系人</p>
            <p className="text-[10px] mt-0.5">点击右上角 + 添加好友</p>
          </div>
        )}
        {contacts.map((c) => (
          <ContactItem
            key={c.userId}
            c={c}
            active={activeContactId === c.userId}
            onClick={() => setActiveContact(c.userId)}
          />
        ))}
      </div>
    </div>
  );
}
