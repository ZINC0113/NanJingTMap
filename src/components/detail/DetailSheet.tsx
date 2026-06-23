import { useAppStore } from '@/store/appStore';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { Star, MapPin, Clock, Ticket, Heart, CheckCircle, Pencil, ExternalLink } from 'lucide-react';
import type { Attraction, Restaurant, Street, Route, Review, Bookmark } from '@/types';
import { parseTags, parseSignature, parseImages } from '@/types';
import { CATEGORY_NAMES_ZH, CAT_MARKER_COLORS } from '@/utils/constants';
import { toggleBookmark, fetchReviews, fetchMyBookmarks } from '@/api';
import { useNavigate } from 'react-router-dom';
import ReviewDialog from '@/components/review/ReviewDialog';

export default function DetailSheet() {
  const selId = useAppStore((s) => s.selectedId);
  const selType = useAppStore((s) => s.selectedType);
  const show = useAppStore((s) => s.showDetail);
  const dismiss = useAppStore((s) => s.selectItem);
  const attractions = useAppStore((s) => s.attractions);
  const restaurants = useAppStore((s) => s.restaurants);
  const streets = useAppStore((s) => s.streets);
  const routes = useAppStore((s) => s.routes);
  const logged = useAppStore((s) => s.isLoggedIn);
  const nav = useNavigate();

  const item = useMemo(() => {
    if (!selId || !selType) return null;
    if (selType === 'attraction') return { type: 'attraction', data: attractions.find((a) => a.id === selId) };
    if (selType === 'restaurant') return { type: 'restaurant', data: restaurants.find((r) => r.id === selId) };
    if (selType === 'street') return { type: 'street', data: streets.find((s) => s.id === selId) };
    if (selType === 'route') return { type: 'route', data: routes.find((r) => r.id === selId) };
    return null;
  }, [selId, selType, attractions, restaurants, streets, routes]);

  if (!show || !item) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
      {/* 点击遮罩关闭 */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" onClick={() => dismiss(null, null)} />

      <div className="relative bg-white/95 backdrop-blur rounded-2xl shadow-2xl border border-gray-200/50 animate-fade-in max-w-2xl w-full max-h-[85vh] flex flex-col">
        {/* 关闭按钮 */}
        <div className="flex items-center justify-between px-5 pt-3 shrink-0">
          <span className="text-[11px] text-nanjing-stone/40">
            {item.type === 'attraction' ? '景点详情' : item.type === 'restaurant' ? '美食详情' : item.type === 'street' ? '街道详情' : '路线详情'}
          </span>
          <button
            onClick={() => dismiss(null, null)}
            className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-nanjing-stone/40 hover:text-nanjing-stone/60 transition-colors duration-150 cursor-pointer"
            aria-label="关闭详情"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><line x1="1" y1="1" x2="11" y2="11" /><line x1="11" y1="1" x2="1" y2="11" /></svg>
          </button>
        </div>

        <div className="px-5 pb-5 pt-2 overflow-y-auto custom-scrollbar">
          {item.type === 'attraction' && <AttContent data={item.data as Attraction} logged={logged} nav={nav} />}
          {item.type === 'restaurant' && <ResContent data={item.data as Restaurant} logged={logged} nav={nav} />}
          {item.type === 'street' && <StreetContent data={item.data as Street} />}
          {item.type === 'route' && <RouteContent data={item.data as Route} />}
        </div>
      </div>
    </div>
  );
}

/* ---- 景点 ---- */
function AttContent({ data: a, logged, nav }: { data: Attraction; logged: boolean; nav: ReturnType<typeof useNavigate> }) {
  const tags = parseTags(a.tags);
  const imgs = parseImages(a.images);
  const [showReview, setShowReview] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loaded, setLoaded] = useState(false);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const setBookmarks = useAppStore((s) => s.setBookmarks);
  const attractions = useAppStore((s) => s.attractions);
  const setAttractions = useAppStore((s) => s.setAttractions);

  const loadR = useCallback(() => {
    fetchReviews('attractions', a.id)
      .then((d) => setReviews(d.content || d || []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [a.id]);

  useEffect(() => { loadR(); }, [loadR]);

  // b.targetType 可能是 "attraction" 或 "attractions"（后端URL路径决定），统一匹配
  const hasWant = bookmarks.some(b => (b.targetType === 'attraction' || b.targetType === 'attractions') && b.targetId === a.id && b.type === 'want_to_go');
  const hasBeen = bookmarks.some(b => (b.targetType === 'attraction' || b.targetType === 'attractions') && b.targetId === a.id && b.type === 'been_there');

  const handleBeenThere = async () => {
    // 如果标记了"想去"，先取消
    if (hasWant) {
      await toggleBookmark('attractions', a.id, 'want_to_go');
    }
    await toggleBookmark('attractions', a.id, 'been_there');
    // 即时更新 store 中的计数
    setAttractions(attractions.map(item => item.id === a.id ? {
      ...item,
      wantToGoCount: hasWant ? Math.max(0, item.wantToGoCount - 1) : item.wantToGoCount,
      checkinCount: item.checkinCount + (hasBeen ? -1 : 1),
    } : item));
    fetchMyBookmarks().then(setBookmarks).catch(() => {});
  };

  return (
    <div>
      <div className="flex items-start gap-3">
        {imgs[0] && <img src={imgs[0]} alt={a.name} className="w-16 h-16 rounded-xl object-cover shrink-0 ring-1 ring-gray-200/50" />}
        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-lg font-bold text-nanjing-ink leading-snug">{a.name}</h3>
          <div className="flex items-center gap-2 mt-0.5 text-xs">
            <span className="w-[7px] h-[7px] rounded-full shrink-0" style={{ backgroundColor: CAT_MARKER_COLORS[a.category] || '#999' }} />
            <span className="text-nanjing-stone/60">{CATEGORY_NAMES_ZH[a.category]}</span>
            <span className="text-nanjing-stone/30">·</span>
            <Star size={11} className="text-amber-500 fill-amber-500" />
            <span className="font-medium text-amber-600">{a.ratingAvg?.toFixed(1) || '-'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] text-nanjing-stone/50">
            {a.address && <span className="flex items-center gap-0.5"><MapPin size={10} />{a.address}</span>}
            {a.ticketPrice && <span className="flex items-center gap-0.5"><Ticket size={10} />{a.ticketPrice}</span>}
            {a.openingHours && <span className="flex items-center gap-0.5"><Clock size={10} />{a.openingHours}</span>}
          </div>
        </div>
      </div>

      {a.description && <p className="mt-2.5 text-[13px] text-nanjing-ink/60 leading-relaxed line-clamp-3">{a.description}</p>}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {tags.slice(0, 5).map((t) => (
            <span key={t} className="px-2 py-0.5 text-[10px] bg-gray-100 text-nanjing-stone/50 rounded-full">{t}</span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
        {logged && (
          <>
            <ActBtn icon={<Heart size={12} />} label="想去" n={a.wantToGoCount} color="pink" active={hasWant} onClick={async () => {
              await toggleBookmark('attractions', a.id, 'want_to_go');
              setAttractions(attractions.map(item => item.id === a.id ? { ...item, wantToGoCount: item.wantToGoCount + (hasWant ? -1 : 1) } : item));
              fetchMyBookmarks().then(setBookmarks).catch(() => {});
            }} />
            <ActBtn icon={<CheckCircle size={12} />} label="去过" n={a.checkinCount} color="green" active={hasBeen} onClick={handleBeenThere} />
            <button onClick={() => setShowReview(true)} className="flex items-center gap-1 px-2.5 py-1.5 text-[12px] rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors duration-150 cursor-pointer">
              <Pencil size={12} /> 评价
            </button>
          </>
        )}
        <button onClick={() => nav(`/attraction/${a.id}`)} className="flex items-center gap-1 px-2.5 py-1.5 text-[12px] rounded-lg bg-gray-100 text-nanjing-stone/50 hover:bg-gray-200 transition-colors duration-150 cursor-pointer ml-auto">
          <ExternalLink size={12} /> 详情
        </button>
      </div>

      {loaded && reviews.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-[11px] font-medium text-nanjing-stone/50 mb-2">评价 ({reviews.length})</p>
          <div className="space-y-2 max-h-[120px] overflow-y-auto">
            {reviews.slice(0, 3).map((r) => (
              <div key={r.id} className="text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-nanjing-ink/70">{r.nickname}</span>
                  <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={9} className={i < r.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'} />)}</div>
                  <span className="text-nanjing-stone/30 ml-auto">{r.createdAt?.slice(0, 10)}</span>
                </div>
                <p className="text-nanjing-ink/50 mt-0.5 line-clamp-2">{r.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <ReviewDialog targetType="attractions" targetId={a.id} targetName={a.name} isOpen={showReview} onClose={() => setShowReview(false)} onSubmitted={loadR} />
    </div>
  );
}

/* ---- 餐厅 ---- */
function ResContent({ data: r, logged, nav }: { data: Restaurant; logged: boolean; nav: ReturnType<typeof useNavigate> }) {
  const tags = parseTags(r.tags);
  const sigs = parseSignature(r.signature);
  const imgs = parseImages(r.images);
  const [showReview, setShowReview] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loaded, setLoaded] = useState(false);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const setBookmarks = useAppStore((s) => s.setBookmarks);
  const restaurants = useAppStore((s) => s.restaurants);
  const setRestaurants = useAppStore((s) => s.setRestaurants);

  const loadR = useCallback(() => {
    fetchReviews('restaurants', r.id)
      .then((d) => setReviews(d.content || d || []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [r.id]);

  useEffect(() => { loadR(); }, [loadR]);

  // b.targetType 可能是 "restaurant" 或 "restaurants"（后端URL路径决定），统一匹配
  const hasWant = bookmarks.some(b => (b.targetType === 'restaurant' || b.targetType === 'restaurants') && b.targetId === r.id && b.type === 'want_to_go');
  const hasBeen = bookmarks.some(b => (b.targetType === 'restaurant' || b.targetType === 'restaurants') && b.targetId === r.id && b.type === 'been_there');

  const handleBeenThere = async () => {
    // 如果标记了"想吃"，先取消
    if (hasWant) {
      await toggleBookmark('restaurants', r.id, 'want_to_go');
    }
    await toggleBookmark('restaurants', r.id, 'been_there');
    // 即时更新 store 中的计数
    setRestaurants(restaurants.map(item => item.id === r.id ? {
      ...item,
      wantToGoCount: hasWant ? Math.max(0, item.wantToGoCount - 1) : item.wantToGoCount,
      checkinCount: item.checkinCount + (hasBeen ? -1 : 1),
    } : item));
    fetchMyBookmarks().then(setBookmarks).catch(() => {});
  };

  return (
    <div>
      <div className="flex items-start gap-3">
        {imgs[0] && <img src={imgs[0]} alt={r.name} className="w-16 h-16 rounded-xl object-cover shrink-0 ring-1 ring-gray-200/50" />}
        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-lg font-bold text-nanjing-ink leading-snug">{r.name}</h3>
          <div className="flex items-center gap-2 mt-0.5 text-xs">
            <span className="w-[7px] h-[7px] rounded-full shrink-0" style={{ backgroundColor: CAT_MARKER_COLORS[r.category] || '#e74c3c' }} />
            <span className="text-nanjing-stone/60">{CATEGORY_NAMES_ZH[r.category]}</span>
            <span className="text-nanjing-stone/30">·</span>
            <Star size={11} className="text-amber-500 fill-amber-500" />
            <span className="font-medium text-amber-600">{r.ratingAvg?.toFixed(1) || '-'}</span>
            {r.avgPrice && <><span className="text-nanjing-stone/30">·</span><span className="text-nanjing-stone/60">{r.avgPrice}</span></>}
          </div>
          <div className="text-[11px] text-nanjing-stone/50 mt-0.5">
            {r.address && <span className="flex items-center gap-0.5"><MapPin size={10} />{r.address}</span>}
          </div>
        </div>
      </div>

      {r.description && <p className="mt-2.5 text-[13px] text-nanjing-ink/60 leading-relaxed line-clamp-2">{r.description}</p>}

      {sigs.length > 0 && (
        <div className="mt-2 flex items-center gap-1 text-xs">
          <span className="text-nanjing-stone/40 shrink-0">招牌</span>
          {sigs.slice(0, 4).map((s) => (
            <span key={s} className="px-1.5 py-0.5 bg-nanjing-gold/10 text-nanjing-gold/80 rounded text-[10px] font-medium">{s}</span>
          ))}
        </div>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {tags.slice(0, 5).map((t) => (
            <span key={t} className="px-2 py-0.5 text-[10px] bg-gray-100 text-nanjing-stone/50 rounded-full">{t}</span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
        {logged && (
          <>
            <ActBtn icon={<Heart size={12} />} label="想吃" n={r.wantToGoCount} color="pink" active={hasWant} onClick={async () => {
              await toggleBookmark('restaurants', r.id, 'want_to_go');
              setRestaurants(restaurants.map(item => item.id === r.id ? { ...item, wantToGoCount: item.wantToGoCount + (hasWant ? -1 : 1) } : item));
              fetchMyBookmarks().then(setBookmarks).catch(() => {});
            }} />
            <ActBtn icon={<CheckCircle size={12} />} label="吃过" n={r.checkinCount} color="green" active={hasBeen} onClick={handleBeenThere} />
            <button onClick={() => setShowReview(true)} className="flex items-center gap-1 px-2.5 py-1.5 text-[12px] rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors duration-150 cursor-pointer">
              <Pencil size={12} /> 评价
            </button>
          </>
        )}
        <button onClick={() => nav(`/restaurant/${r.id}`)} className="flex items-center gap-1 px-2.5 py-1.5 text-[12px] rounded-lg bg-gray-100 text-nanjing-stone/50 hover:bg-gray-200 transition-colors duration-150 cursor-pointer ml-auto">
          <ExternalLink size={12} /> 详情
        </button>
      </div>

      {loaded && reviews.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-[11px] font-medium text-nanjing-stone/50 mb-2">评价 ({reviews.length})</p>
          <div className="space-y-2 max-h-[120px] overflow-y-auto">
            {reviews.slice(0, 3).map((rv) => (
              <div key={rv.id} className="text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-nanjing-ink/70">{rv.nickname}</span>
                  <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={9} className={i < rv.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'} />)}</div>
                  <span className="text-nanjing-stone/30 ml-auto">{rv.createdAt?.slice(0, 10)}</span>
                </div>
                <p className="text-nanjing-ink/50 mt-0.5 line-clamp-2">{rv.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <ReviewDialog targetType="restaurants" targetId={r.id} targetName={r.name} isOpen={showReview} onClose={() => setShowReview(false)} onSubmitted={loadR} />
    </div>
  );
}

/* ---- 街道 ---- */
function StreetContent({ data: s }: { data: Street }) {
  return (
    <div>
      <h3 className="font-serif text-lg font-bold text-nanjing-ink leading-snug">{s.name}</h3>
      <div className="flex items-center gap-2 mt-0.5 text-xs text-nanjing-stone/50">
        <span>{s.type === 'historic-district' ? '历史街区' : s.type === 'area' ? '区域' : '街道'}</span>
        {s.area && <><span className="text-nanjing-stone/30">·</span><span>{s.area}</span></>}
      </div>
      {s.history.length > 0 && (
        <div className="mt-3 space-y-1.5">
          <p className="text-[11px] font-medium text-nanjing-stone/50">历史时间轴</p>
          {s.history.map((p) => (
            <div key={p.id} className="text-xs pl-3 border-l-2 border-nanjing-gold/30">
              <span className="font-medium text-nanjing-ink">{p.era}</span>
              {p.startYear && <span className="text-nanjing-stone/40"> ({p.startYear}{p.endYear ? `-${p.endYear}` : '至今'})</span>}
              <span className="text-nanjing-stone/30"> — </span>
              <span className="text-nanjing-ink/50">{p.summary}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---- 路线 ---- */
function RouteContent({ data: r }: { data: Route }) {
  const select = useAppStore((s) => s.selectItem);
  return (
    <div>
      <h3 className="font-serif text-lg font-bold text-nanjing-ink leading-snug">{r.name}</h3>
      <div className="flex items-center gap-3 mt-0.5 text-xs text-nanjing-stone/50">
        {r.totalDistance && <span>{r.totalDistance}</span>}
        {r.estimatedHours && <span>{r.estimatedHours}</span>}
        <span>{r.likesCount} 喜欢</span>
      </div>
      {r.description && <p className="mt-1.5 text-[13px] text-nanjing-ink/60">{r.description}</p>}
      {r.waypoints.length > 0 && (
        <div className="mt-2.5 space-y-1">
          {r.waypoints.map((wp, i) => (
            <button
              key={wp.sortOrder}
              onClick={() => select(wp.targetType, wp.targetId)}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-gray-50 cursor-pointer text-xs transition-colors duration-150 w-full text-left"
            >
              <span className="w-5 h-5 rounded-full bg-nanjing-gold/10 text-nanjing-gold flex items-center justify-center text-[10px] font-bold">{i + 1}</span>
              <span className="font-medium text-nanjing-ink/70">{wp.name}</span>
              {wp.rating && <span className="ml-auto text-amber-500 text-[11px]">{wp.rating.toFixed(1)}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---- 通用操作按钮 ---- */
function ActBtn({ icon, label, n, color, onClick, active }: { icon: React.ReactNode; label: string; n: number; color: 'pink' | 'green'; onClick: () => void; active?: boolean }) {
  const base = color === 'pink'
    ? (active ? 'bg-pink-100 text-pink-700 ring-1 ring-pink-300' : 'bg-pink-50 text-pink-600 hover:bg-pink-100')
    : (active ? 'bg-green-100 text-green-700 ring-1 ring-green-300' : 'bg-green-50 text-green-600 hover:bg-green-100');
  return (
    <button
      onClick={() => { if (!active) onClick(); }}
      className={`flex items-center gap-1 px-2.5 py-1.5 text-[12px] rounded-lg transition-colors duration-150 ${active ? '' : 'cursor-pointer'} ${base}`}
      title={active ? '已标记' : undefined}
    >
      {icon} {label} ({n})
    </button>
  );
}
