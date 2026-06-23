import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Heart, MessageCircle, Plus, Trash2, Send, Reply, ChevronDown, ChevronRight } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { fetchPosts, deletePost, likePost, fetchComments, addComment, deleteComment } from '@/api';
import type { Post, CommentItem } from '@/types';
import PostEditor from '@/components/post/PostEditor';

/* ---- 主页面 ---- */
export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const nav = useNavigate();
  const userId = useAppStore(s => s.userId) || 0;

  const reload = useCallback(() => {
    fetchPosts(0, 20).then(data => {
      setPosts(data.content || data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const handleDeletePost = async (id: number) => {
    if (!confirm('确定删除这条帖子？')) return;
    await deletePost(id).catch(() => {});
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  const handleLike = async (id: number) => {
    await likePost(id).catch(() => {});
    setPosts(prev => prev.map(p => {
      if (p.id !== id) return p;
      const was = p.likedByMe;
      return { ...p, likedByMe: !was, likesCount: p.likesCount + (was ? -1 : 1) };
    }));
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-nanjing-cream"><div className="text-center"><div className="w-8 h-8 border-2 border-nanjing-stone/20 border-t-nanjing-red rounded-full animate-spin mx-auto mb-3"/><span className="text-sm text-nanjing-stone/60">加载中...</span></div></div>;

  return (
    <div className="min-h-screen bg-nanjing-cream">
      <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
        <button onClick={() => nav('/')} className="flex items-center gap-1.5 text-sm text-nanjing-stone hover:text-nanjing-ink mb-6 transition-colors"><ArrowLeft size={15}/>返回地图</button>
        <h1 className="font-serif text-xl font-bold text-nanjing-ink mb-5">社区广场</h1>

        {!loading && posts.length === 0 && (
          <div className="text-center text-nanjing-stone/50 py-20"><p className="text-lg mb-1">📝</p><p className="text-sm">暂无帖子，快来发表第一条吧</p></div>
        )}

        <div className="space-y-4">
          {posts.map(p => <PostCard key={p.id} post={p} myUserId={userId} onDelete={handleDeletePost} onLike={handleLike} />)}
        </div>
      </div>

      <button onClick={() => setShowEditor(true)} className="fixed bottom-6 right-6 w-12 h-12 bg-nanjing-gold text-white rounded-full shadow-lg hover:bg-nanjing-gold/90 transition-all hover:scale-105 flex items-center justify-center z-50 cursor-pointer" title="写帖子"><Plus size={22}/></button>
      <PostEditor isOpen={showEditor} onClose={() => setShowEditor(false)} onSubmitted={reload} />
    </div>
  );
}

/* ---- 帖子卡片 ---- */
function PostCard({ post, myUserId, onDelete, onLike }: {
  post: Post; myUserId: number; onDelete: (id: number) => void; onLike: (id: number) => void;
}) {
  const [expand, setExpand] = useState(false);
  const [comments, setComments] = useState<CommentItem[] | null>(null);
  const [cmtLoading, setCmtLoading] = useState(false);
  const [cmtText, setCmtText] = useState('');
  const isMine = myUserId === post.userId;

  const loadComments = async () => {
    if (comments !== null) return;
    setCmtLoading(true);
    const data = await fetchComments(post.id).catch(() => []);
    setComments(data || []);
    setCmtLoading(false);
  };

  const handleExpand = () => {
    setExpand(!expand);
    if (!expand) loadComments();
  };

  const handleAddComment = async () => {
    const t = cmtText.trim(); if (!t) return;
    const c = await addComment(post.id, t).catch(() => null);
    if (c) {
      const nc: CommentItem = { ...c, children: [] };
      setComments(prev => [...(prev || []), nc]);
      post.commentsCount++;
    }
    setCmtText('');
  };

  const handleReply = async (parentId: number, text: string) => {
    const t = text.trim(); if (!t) return;
    const c = await addComment(post.id, t, parentId).catch(() => null);
    if (c) {
      const nc: CommentItem = { ...c, children: [] };
      setComments(prev => (prev || []).map(cm => cm.id === parentId ? { ...cm, children: [...cm.children, nc] } : cm));
      post.commentsCount++;
    }
  };

  const handleDeleteCmt = async (cmtId: number) => {
    if (!confirm('确定删除这条评论？')) return;
    await deleteComment(cmtId).catch(() => {});
    const remove = (list: CommentItem[]): CommentItem[] =>
      list.filter(c => c.id !== cmtId).map(c => ({ ...c, children: remove(c.children) }));
    setComments(prev => prev ? remove(prev) : prev);
    post.commentsCount = Math.max(0, post.commentsCount - 1);
  };

  return (
    <article className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-200/40 overflow-hidden">
      {/* 帖头 */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-nanjing-gold/10 text-nanjing-gold flex items-center justify-center ring-2 ring-nanjing-gold/20 shrink-0"><User size={13}/></div>
          <span className="text-sm font-medium text-nanjing-ink/80">{post.nickname}</span>
          <span className="text-xs text-nanjing-stone/40">{post.createdAt?.slice(0, 10)}</span>
          {isMine && (
            <button onClick={() => onDelete(post.id)} className="ml-auto p-1 rounded-md text-nanjing-stone/20 hover:text-red-500 hover:bg-red-50 transition-colors duration-150 cursor-pointer" title="删除帖子"><Trash2 size={14}/></button>
          )}
        </div>
        <h3 className="font-serif font-bold text-nanjing-ink mt-2 leading-snug">{post.title}</h3>
        <p className="text-sm text-nanjing-ink/60 mt-1.5 leading-relaxed">{post.content}</p>
        {post.relatedTargetType && (
          <span className="inline-block mt-2 px-2 py-0.5 text-xs bg-nanjing-gold/5 text-nanjing-gold/80 rounded-full border border-nanjing-gold/15">{post.relatedTargetType === 'attraction' ? '🏛' : '🍜'} 关联地点</span>
        )}
      </div>

      {/* 互动栏 */}
      <div className="flex items-center gap-5 px-5 py-2 border-t border-gray-50 text-xs">
        <button onClick={() => onLike(post.id)} className={`flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${post.likedByMe ? 'text-pink-500' : 'text-nanjing-stone/40 hover:text-pink-400'}`}>
          <Heart size={14} className={post.likedByMe ? 'fill-pink-500' : ''} /> {post.likesCount}
        </button>
        <button onClick={handleExpand} className={`flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${expand ? 'text-blue-500' : 'text-nanjing-stone/40 hover:text-blue-400'}`}>
          <MessageCircle size={14} className={expand ? 'fill-blue-500' : ''} /> {post.commentsCount}
          {expand ? <ChevronDown size={12}/> : <ChevronRight size={12}/>}
        </button>
      </div>

      {/* 评论区 */}
      {expand && (
        <div className="px-5 pb-4 border-t border-gray-50">
          <div className="pt-3 space-y-2">
            {cmtLoading && <p className="text-xs text-nanjing-stone/30 text-center py-4">加载评论中...</p>}
            {!cmtLoading && comments && comments.length === 0 && <p className="text-xs text-nanjing-stone/30 text-center py-4">暂无评论，来说两句吧</p>}
            {comments && comments.map(c => <CommentNode key={c.id} c={c} myUserId={myUserId} postId={post.id} onReply={handleReply} onDelete={handleDeleteCmt} />)}
          </div>
          {/* 发评论 */}
          <CommentInput text={cmtText} setText={setCmtText} onSubmit={handleAddComment} placeholder="写下你的评论..." />
        </div>
      )}
    </article>
  );
}

/* ---- 评论树节点 ---- */
function CommentNode({ c, myUserId, postId, onReply, onDelete }: {
  c: CommentItem; myUserId: number; postId: number;
  onReply: (parentId: number, text: string) => void; onDelete: (id: number) => void;
}) {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const isMine = myUserId === c.userId;

  const handleSendReply = () => {
    onReply(c.id, replyText);
    setReplyText('');
    setShowReply(false);
  };

  return (
    <div>
      <div className="flex items-start gap-2 group">
        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold shrink-0">{c.nickname[0]}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-nanjing-ink/70">{c.nickname}</span>
            <span className="text-[10px] text-nanjing-stone/30">{c.createdAt?.slice(5, 16)}</span>
          </div>
          <p className="text-xs text-nanjing-ink/60 mt-0.5 leading-relaxed">{c.content}</p>
          <div className="flex items-center gap-3 mt-1">
            <button onClick={() => setShowReply(!showReply)} className="text-[10px] text-nanjing-stone/30 hover:text-blue-500 transition-colors cursor-pointer flex items-center gap-0.5"><Reply size={10}/>回复</button>
            {isMine && <button onClick={() => onDelete(c.id)} className="text-[10px] text-nanjing-stone/20 hover:text-red-400 transition-colors cursor-pointer">删除</button>}
          </div>
        </div>
      </div>

      {showReply && (
        <div className="ml-8 mt-1.5 mb-1">
          <CommentInput text={replyText} setText={setReplyText} onSubmit={handleSendReply} placeholder={`回复 ${c.nickname}...`} small />
        </div>
      )}

      {c.children.length > 0 && (
        <div className="ml-6 mt-1.5 space-y-1.5 border-l-2 border-blue-100 pl-3">
          {c.children.map(ch => <CommentNode key={ch.id} c={ch} myUserId={myUserId} postId={postId} onReply={onReply} onDelete={onDelete} />)}
        </div>
      )}
    </div>
  );
}

/* ---- 评论输入框 ---- */
function CommentInput({ text, setText, onSubmit, placeholder, small }: {
  text: string; setText: (v: string) => void; onSubmit: () => void; placeholder: string; small?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit(); }
  };

  return (
    <div className={`flex items-center gap-2 ${small ? 'mt-1' : 'mt-3'}`}>
      <input ref={inputRef} type="text" value={text} onChange={e => setText(e.target.value)} onKeyDown={handleKey}
        placeholder={placeholder}
        className={`flex-1 bg-gray-50 rounded-lg px-3 border border-gray-100 outline-none focus:ring-1.5 focus:ring-blue-200 placeholder:text-nanjing-stone/25 text-nanjing-ink ${small ? 'py-1.5 text-xs' : 'py-2 text-sm'}`}
      />
      <button onClick={onSubmit} disabled={!text.trim()}
        className={`rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer flex-shrink-0 ${small ? 'p-1.5' : 'p-2'}`}>
        <Send size={small ? 12 : 14}/>
      </button>
    </div>
  );
}
