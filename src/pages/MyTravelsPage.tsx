import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, UtensilsCrossed, Star, Heart, CheckCircle, Trash2,
  ChevronDown, Compass, Clock,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { fetchUserTravels, toggleBookmark, deleteReview, fetchAttractions, fetchRestaurants } from '@/api';
import { CATEGORY_NAMES_ZH, CAT_MARKER_COLORS } from '@/utils/constants';
import type { TravelsData, Review, Bookmark, Attraction, Restaurant } from '@/types';

export default function MyTravelsPage() {
  const [data, setData] = useState<TravelsData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const refresh = useCallback(async () => {
    try { setData(await fetchUserTravels()); } catch { /* ok */ }
  }, []);

  useEffect(() => {
    (async () => {
      try { setData(await fetchUserTravels()); } catch { /* ok */ }
      setLoading(false);
    })();
  }, []);

  const attractions = useAppStore((s) => s.attractions);
  const restaurants = useAppStore((s) => s.restaurants);
  const setAttractions = useAppStore((s) => s.setAttractions);
  const setRestaurants = useAppStore((s) => s.setRestaurants);

  // 如果 store 中没有 POI 数据（从非地图页直接进入），主动拉取
  useEffect(() => {
    if (attractions.length === 0) fetchAttractions().then(setAttractions).catch(() => {});
    if (restaurants.length === 0) fetchRestaurants().then(setRestaurants).catch(() => {});
    // 只在 mount 时检查一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 构建 POI 信息映射
  // 注意：后端存储的 targetType 可能是复数形式（"attractions"/"restaurants"），
  // 这里同时建单数和复数 key 确保匹配
  const poiMap = useMemo(() => {
    const map: Record<string, { name: string; category: string; district?: string }> = {};
    attractions.forEach((a: Attraction) => {
      const info = { name: a.name, category: a.category, district: a.district };
      map[`attraction:${a.id}`] = info;
      map[`attractions:${a.id}`] = info;
    });
    restaurants.forEach((r: Restaurant) => {
      const info = { name: r.name, category: r.category, district: r.district };
      map[`restaurant:${r.id}`] = info;
      map[`restaurants:${r.id}`] = info;
    });
    return map;
  }, [attractions, restaurants]);

  const getPoi = (b: Bookmark) => poiMap[`${b.targetType}:${b.targetId}`];
  // targetType 可能是 "attraction"/"attractions" 或 "restaurant"/"restaurants"，统一判断
  const isAttractionType = (t: string) => t === 'attraction' || t === 'attractions';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-nanjing-cream">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-2 border-nanjing-gold/20 border-t-nanjing-gold animate-spin mx-auto mb-4" />
          <span className="text-sm text-nanjing-stone/50 tracking-wider">加载旅行记忆…</span>
        </div>
      </div>
    );
  }

  const profile = data?.profile;
  const checkins: Bookmark[] = data?.checkins || [];
  const wantToGo: Bookmark[] = data?.wantToGo || [];
  const reviews: Review[] = data?.reviews || [];

  const handleToggleBookmark = async (b: Bookmark) => {
    await toggleBookmark(b.targetType, b.targetId, b.type).catch(() => {});
    refresh();
  };

  const handleDeleteReview = async (r: Review) => {
    await deleteReview(r.id).catch(() => {});
    refresh();
  };

  return (
    <div className="min-h-screen bg-nanjing-cream">
      <div className="max-w-xl mx-auto px-5 py-8 animate-fade-in">

        {/* ====== 返回 ====== */}
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-sm text-nanjing-stone/60 hover:text-nanjing-ink transition-colors mb-8 group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          返回地图
        </button>

        {/* ====== 头像 + 欢迎 ====== */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-nanjing-red/10 to-nanjing-gold/20 flex items-center justify-center text-2xl shadow-sm ring-1 ring-nanjing-gold/20">
              {profile?.avatar
                ? <img src={profile.avatar} alt="" className="w-full h-full rounded-2xl object-cover" />
                : <Compass size={24} className="text-nanjing-gold/60" />
              }
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-nanjing-ink tracking-tight">
                {profile?.nickname || '旅行者'}
              </h1>
              <p className="text-xs text-nanjing-stone/50 mt-0.5 flex items-center gap-1">
                <Clock size={10} />
                {profile?.createdAt ? `${profile.createdAt.slice(0, 7)} 加入` : '金陵寻迹'}
              </p>
            </div>
          </div>
        </div>

        {/* ====== 统计数字 ====== */}
        <div className="grid grid-cols-4 gap-2 mb-10">
          <StatBadge icon={<MapPin size={15} />} label="足迹" value={profile?.attractionsVisited || 0} />
          <StatBadge icon={<UtensilsCrossed size={15} />} label="美食" value={profile?.restaurantsVisited || 0} />
          <StatBadge icon={<Heart size={15} />} label="想去" value={profile?.favorites || 0} />
          <StatBadge icon={<Star size={15} />} label="评价" value={profile?.reviews || 0} />
        </div>

        {/* ====== 列表区域 ====== */}
        <div className="space-y-6">
          <SectionBlock
            icon={<Heart size={16} className="text-rose-500" />}
            title="想去的地方"
            count={wantToGo.length}
            emptyHint="在地图上发现心仪地点，标记想去"
          >
            {wantToGo.map((b) => {
              const poi = getPoi(b);
              return (
                <BookmarkRow
                  key={`want-${b.id}`}
                  isAttraction={isAttractionType(b.targetType)}
                  name={poi?.name || `#${b.targetId}`}
                  category={poi?.category}
                  district={poi?.district}
                  date={b.createdAt?.slice(0, 10)}
                  onDelete={() => handleToggleBookmark(b)}
                />
              );
            })}
          </SectionBlock>

          <SectionBlock
            icon={<CheckCircle size={16} className="text-emerald-600" />}
            title="已经去过"
            count={checkins.length}
            emptyHint="标记去过的地点，记录你的金陵足迹"
          >
            {checkins.map((b) => {
              const poi = getPoi(b);
              return (
                <BookmarkRow
                  key={`check-${b.id}`}
                  isAttraction={isAttractionType(b.targetType)}
                  name={poi?.name || `#${b.targetId}`}
                  category={poi?.category}
                  district={poi?.district}
                  date={b.createdAt?.slice(0, 10)}
                  onDelete={() => handleToggleBookmark(b)}
                />
              );
            })}
          </SectionBlock>

          <SectionBlock
            icon={<Star size={16} className="text-amber-500" />}
            title="我的评价"
            count={reviews.length}
            emptyHint="写下你的体验，分享给其他旅行者"
          >
            {reviews.map((r) => (
              <ReviewRow
                key={`rev-${r.id}`}
                isAttraction={isAttractionType(r.targetType)}
                rating={r.rating}
                content={r.content}
                date={r.createdAt?.slice(0, 10)}
                onDelete={() => handleDeleteReview(r)}
              />
            ))}
          </SectionBlock>
        </div>

        {/* ====== 空状态 ====== */}
        {wantToGo.length === 0 && checkins.length === 0 && reviews.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-nanjing-gold/5 flex items-center justify-center">
              <Compass size={32} className="text-nanjing-gold/30" />
            </div>
            <p className="font-serif text-lg text-nanjing-ink/40 mb-2">尚未开始探索</p>
            <p className="text-sm text-nanjing-stone/40 max-w-xs mx-auto leading-relaxed">
              在地图上点击标记，收藏心仪的地点，开启你的金陵之旅
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white ring-1 ring-nanjing-gold/20 text-sm text-nanjing-ink/60 hover:text-nanjing-red hover:ring-nanjing-red/20 transition-all duration-300 cursor-pointer"
            >
              <Compass size={14} />
              去探索
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================================================================
   统计徽章
   ================================================================ */
function StatBadge({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-1 py-2.5 px-1 rounded-2xl bg-white/60 ring-1 ring-gray-200/30">
      <span className="text-nanjing-stone/40">{icon}</span>
      <span className="text-xl font-bold text-nanjing-ink leading-none tabular-nums">{value}</span>
      <span className="text-[10px] text-nanjing-stone/40 tracking-wide">{label}</span>
    </div>
  );
}

/* ================================================================
   折叠区块
   ================================================================ */
function SectionBlock({
  icon, title, count, emptyHint, children,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
  emptyHint: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 py-2 cursor-pointer group"
      >
        <span className="shrink-0">{icon}</span>
        <span className="font-serif text-sm font-semibold text-nanjing-ink/80 tracking-wide">{title}</span>
        <span className="text-xs text-nanjing-stone/30 tabular-nums">{count}</span>
        <span className="flex-1" />
        <ChevronDown
          size={14}
          className={`text-nanjing-stone/30 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="mt-2 space-y-1.5">
          {count > 0
            ? children
            : (
              <div className="px-4 py-6 text-center rounded-2xl bg-white/40 ring-1 ring-gray-200/20">
                <p className="text-xs text-nanjing-stone/40">{emptyHint}</p>
              </div>
            )}
        </div>
      )}
    </div>
  );
}

/* ================================================================
   书签行
   ================================================================ */
function BookmarkRow({
  isAttraction, name, category, district, date, onDelete,
}: {
  isAttraction: boolean;
  name: string;
  category?: string;
  district?: string;
  date?: string;
  onDelete: () => void;
}) {
  const catColor = category ? CAT_MARKER_COLORS[category] || '#999' : '#999';
  const catName = category ? CATEGORY_NAMES_ZH[category] || category : '';
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-white/70 rounded-2xl ring-1 ring-gray-200/20 hover:ring-nanjing-gold/15 hover:bg-white transition-all duration-200 group">
      <span className="text-lg shrink-0">{isAttraction ? '🏛' : '🍜'}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-nanjing-ink/80 truncate">{name}</span>
          {catName && (
            <span
              className="shrink-0 px-1.5 py-[2px] rounded-full text-[9px] text-white/90"
              style={{ backgroundColor: catColor }}
            >
              {catName}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          {district && <span className="text-[10px] text-nanjing-stone/40">{district}</span>}
          {date && (
            <>
              {district && <span className="text-nanjing-stone/20">·</span>}
              <span className="text-[10px] text-nanjing-stone/30">{date}</span>
            </>
          )}
        </div>
      </div>
      <button
        onClick={onDelete}
        className="p-1.5 rounded-lg text-nanjing-stone/20 hover:text-rose-500 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer shrink-0"
        title="移除"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}

/* ================================================================
   评价行
   ================================================================ */
function ReviewRow({
  isAttraction, rating, content, date, onDelete,
}: {
  isAttraction: boolean;
  rating: number;
  content: string;
  date?: string;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 bg-white/70 rounded-2xl ring-1 ring-gray-200/20 hover:ring-nanjing-gold/15 hover:bg-white transition-all duration-200 group">
      <span className="text-lg shrink-0 mt-0.5">{isAttraction ? '🏛' : '🍜'}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={10}
              className={i < rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}
            />
          ))}
        </div>
        <p className="text-xs text-nanjing-ink/60 leading-relaxed line-clamp-2">{content}</p>
        {date && <p className="text-[10px] text-nanjing-stone/30 mt-1">{date}</p>}
      </div>
      <button
        onClick={onDelete}
        className="p-1.5 rounded-lg text-nanjing-stone/20 hover:text-rose-500 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer shrink-0"
        title="删除"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}
