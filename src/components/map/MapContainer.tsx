import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { LocateFixed, Layers, Loader2 } from 'lucide-react';
import type { Attraction, Restaurant, Route, Bookmark } from '@/types';
import {
  AMAP_KEY, AMAP_VERSION, NANJING_CENTER,
  MAP_STYLE, MAP_FEATURES, MAP_VIEW_MODE, MAP_ZOOM,
  CAT_MARKER_COLORS, CAT_ICONS, CATEGORY_NAMES_ZH,
} from '@/utils/constants';

/* ---- SDK 加载 ---- */
let sdk: typeof AMap | null = null;
let sdkLoading: Promise<typeof AMap> | null = null;

function getSdk(): Promise<typeof AMap> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const win = window as any;
  // HMR 安全：SDK 已随旧 script 标签加载
  if (win.AMap) { sdk = win.AMap; return Promise.resolve(sdk); }
  if (sdk) return Promise.resolve(sdk);
  if (sdkLoading) return sdkLoading;

  sdkLoading = new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = `https://webapi.amap.com/maps?v=${AMAP_VERSION}&key=${AMAP_KEY}`;
    el.onload = () => {
      let n = 0;
      const wait = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const a = (window as any).AMap;
        if (a) { sdk = a; resolve(a); }
        else if (++n < 60) setTimeout(wait, 100);
        else reject(new Error('AMap SDK 超时'));
      };
      wait();
    };
    el.onerror = () => reject(new Error('AMap SDK 网络错误'));
    document.head.appendChild(el);
  });
  return sdkLoading;
}

/* ---- 标记 HTML ---- */
function dotHtml(color: string, icon: string, sz: number) {
  return `<div style="width:${sz}px;height:${sz}px;display:flex;align-items:center;justify-content:center;background:${color};border-radius:50%;color:#fff;font-size:${Math.round(sz * .54)}px;box-shadow:0 2px 6px rgba(0,0,0,.3);border:2px solid #fff;cursor:pointer;">${icon}</div>`;
}

export default function MapContainer() {
  const domRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<AMap.Map | null>(null);

  // 各图层
  const attRef = useRef<AMap.Marker[]>([]);
  const resRef = useRef<AMap.Marker[]>([]);
  const routeRef = useRef<Array<AMap.Polyline | AMap.Marker>>([]);
  const bmRef = useRef<AMap.Marker[]>([]);
  const lotRef = useRef<AMap.Marker[]>([]);
  const lotLineRef = useRef<AMap.Polyline[]>([]);
  const lotOriginRef = useRef<AMap.Marker | null>(null);

  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading');
  const [err, setErr] = useState<string | null>(null);
  const [legend, setLegend] = useState(false);

  const view = useAppStore((s) => s.mapView);
  const attractions = useAppStore((s) => s.attractions);
  const restaurants = useAppStore((s) => s.restaurants);
  const routes = useAppStore((s) => s.routes);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const dataLoading = useAppStore((s) => s.dataLoading);
  const lotteryMode = useAppStore((s) => s.lotteryMode);
  const lotteryItems = useAppStore((s) => s.lotteryItems);
  const lotteryLines = useAppStore((s) => s.lotteryLines);
  const lotteryOrigin = useAppStore((s) => s.lotteryOrigin);
  const select = useAppStore((s) => s.selectItem);
  const mCenter = useAppStore((s) => s.mapCenter);
  const mZoom = useAppStore((s) => s.mapZoom);
  const selId = useAppStore((s) => s.selectedId);
  const selType = useAppStore((s) => s.selectedType);
  const detail = useAppStore((s) => s.showDetail);

  /* ============================
     1. 初始化地图
     ============================ */
  useEffect(() => {
    if (!AMAP_KEY) { setErr('请配置 VITE_AMAP_KEY'); setPhase('error'); return; }
    let ok = true;

    getSdk()
      .then((amap) => {
        if (!ok || !domRef.current) return;
        mapRef.current = new amap.Map('amap-container', {
          center: NANJING_CENTER,
          zoom: MAP_ZOOM,
          mapStyle: MAP_STYLE,
          features: MAP_FEATURES as string[],
          viewMode: MAP_VIEW_MODE,
        });
        setPhase('ready');
      })
      .catch((e: unknown) => { if (ok) { setErr(String((e as Error).message || e)); setPhase('error'); } });

    return () => { ok = false; };
  }, []);

  /* ============================
     2. 景点图层 - 数据就绪时创建
     ============================ */
  useEffect(() => {
    const map = mapRef.current;
    if (!sdk || !map || phase !== 'ready' || attractions.length === 0) return;

    // 清旧标记
    attRef.current.forEach((m) => m.setMap(null));
    attRef.current = [];

    attractions.forEach((a: Attraction) => {
      const c = CAT_MARKER_COLORS[a.category] || '#999';
      const i = CAT_ICONS[a.category] || '📍';
      const m = new sdk!.Marker({
        position: [a.lng, a.lat],
        content: dotHtml(c, i, 22),
        offset: new sdk!.Pixel(-11, -11),
        zIndex: 200,
      });
      m.on('click', () => select('attraction', a.id));
      // 初始全部挂到地图上，之后由视图切换 effect 控制显隐
      m.setMap(map);
      attRef.current.push(m);
    });

    // 立即根据当前视图设显隐
    const show = view === 'overview' || view === 'attraction';
    if (!show) attRef.current.forEach((m) => m.setMap(null));

    return () => {
      attRef.current.forEach((m) => m.setMap(null));
      attRef.current = [];
    };
  }, [phase, attractions]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ============================
     3. 餐厅图层
     ============================ */
  useEffect(() => {
    const map = mapRef.current;
    if (!sdk || !map || phase !== 'ready' || restaurants.length === 0) return;

    resRef.current.forEach((m) => m.setMap(null));
    resRef.current = [];

    restaurants.forEach((r: Restaurant) => {
      const c = CAT_MARKER_COLORS[r.category] || '#e74c3c';
      const i = CAT_ICONS[r.category] || '🍜';
      const m = new sdk!.Marker({
        position: [r.lng, r.lat],
        content: dotHtml(c, i, 22),
        offset: new sdk!.Pixel(-11, -11),
        zIndex: 200,
      });
      m.on('click', () => select('restaurant', r.id));
      m.setMap(map);
      resRef.current.push(m);
    });

    const show = view === 'overview' || view === 'food';
    if (!show) resRef.current.forEach((m) => m.setMap(null));

    return () => {
      resRef.current.forEach((m) => m.setMap(null));
      resRef.current = [];
    };
  }, [phase, restaurants]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ============================
     4. 路线图层
     ============================ */
  useEffect(() => {
    const map = mapRef.current;
    if (!sdk || !map || phase !== 'ready') return;

    routeRef.current.forEach((o) => o.setMap(null));
    routeRef.current = [];

    if (routes.length === 0) return;

    routes.forEach((r: Route) => {
      if (!r.waypoints || r.waypoints.length < 2) return;
      const path = r.waypoints.map((wp) => [wp.lng, wp.lat] as [number, number]);
      const pl = new sdk!.Polyline({
        path, strokeColor: '#e74c3c', strokeWeight: 4,
        strokeOpacity: 0.7, lineJoin: 'round', showDir: true, zIndex: 100,
      });
      pl.setMap(map);
      pl.on('click', () => select('route', r.id));
      routeRef.current.push(pl);

      const mk = (lng: number, lat: number, color: string, ico: string) => {
        const p = new sdk!.Marker({
          position: [lng, lat],
          content: dotHtml(color, ico, 20),
          offset: new sdk!.Pixel(-10, -10),
          zIndex: 210,
        });
        p.on('click', () => select('route', r.id));
        p.setMap(map);
        routeRef.current.push(p);
      };
      const f = r.waypoints[0], l = r.waypoints[r.waypoints.length - 1];
      if (f) mk(f.lng, f.lat, '#16a34a', '▶');
      if (l) mk(l.lng, l.lat, '#dc2626', '⏹');
    });

    if (view !== 'route') routeRef.current.forEach((o) => o.setMap(null));

    return () => {
      routeRef.current.forEach((o) => o.setMap(null));
      routeRef.current = [];
    };
  }, [phase, routes]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ============================
     4.5. 想去标记 — 浮在普通 marker 上方
     ============================ */
  useEffect(() => {
    const map = mapRef.current;
    if (!sdk || !map || phase !== 'ready') return;

    bmRef.current.forEach((m) => m.setMap(null));
    bmRef.current = [];

    const wants = bookmarks.filter((b: Bookmark) => b.type === 'want_to_go');
    if (wants.length === 0) return;

    wants.forEach((b: Bookmark) => {
      let target: { lng: number; lat: number; name?: string } | undefined;
      if (b.targetType === 'attraction') target = attractions.find((a) => a.id === b.targetId);
      else if (b.targetType === 'restaurant') target = restaurants.find((r) => r.id === b.targetId);
      if (!target) return;

      const m = new sdk!.Marker({
        position: [target.lng, target.lat],
        content: `<div style="width:30px;height:30px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:50%;color:#ec4899;font-size:16px;box-shadow:0 3px 10px rgba(236,72,153,.4);border:2px solid #ec4899;cursor:pointer;animation:pulse 2s ease-in-out infinite;">❤️</div>`,
        offset: new sdk!.Pixel(-15, -40),
        zIndex: 300,
      });
      m.on('click', () => select(b.targetType, b.targetId));
      m.setMap(map);
      bmRef.current.push(m);
    });
  }, [phase, bookmarks, attractions, restaurants, select]);

  /* ============================
     5. 视图切换：只改 setMap
     ============================ */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // 抽签模式下隐藏所有常规标记
    if (lotteryMode) {
      attRef.current.forEach((m) => m.setMap(null));
      resRef.current.forEach((m) => m.setMap(null));
      routeRef.current.forEach((o) => o.setMap(null));
      return;
    }

    const showA = view === 'overview' || view === 'attraction';
    const showR = view === 'overview' || view === 'food';
    const showRt = view === 'route';

    attRef.current.forEach((m) => m.setMap(showA ? map : null));
    resRef.current.forEach((m) => m.setMap(showR ? map : null));
    routeRef.current.forEach((o) => o.setMap(showRt ? map : null));
  }, [view, lotteryMode]);

  /* ============================
     6. 飞行动画
     ============================ */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selId || !detail) return;

    let t: { lng: number; lat: number } | null = null;
    if (selType === 'attraction') t = attractions.find((x) => x.id === selId) ?? null;
    else if (selType === 'restaurant') t = restaurants.find((x) => x.id === selId) ?? null;
    else if (selType === 'route') t = routes.find((x) => x.id === selId)?.waypoints?.[0] ?? null;
    if (t) map.setZoomAndCenter(15, [t.lng, t.lat], false, 400);
  }, [selId, selType, detail, attractions, restaurants, routes]);

  /* ============================
     7. 抽签图层 — 黑色标记 + 连线
     ============================ */
  useEffect(() => {
    const map = mapRef.current;
    if (!sdk || !map || phase !== 'ready') return;

    // 清旧抽签图层
    lotRef.current.forEach((m) => m.setMap(null));
    lotRef.current = [];
    lotLineRef.current.forEach((l) => l.setMap(null));
    lotLineRef.current = [];
    if (lotOriginRef.current) { lotOriginRef.current.setMap(null); lotOriginRef.current = null; }

    // 绘制起点星标（无论是否在抽签模式，只要设了 origin 就显示）
    if (lotteryOrigin) {
      const star = new sdk!.Marker({
        position: [lotteryOrigin.lng, lotteryOrigin.lat],
        content: `<div style="width:34px;height:34px;display:flex;align-items:center;justify-content:center;background:#f59e0b;border-radius:50%;color:#fff;font-size:18px;box-shadow:0 4px 14px rgba(245,158,11,.45);border:2px solid #fff;cursor:pointer;">★</div>`,
        offset: new sdk!.Pixel(-17, -17),
        zIndex: 260,
      });
      star.setMap(map);
      lotOriginRef.current = star;

      // 飞到起点
      if (!lotteryMode) {
        map.setZoomAndCenter(14, [lotteryOrigin.lng, lotteryOrigin.lat], false, 500);
      }
    }

    if (!lotteryMode || lotteryItems.length === 0) return;

    // 绘制连线
    lotteryLines.forEach((path) => {
      const pl = new sdk!.Polyline({
        path,
        strokeColor: '#1a1a1a',
        strokeWeight: 3,
        strokeOpacity: 0.8,
        strokeStyle: 'dashed',
        lineJoin: 'round',
        zIndex: 150,
        showDir: true,
      });
      pl.setMap(map);
      lotLineRef.current.push(pl);
    });

    // 绘制黑色标记
    lotteryItems.forEach((item, i) => {
      const m = new sdk!.Marker({
        position: [item.lng, item.lat],
        content: `<div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;background:#1a1a1a;border-radius:50%;color:#fff;font-size:13px;font-weight:700;box-shadow:0 3px 10px rgba(0,0,0,.35);border:2px solid #fff;cursor:pointer;">${i + 1}</div>`,
        offset: new sdk!.Pixel(-14, -14),
        zIndex: 250,
      });
      m.on('click', () => select(item.type, item.id));
      m.setMap(map);
      lotRef.current.push(m);
    });

    // 飞到第一个点
    if (lotteryItems.length > 0) {
      map.setZoomAndCenter(lotteryItems.length === 1 ? 14 : 12, [lotteryItems[0].lng, lotteryItems[0].lat], false, 500);
    }

    return () => {
      lotRef.current.forEach((m) => m.setMap(null));
      lotRef.current = [];
      lotLineRef.current.forEach((l) => l.setMap(null));
      lotLineRef.current = [];
      if (lotOriginRef.current) { lotOriginRef.current.setMap(null); lotOriginRef.current = null; }
    };
  }, [lotteryMode, lotteryItems, lotteryLines, lotteryOrigin, phase]);

  /* ============================
     render
     ============================ */
  return (
    <div className="flex-1 relative bg-gray-100">
      <div id="amap-container" ref={domRef} className="w-full h-full" />
      {/* 品牌宣纸暖色叠加层 — 不阻挡地图交互 */}
      <div className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background: 'linear-gradient(180deg, rgba(248,247,243,0.10) 0%, rgba(248,247,243,0.05) 100%)',
          mixBlendMode: 'multiply',
        }}
      />

      {phase === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-nanjing-cream/70 z-50">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={32} className="text-nanjing-red animate-spin" />
            <span className="text-sm text-nanjing-stone/50">地图加载中…</span>
          </div>
        </div>
      )}

      {phase === 'ready' && dataLoading && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40 bg-white/90 backdrop-blur rounded-full shadow-lg border border-gray-200/60 px-4 py-2 flex items-center gap-2 animate-fade-in">
          <Loader2 size={14} className="text-nanjing-red animate-spin" />
          <span className="text-xs text-nanjing-stone/50">数据加载中…</span>
        </div>
      )}

      {phase === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-nanjing-cream/90 z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm text-center mx-4">
            <LocateFixed size={32} className="text-nanjing-stone/30 mx-auto mb-3" />
            <h3 className="font-semibold text-nanjing-ink">地图加载失败</h3>
            <p className="mt-2 text-sm text-nanjing-stone/50">{err}</p>
          </div>
        </div>
      )}

      <div className="absolute bottom-6 right-4 flex flex-col gap-2 z-10">
        <button
          onClick={() => setLegend(!legend)}
          className={`w-10 h-10 rounded-full shadow-lg flex items-center justify-center transition-colors duration-200 cursor-pointer ${legend ? 'bg-blue-500 text-white' : 'bg-white text-slate-400 hover:text-slate-600 hover:bg-gray-50'}`}
          aria-label="图例"
        >
          <Layers size={17} />
        </button>
        <button
          onClick={() => { const m = mapRef.current; if (m) m.setZoomAndCenter(mZoom, mCenter, false, 500); }}
          className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
          aria-label="重置视角"
        >
          <LocateFixed size={17} />
        </button>
      </div>

      {legend && phase === 'ready' && (
        <div className="absolute bottom-6 left-4 z-10 bg-white/90 backdrop-blur rounded-xl shadow-lg border border-gray-200/60 px-4 py-3.5 animate-fade-in text-[11px]">
          <p className="font-medium text-slate-600 mb-2.5">图例</p>
          <div className="space-y-2.5">
            {(['attraction', 'restaurant'] as const).map((grp) => {
              const vis = view === 'overview' || (grp === 'attraction' ? view === 'attraction' : view === 'food');
              const cats = grp === 'attraction'
                ? (['historical', 'natural', 'cultural', 'memorial', 'modern'] as const)
                : (['snack', 'formal', 'dessert', 'noodle', 'timehonored'] as const);
              return (
                <div key={grp}>
                  <p className="text-[10px] text-slate-400 mb-1.5">{grp === 'attraction' ? '景点' : '美食'}</p>
                  <div className={`grid grid-cols-2 gap-x-4 gap-y-1 ${vis ? '' : 'opacity-25'}`}>
                    {cats.map((cat) => (
                      <div key={cat} className="flex items-center gap-2 text-slate-500">
                        <span className="w-[8px] h-[8px] rounded-full shrink-0" style={{ backgroundColor: CAT_MARKER_COLORS[cat] || '#999' }} />
                        <span>{CATEGORY_NAMES_ZH[cat] || cat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[9px] text-slate-300 mt-3 pt-2 border-t border-gray-100">数据来源：高德地图 POI 公开数据</p>
        </div>
      )}
    </div>
  );
}
