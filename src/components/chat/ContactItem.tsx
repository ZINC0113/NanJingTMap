import type { ContactItem as ContactItemType } from '@/types';

export default function ContactItem({ c, active, onClick }: {
  c: ContactItemType; active: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-gray-50 transition-colors duration-150 cursor-pointer ${
        active ? 'bg-blue-50 border-l-[3px] border-l-blue-500' : 'border-l-[3px] border-l-transparent'
      }`}
    >
      <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold shrink-0">
        {c.nickname[0]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-slate-700 truncate">{c.nickname}</span>
          {c.unreadCount > 0 && (
            <span className="ml-auto w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
              {c.unreadCount > 99 ? '99+' : c.unreadCount}
            </span>
          )}
        </div>
        {c.lastMessage && (
          <p className="text-xs text-slate-400 truncate mt-0.5">{c.lastMessage}</p>
        )}
      </div>
    </button>
  );
}
