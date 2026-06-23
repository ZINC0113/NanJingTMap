import { useState } from 'react';
import { X, Send } from 'lucide-react';
import { createPost } from '@/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

export default function PostEditor({ isOpen, onClose, onSubmitted }: Props) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!title.trim()) { setError('请输入标题'); return; }
    if (!content.trim()) { setError('请输入内容'); return; }

    setSubmitting(true);
    setError('');
    try {
      await createPost({ title: title.trim(), content: content.trim() });
      setTitle('');
      setContent('');
      onSubmitted();
      onClose();
    } catch {
      setError('发布失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-lg font-bold text-nanjing-ink">写帖子</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} className="text-nanjing-stone" />
          </button>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="帖子标题"
          maxLength={200}
          className="w-full px-3 py-2 text-sm bg-gray-50 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-nanjing-gold/25 focus:border-nanjing-gold/50 transition-all placeholder:text-nanjing-stone/40 text-nanjing-ink mb-3"
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="分享你的旅行故事..."
          maxLength={5000}
          rows={5}
          className="w-full px-3 py-2.5 text-sm bg-gray-50 rounded-xl border border-gray-200 resize-none outline-none focus:ring-2 focus:ring-nanjing-gold/25 focus:border-nanjing-gold/50 transition-all placeholder:text-nanjing-stone/40 text-nanjing-ink"
        />

        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="flex items-center justify-center gap-2 w-full mt-4 py-2.5 text-sm text-white bg-nanjing-gold rounded-xl hover:bg-nanjing-gold/90 transition-colors disabled:opacity-50 shadow-sm font-medium"
        >
          <Send size={14} />
          {submitting ? '发布中...' : '发布帖子'}
        </button>
      </div>
    </div>
  );
}
