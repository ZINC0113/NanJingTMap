import type { ChatMessage } from '@/types';

export default function MessageBubble({ msg, mine, userId }: {
  msg: ChatMessage; mine: boolean; userId: number;
}) {
  const time = msg.createdAt?.slice(11, 16) || '';

  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'} mb-2`}>
      <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
        mine
          ? 'bg-blue-500 text-white rounded-br-md'
          : 'bg-gray-100 text-slate-700 rounded-bl-md'
      }`}>
        <p className="whitespace-pre-wrap break-words">{msg.content}</p>
        <div className={`flex items-center gap-1 mt-0.5 text-[10px] ${
          mine ? 'text-white/60 justify-end' : 'text-slate-400'
        }`}>
          <span>{time}</span>
          {mine && (
            <span>{msg.isRead ? '已读' : '已发'}</span>
          )}
        </div>
      </div>
    </div>
  );
}
