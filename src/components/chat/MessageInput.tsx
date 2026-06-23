import { useState } from 'react';
import { Send } from 'lucide-react';

export default function MessageInput({ onSend }: { onSend: (content: string) => void }) {
  const [text, setText] = useState('');

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-end gap-2 px-3 py-2 border-t border-gray-100 bg-white">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKey}
        placeholder="输入消息…"
        rows={1}
        className="flex-1 resize-none bg-gray-50 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1.5 focus:ring-blue-200 placeholder:text-slate-300"
      />
      <button
        onClick={handleSend}
        disabled={!text.trim()}
        className="p-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer shrink-0"
        aria-label="发送"
      >
        <Send size={15} />
      </button>
    </div>
  );
}
