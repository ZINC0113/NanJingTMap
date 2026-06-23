import { useEffect, useRef } from 'react';
import type { ChatMessage } from '@/types';
import MessageBubble from './MessageBubble';

export default function MessageList({ messages, userId }: {
  messages: ChatMessage[]; userId: number;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-300 text-sm">
        发送第一条消息吧
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-2 custom-scrollbar">
      {messages.map((m) => (
        <MessageBubble key={m.id} msg={m} mine={m.senderId === userId} userId={userId} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
