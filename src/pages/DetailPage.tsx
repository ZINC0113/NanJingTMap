import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Attraction, Restaurant, Street, Route } from '@/types';
import { parseTags, parseImages, parseSignature } from '@/types';
import { CATEGORY_NAMES_ZH, CAT_ICONS, CAT_MARKER_COLORS } from '@/utils/constants';
import { fetchAttraction, fetchRestaurant, fetchStreet, fetchRoute, toggleBookmark } from '@/api';
import { useAppStore } from '@/store/appStore';
import { Star, MapPin, Clock, Ticket, ArrowLeft, Heart, CheckCircle, ExternalLink } from 'lucide-react';

type DetailType = 'attraction' | 'restaurant' | 'street' | 'route';

export default function DetailPage({ type }: { type: DetailType }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isLoggedIn = useAppStore((s) => s.isLoggedIn);
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const numId = Number(id);
    const fetchers: Record<DetailType, () => Promise<unknown>> = {
      attraction: () => fetchAttraction(numId),
      restaurant: () => fetchRestaurant(numId),
      street: () => fetchStreet(numId),
      route: () => fetchRoute(numId),
    };
    fetchers[type]().then(setData).catch(console.error).finally(() => setLoading(false));
  }, [type, id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-nanjing-cream">
        <div className="text-center text-nanjing-stone/60">
          <div className="w-8 h-8 border-2 border-nanjing-stone/20 border-t-nanjing-gold rounded-full animate-spin mx-auto mb-3" />
          <span className="text-sm">加载中...</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-nanjing-cream">
        <p className="text-nanjing-stone/60">未找到数据</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-nanjing-cream">
      <div className="max-w-3xl mx-auto px-4 py-6 animate-fade-in">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-nanjing-stone hover:text-nanjing-ink mb-5 transition-colors"
        >
          <ArrowLeft size={15} /> 返回
        </button>

        {type === 'attraction' && <AttractionDetail data={data as Attraction} isLoggedIn={isLoggedIn} />}
        {type === 'restaurant' && <RestaurantDetail data={data as Restaurant} isLoggedIn={isLoggedIn} />}
        {type === 'street' && <StreetDetail data={data as Street} />}
        {type === 'route' && <RouteDetail data={data as Route} />}
      </div>
    </div>
  );
}

/* ================================================================
   景点详情
   ================================================================ */
function AttractionDetail({ data: a, isLoggedIn }: { data: Attraction; isLoggedIn: boolean }) {
  const tags = parseTags(a.tags);
  const imgs = parseImages(a.images);

  return (
    <article className="bg-white rounded-2xl shadow-sm overflow-hidden ring-1 ring-gray-200/40">
      {imgs[0] && (
        <img src={imgs[0]} alt={a.name} className="w-full h-64 object-cover" />
      )}
      <div className="p-6">
        <h1 className="font-serif text-2xl font-bold text-nanjing-ink leading-snug">
          <span className="mr-2">{CAT_ICONS[a.category] || '🏛️'}</span>{a.name}
        </h1>
        {a.nameEn && <p className="text-sm text-nanjing-stone/60 mt-0.5">{a.nameEn}</p>}

        <div className="flex items-center gap-2 mt-2 text-sm text-nanjing-stone">
          <Star size={14} className="text-amber-500 fill-amber-500" />
          <span className="text-amber-600 font-medium">{a.ratingAvg?.toFixed(1) || '-'}</span>
          <span>·</span>
          <span>{CATEGORY_NAMES_ZH[a.category]}</span>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-nanjing-stone/70">
          {a.address && <span className="flex items-center gap-1"><MapPin size={12} /> {a.address}</span>}
          {a.ticketPrice && <span className="flex items-center gap-1"><Ticket size={12} /> {a.ticketPrice}</span>}
          {a.openingHours && <span className="flex items-center gap-1"><Clock size={12} /> {a.openingHours}</span>}
          {a.bestSeason && <span>🌸 {a.bestSeason}</span>}
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {tags.map((t) => (
              <span key={t} className="px-2 py-0.5 text-xs bg-gray-100 text-nanjing-stone rounded-full">{t}</span>
            ))}
          </div>
        )}

        <div className="mt-4 text-nanjing-ink/80 leading-relaxed whitespace-pre-wrap">{a.description}</div>
        {a.detail && (
          <div className="mt-3 text-nanjing-ink/70 leading-relaxed whitespace-pre-wrap">{a.detail}</div>
        )}

        {isLoggedIn && (
          <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100">
            <button
              onClick={() => toggleBookmark('attractions', a.id, 'want_to_go')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 transition-colors text-sm"
            >
              <Heart size={14} /> 想去 ({a.wantToGoCount})
            </button>
            <button
              onClick={() => toggleBookmark('attractions', a.id, 'been_there')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 transition-colors text-sm"
            >
              <CheckCircle size={14} /> 去过 ({a.checkinCount})
            </button>
          </div>
        )}

        {a.source && (
          <a
            href={a.source}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-3 text-xs text-nanjing-stone/50 hover:text-nanjing-stone transition-colors"
          >
            <ExternalLink size={10} /> 数据来源
          </a>
        )}
      </div>
    </article>
  );
}

/* ================================================================
   美食详情
   ================================================================ */
function RestaurantDetail({ data: r, isLoggedIn }: { data: Restaurant; isLoggedIn: boolean }) {
  const tags = parseTags(r.tags);
  const sigs = parseSignature(r.signature);
  const imgs = parseImages(r.images);

  return (
    <article className="bg-white rounded-2xl shadow-sm overflow-hidden ring-1 ring-gray-200/40">
      {imgs[0] && (
        <img src={imgs[0]} alt={r.name} className="w-full h-64 object-cover" />
      )}
      <div className="p-6">
        <h1 className="font-serif text-2xl font-bold text-nanjing-ink leading-snug">
          <span className="mr-2">{CAT_ICONS[r.category] || '🍜'}</span>{r.name}
        </h1>

        <div className="flex items-center gap-2 mt-1 text-sm text-nanjing-stone">
          <Star size={14} className="text-amber-500 fill-amber-500" />
          <span className="text-amber-600 font-medium">{r.ratingAvg?.toFixed(1) || '-'}</span>
          <span>·</span>
          <span>{CATEGORY_NAMES_ZH[r.category]}</span>
          <span>·</span>
          <span>{r.avgPrice}</span>
        </div>

        <div className="text-sm text-nanjing-stone/70 mt-1 space-y-0.5">
          {r.address && <span className="flex items-center gap-1"><MapPin size={12} /> {r.address}</span>}
          {r.openingHours && <span className="flex items-center gap-1"><Clock size={12} /> {r.openingHours}</span>}
        </div>

        {sigs.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 items-center">
            <span className="text-xs text-nanjing-stone">🍽️ 招牌：</span>
            {sigs.map((s) => (
              <span key={s} className="px-2 py-0.5 text-xs bg-nanjing-gold/10 text-nanjing-gold/90 rounded-full font-medium">{s}</span>
            ))}
          </div>
        )}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {tags.map((t) => (
              <span key={t} className="px-2 py-0.5 text-xs bg-gray-100 text-nanjing-stone rounded-full">{t}</span>
            ))}
          </div>
        )}

        <p className="mt-3 text-nanjing-ink/80 leading-relaxed">{r.description}</p>

        {r.sources.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium text-nanjing-stone">📊 多平台评价</p>
            {r.sources.map((src) => (
              <div key={src.platform} className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-lg text-xs border border-gray-100">
                <span className="font-medium text-nanjing-ink/80">{{ dianping: '大众点评', xiaohongshu: '小红书', douyin: '抖音' }[src.platform]}</span>
                {src.platformRating && <span className="text-amber-500">⭐{src.platformRating}</span>}
                {src.hotNote && <span className="text-nanjing-stone/70">「{src.hotNote}」</span>}
                {src.hotNoteLikes && <span className="text-nanjing-stone/50 ml-auto">👍{src.hotNoteLikes}</span>}
              </div>
            ))}
          </div>
        )}

        {isLoggedIn && (
          <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100">
            <button
              onClick={() => toggleBookmark('restaurants', r.id, 'want_to_go')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 transition-colors text-sm"
            >
              <Heart size={14} /> 想吃 ({r.wantToGoCount})
            </button>
            <button
              onClick={() => toggleBookmark('restaurants', r.id, 'been_there')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 transition-colors text-sm"
            >
              <CheckCircle size={14} /> 吃过 ({r.checkinCount})
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

/* ================================================================
   街道详情
   ================================================================ */
function StreetDetail({ data: s }: { data: Street }) {
  return (
    <article className="bg-white rounded-2xl shadow-sm overflow-hidden p-6 ring-1 ring-gray-200/40">
      <h1 className="font-serif text-2xl font-bold text-nanjing-ink leading-snug">
        <span className="mr-2">📜</span>{s.name}
      </h1>
      <p className="text-sm text-nanjing-stone mt-1">
        {s.type === 'historic-district' ? '历史街区' : s.type === 'area' ? '区域' : '街道'}
        {s.area && <> · {s.area}</>}
        {s.population && <> · {s.population}</>}
      </p>

      {s.history.length > 0 && (
        <div className="mt-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-nanjing-ink border-l-[3px] border-l-nanjing-gold pl-3">
            📜 历史沿革
          </h2>
          {s.history.map((p) => (
            <div key={p.id} className="pl-4 border-l-2 border-nanjing-gold/20">
              <h3 className="text-sm font-bold text-nanjing-ink">
                {p.era}{p.startYear ? ` (${p.startYear}${p.endYear ? ` - ${p.endYear}` : ' 至今'})` : ''}
              </h3>
              <p className="text-sm text-nanjing-ink/60 mt-0.5">{p.summary}</p>
              {p.events.map((e) => (
                <div key={e.id} className="mt-2 ml-3 pl-3 border-l border-nanjing-gold/15">
                  <p className="text-xs font-medium text-nanjing-ink/80">{e.yearLabel} · {e.title}</p>
                  <p className="text-xs text-nanjing-stone/70 mt-0.5">{e.description}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {s.landmarks.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <h3 className="text-sm font-medium text-nanjing-stone mb-2">📍 关联地标</h3>
          <div className="flex flex-wrap gap-2">
            {s.landmarks.map((lm) => (
              <span key={`${lm.targetType}-${lm.targetId}`} className="px-3 py-1 text-sm bg-gray-100 text-nanjing-stone rounded-lg">
                {lm.targetType === 'attraction' ? '🏛' : '🍜'} {lm.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

/* ================================================================
   路线详情
   ================================================================ */
function RouteDetail({ data: r }: { data: Route }) {
  const tags = parseTags(r.tags);

  return (
    <article className="bg-white rounded-2xl shadow-sm overflow-hidden p-6 ring-1 ring-gray-200/40">
      <h1 className="font-serif text-2xl font-bold text-nanjing-ink leading-snug">
        <span className="mr-2">🛤️</span>{r.name}
      </h1>
      <div className="flex items-center gap-3 mt-1 text-sm text-nanjing-stone">
        {r.totalDistance && <span>📏 {r.totalDistance}</span>}
        {r.estimatedHours && <span>⏱ {r.estimatedHours}</span>}
        <span>❤ {r.likesCount}</span>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {tags.map((t) => (
            <span key={t} className="px-2 py-0.5 text-xs bg-gray-100 text-nanjing-stone rounded-full">{t}</span>
          ))}
        </div>
      )}

      <p className="mt-4 text-nanjing-ink/80 leading-relaxed">{r.description}</p>

      {r.waypoints.length > 0 && (
        <div className="mt-6">
          <h2 className="font-serif text-lg font-bold text-nanjing-ink border-l-[3px] border-l-nanjing-gold pl-3 mb-3">
            📍 途经点
          </h2>
          <div className="space-y-1">
            {r.waypoints.map((wp, i) => (
              <div key={wp.sortOrder} className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-xl text-sm border border-gray-100">
                <span className="w-6 h-6 rounded-full bg-nanjing-gold/15 text-nanjing-gold flex items-center justify-center text-xs font-bold shrink-0">
                  {i + 1}
                </span>
                <span>{wp.targetType === 'attraction' ? '🏛' : '🍜'}</span>
                <span className="font-medium text-nanjing-ink/80">{wp.name}</span>
                {wp.rating && (
                  <span className="ml-auto text-amber-500">⭐{wp.rating.toFixed(1)}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
