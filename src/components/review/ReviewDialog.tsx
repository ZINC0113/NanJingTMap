import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { createReview } from '@/api';

interface Props {
  targetType: string;
  targetId: number;
  targetName: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

export default function ReviewDialog({ targetType, targetId, targetName, isOpen, onClose, onSubmitted }: Props) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (rating === 0) { setError('请评分后再提交'); return; }
    if (!content.trim()) { setError('请输入评价内容'); return; }

    setSubmitting(true);
    setError('');
    try {
      await createReview(targetType, targetId, { rating, content });
      setRating(0);
      setContent('');
      onSubmitted();
      onClose();
    } catch {
      setError('提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={onClose}>
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      {/* 弹窗 */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-nanjing-ink">写评价</h2>
            <p className="text-xs text-nanjing-stone mt-0.5">{targetName}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} className="text-nanjing-stone" />
          </button>
        </div>

        {/* 评分 */}
        <div className="flex items-center gap-1 mb-4">
          <span className="text-xs text-nanjing-stone mr-2">评分</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHoverRating(n)}
              onMouseLeave={() => setHoverRating(0)}
              className="transition-transform hover:scale-110"
            >
              <Star
                size={28}
                className={`transition-colors ${
                  n <= (hoverRating || rating)
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-gray-200'
                }`}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-2 text-sm font-medium text-amber-600">{rating}分</span>
          )}
        </div>

        {/* 文字 */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="分享你的体验和感受..."
          maxLength={2000}
          rows={4}
          className="w-full px-3 py-2.5 text-sm bg-gray-50 rounded-xl border border-gray-200 resize-none outline-none focus:ring-2 focus:ring-nanjing-gold/25 focus:border-nanjing-gold/50 transition-all placeholder:text-nanjing-stone/40 text-nanjing-ink"
        />
        <div className="text-right text-[10px] text-nanjing-stone/50 mt-0.5">{content.length}/2000</div>

        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}

        {/* 按钮 */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-2 text-sm text-nanjing-stone bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 py-2 text-sm text-white bg-nanjing-red rounded-xl hover:bg-nanjing-red/90 transition-colors disabled:opacity-50 shadow-sm shadow-nanjing-red/10"
          >
            {submitting ? '提交中...' : '提交评价'}
          </button>
        </div>
      </div>
    </div>
  );
}
