import { useAppStore, type LotteryItem, type LotteryOrigin } from '@/store/appStore';
import { useChatStore } from '@/store/chatStore';
import type { Attraction, Restaurant, Street, MapView } from '@/types';
import type { ContactItem as ContactItemType, ChatMessage } from '@/types';
import {
  Globe, UtensilsCrossed, Building2, Route as RouteIcon,
  ChevronRight, ChevronDown,
  Search, SlidersHorizontal, Hash,
  Map as MapIcon, MessageSquare, ArrowLeft, Send, UserPlus, X,
  MapPin, User, LogOut, MessageCircle, Menu,
  Star, Dices,
} from 'lucide-react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { addContact } from '@/api';
import { DISTRICT_NAMES, CATEGORY_NAMES_ZH, CAT_MARKER_COLORS } from '@/utils/constants';

/* ---- 常量 ---- */
const EMPTY_ARR: ChatMessage[] = [];
type PanelMode = 'map' | 'chat';

const VIEW_ICONS: Record<string, React.ReactNode> = {
  overview: <Globe size={16} />,
  food: <UtensilsCrossed size={16} />,
  attraction: <Building2 size={16} />,
  route: <RouteIcon size={16} />,
};
const VIEW_LABELS: Record<string, string> = {
  overview: '总览', food: '美食', attraction: '景点', route: '路线',
};

export default function Sidebar() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<PanelMode>('map');
  const open = useAppStore((s) => s.sidebarOpen);
  const toggle = useAppStore((s) => s.toggleSidebar);

  if (!open) {
    return (
      <nav className="w-12 shrink-0 flex flex-col bg-[#1e3a5f] items-center pt-2.5 gap-3.5">
        <button onClick={toggle} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors duration-200 cursor-pointer" aria-label="展开"><Menu size={18} className="text-white/60" /></button>
        <div className="flex flex-col items-center gap-0.5"><MapPin size={20} className="text-white" /><span className="text-[9px] text-white/50 font-serif tracking-wider">金陵</span></div>
        <div className="w-6 border-t border-white/10" />
        <button onClick={() => setMode('map')} className={`p-1.5 rounded-lg transition-colors duration-200 cursor-pointer ${mode==='map'?'bg-white/15 text-white':'text-white/40 hover:text-white hover:bg-white/10'}`} title="地图"><MapIcon size={17} /></button>
        {mode === 'map' && (['overview','food','attraction','route'] as MapView[]).map(v => <AMapButton key={v} v={v} />)}
        <ChatFoldButton mode={mode} setMode={setMode} />
      </nav>
    );
  }

  return (
    <aside className="w-[320px] shrink-0 flex flex-col bg-[#1e3a5f] overflow-hidden z-40 shadow-xl shadow-black/20">
      <SidebarHeader navigate={navigate} toggle={toggle} />

      {/* 地图 | 消息 标签切换栏 */}
      <div className="flex mx-3 rounded-t-xl overflow-hidden shrink-0">
        <button onClick={() => setMode('map')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
            mode==='map' ? 'bg-[var(--color-sidebar)] text-blue-700 rounded-t-xl' : 'bg-[#152d4a] text-white/50 hover:text-white/70 hover:bg-[#1a3558] rounded-t-xl'}`}>
          <MapIcon size={16} /> 地图
        </button>
        <button onClick={() => setMode('chat')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer relative ${
            mode==='chat' ? 'bg-[var(--color-sidebar)] text-blue-700 rounded-t-xl' : 'bg-[#152d4a] text-white/50 hover:text-white/70 hover:bg-[#1a3558] rounded-t-xl'}`}>
          <MessageSquare size={16} /> 消息
          <UnreadBadge />
        </button>
      </div>

      <div className="flex-1 flex flex-col bg-[var(--color-sidebar)] overflow-hidden rounded-tr-xl">
        {mode === 'map' ? <MapContent /> : <ChatContent onBack={() => setMode('map')} />}
      </div>
    </aside>
  );
}

/* ---- 折叠按钮 ---- */
function AMapButton({ v }: { v: MapView }) {
  const view = useAppStore((s) => s.mapView);
  const setView = useAppStore((s) => s.setMapView);
  return <button onClick={() => setView(v)} className={`p-1.5 rounded-lg transition-colors duration-200 cursor-pointer ${view===v?'bg-white/15 text-white':'text-white/40 hover:text-white hover:bg-white/10'}`} title={VIEW_LABELS[v]}>{VIEW_ICONS[v]}</button>;
}

function ChatFoldButton({ mode, setMode }: { mode: PanelMode; setMode: (m: PanelMode) => void }) {
  const logged = useAppStore((s) => s.isLoggedIn);
  if (!logged) return null;
  return (
    <button onClick={() => setMode('chat')} className={`p-1.5 rounded-lg transition-colors duration-200 cursor-pointer relative ${mode==='chat'?'bg-white/15 text-white':'text-white/40 hover:text-white hover:bg-white/10'}`} title="消息">
      <MessageSquare size={17} />
      <UnreadBadge small />
    </button>
  );
}

function UnreadBadge({ small }: { small?: boolean }) {
  const totalUnread = useChatStore((s) => s.totalUnread);
  if (totalUnread <= 0) return null;
  return <span className={`absolute -top-0.5 -right-0.5 bg-red-500 text-white font-bold rounded-full flex items-center justify-center ${small?'min-w-[14px] h-[14px] text-[8px] px-0.5':'min-w-[20px] h-[20px] text-[10px] px-1'}`}>{totalUnread>99?'99+':totalUnread}</span>;
}

/* ---- 深蓝头部 ---- */
function SidebarHeader({ navigate, toggle }: { navigate: ReturnType<typeof useNavigate>; toggle: () => void }) {
  const searchQ = useAppStore((s) => s.searchQuery);
  const setSearchQ = useAppStore((s) => s.setSearchQuery);
  const select = useAppStore((s) => s.selectItem);
  const logged = useAppStore((s) => s.isLoggedIn);
  const profile = useAppStore((s) => s.profile);
  const logout = useAppStore((s) => s.logout);
  const attractions = useAppStore((s) => s.attractions);
  const restaurants = useAppStore((s) => s.restaurants);
  const streets = useAppStore((s) => s.streets);

  const hints = searchQ.trim()
    ? [...attractions.filter(a=>a.name.includes(searchQ)||a.address?.includes(searchQ)).slice(0,3).map(a=>({...a,_type:'attraction' as const})),
       ...restaurants.filter(r=>r.name.includes(searchQ)||r.address?.includes(searchQ)).slice(0,3).map(r=>({...r,_type:'restaurant' as const})),
       ...streets.filter(s=>s.name.includes(searchQ)).slice(0,2).map(s=>({...s,_type:'street' as const}))]
    : [];

  return (
    <div className="shrink-0 px-4 pt-3 pb-3 space-y-3">
      <div className="flex items-center gap-2.5">
        <button onClick={toggle} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 cursor-pointer -ml-1"><Menu size={18} className="text-white/60" /></button>
        <div className="flex items-center gap-2 select-none"><MapPin size={22} className="text-white" /><span className="font-serif text-xl font-bold text-white tracking-wide">金陵寻迹</span></div>
      </div>
      <div className="relative">
        <div className="flex items-center gap-2.5 px-3 py-2.5 bg-white/10 rounded-xl focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-white/25 transition-all duration-200">
          <Search size={16} className="text-white/40 shrink-0" />
          <input type="text" placeholder="搜索景点、美食、街道…" value={searchQ} onChange={e=>setSearchQ(e.target.value)} className="flex-1 bg-transparent text-sm outline-none text-white placeholder:text-white/30" />
        </div>
        {hints.length>0&&<div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fade-in">{hints.map(item=>{const id=Number(item.id),name=String(item.name),type=item._type,cat=String((item as Record<string,string>).category||''),clr=CAT_MARKER_COLORS[cat]||'#ccc';return <button key={`${type}-${id}`} onClick={()=>{setSearchQ('');select(type,id)}} className="w-full px-3.5 py-2.5 text-left hover:bg-gray-50 flex items-center gap-2.5 text-sm border-b border-gray-50 last:border-0 transition-colors duration-150 cursor-pointer"><span className="w-[8px] h-[8px] rounded-full shrink-0" style={{backgroundColor:clr}}/><span className="flex-1 truncate text-nanjing-ink">{name}</span></button>})}</div>}
      </div>
      <div className="flex items-center gap-2">
        {logged?<><div className="flex items-center gap-2 flex-1 min-w-0"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-white/25 to-white/10 text-white flex items-center justify-center text-xs font-bold shrink-0 ring-1 ring-white/20">{profile?.nickname?.[0]||'U'}</div><span className="text-sm text-white/80 truncate font-medium">{profile?.nickname||'用户'}</span></div><button onClick={()=>navigate('/community')} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 cursor-pointer"><MessageCircle size={16} className="text-white/50"/></button><button onClick={()=>navigate('/my-travels')} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 cursor-pointer"><Star size={16} className="text-white/50"/></button><button onClick={logout} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 cursor-pointer"><LogOut size={16} className="text-white/30"/></button></>:<button onClick={()=>navigate('/login')} className="flex items-center gap-2 px-4 py-2 bg-white/15 text-white text-sm rounded-xl hover:bg-white/25 transition-colors duration-200 cursor-pointer w-full justify-center font-medium"><User size={16}/> 登录</button>}
      </div>
    </div>
  );
}

/* ---- 地图内容 ---- */
function MapContent() {
  const view=useAppStore(s=>s.mapView),setView=useAppStore(s=>s.setMapView);
  const attractions=useAppStore(s=>s.attractions),restaurants=useAppStore(s=>s.restaurants),routes=useAppStore(s=>s.routes),streets=useAppStore(s=>s.streets);
  const select=useAppStore(s=>s.selectItem),selId=useAppStore(s=>s.selectedId),selType=useAppStore(s=>s.selectedType);
  const searchQ=useAppStore(s=>s.searchQuery),setSearchQ=useAppStore(s=>s.setSearchQuery);
  const catFilter=useAppStore(s=>s.categoryFilter),setCatFilter=useAppStore(s=>s.setCategoryFilter);
  const distFilter=useAppStore(s=>s.districtFilter),setDistFilter=useAppStore(s=>s.setDistrictFilter);
  const lotteryMode=useAppStore(s=>s.lotteryMode);
  const lotteryItems=useAppStore(s=>s.lotteryItems);
  const lotteryOrigin=useAppStore(s=>s.lotteryOrigin);
  const startLottery=useAppStore(s=>s.startLottery);
  const clearLottery=useAppStore(s=>s.clearLottery);
  const setLotteryOrigin=useAppStore(s=>s.setLotteryOrigin);
  const [showLottery,setShowLottery]=useState(false);
  const [lotteryCount,setLotteryCount]=useState(3);
  const [originInput,setOriginInput]=useState('');
  const [originHints,setOriginHints]=useState<Array<{name:string;address:string;lng:number;lat:number}>>([]);
  const [originSearching,setOriginSearching]=useState(false);
  const [showOriginHints,setShowOriginHints]=useState(false);
  const originTimerRef = useRef<ReturnType<typeof setTimeout>|null>(null);
  const [showFilter,setShowFilter]=useState(false);
  const [expanded,setExpanded]=useState<Set<string>>(new Set<string>());
  const toggleDist=(d:string)=>setExpanded(p=>{const n=new Set(p);n.has(d)?n.delete(d):n.add(d);return n});

  /* ---- 抽签逻辑 ---- */
  const handleLottery = () => {
    // 收集所有有坐标的 POI
    const pool: LotteryItem[] = [
      ...attractions.map(a => ({ type: 'attraction' as const, id: a.id, name: a.name, lng: a.lng, lat: a.lat })),
      ...restaurants.map(r => ({ type: 'restaurant' as const, id: r.id, name: r.name, lng: r.lng, lat: r.lat })),
    ];
    if (pool.length === 0) return; // 数据未加载，静默返回

    // Fisher-Yates 洗牌
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const count = Math.min(lotteryCount, shuffled.length);
    const picked = shuffled.slice(0, count);

    // 就近排列 (nearest neighbor)
    const ordered: LotteryItem[] = [];
    const rest = [...picked];

    if (lotteryOrigin) {
      let minDist = Infinity, minIdx = 0;
      for (let i = 0; i < rest.length; i++) {
        const d = (lotteryOrigin.lat - rest[i].lat) ** 2 + (lotteryOrigin.lng - rest[i].lng) ** 2;
        if (d < minDist) { minDist = d; minIdx = i; }
      }
      ordered.push(...rest.splice(minIdx, 1));
    } else {
      ordered.push(...rest.splice(0, 1));
    }

    while (rest.length > 0) {
      const last = ordered[ordered.length - 1];
      let minDist = Infinity, minIdx = 0;
      for (let i = 0; i < rest.length; i++) {
        const d = (last.lat - rest[i].lat) ** 2 + (last.lng - rest[i].lng) ** 2;
        if (d < minDist) { minDist = d; minIdx = i; }
      }
      ordered.push(...rest.splice(minIdx, 1));
    }

    // 生成连线路径（若有 origin，首条连线从 origin 到第一个点）
    const lines: Array<[number, number][]> = [];
    if (lotteryOrigin) {
      lines.push([[lotteryOrigin.lng, lotteryOrigin.lat], [ordered[0].lng, ordered[0].lat]]);
    }
    for (let i = 1; i < ordered.length; i++) {
      lines.push([[ordered[i-1].lng, ordered[i-1].lat], [ordered[i].lng, ordered[i].lat]]);
    }

    startLottery(ordered, lines);
    setShowLottery(false);
  };

  /* ---- 起点输入提示 - 防抖拉取 ---- */
  useEffect(() => {
    const q = originInput.trim();
    if (!q) { setOriginHints([]); setShowOriginHints(false); return; }
    if (originTimerRef.current) clearTimeout(originTimerRef.current);
    originTimerRef.current = setTimeout(async () => {
      setOriginSearching(true);
      try {
        const key = import.meta.env.VITE_AMAP_KEY;
        const resp = await fetch(`https://restapi.amap.com/v3/assistant/inputtips?key=${key}&keywords=${encodeURIComponent(q)}&city=南京&citylimit=true`);
        const json = await resp.json();
        if (json.status === '1' && json.tips?.length > 0) {
          const hints = json.tips
            .filter((t: Record<string,unknown>) => t.location && String(t.location).includes(','))
            .map((t: Record<string,unknown>) => {
              const loc = String(t.location).split(',');
              return { name: String(t.name), address: String(t.district || '') + String(t.address || ''), lng: Number(loc[0]), lat: Number(loc[1]) };
            });
          setOriginHints(hints);
          setShowOriginHints(hints.length > 0);
        } else {
          setOriginHints([]);
          setShowOriginHints(false);
        }
      } catch { /* ignore */ }
      setOriginSearching(false);
    }, 250); // 250ms 防抖
    return () => { if (originTimerRef.current) clearTimeout(originTimerRef.current); };
  }, [originInput]);

  /* ---- 选中提示/Enter 键 ---- */
  const selectOrigin = (hint?: {name:string;address:string;lng:number;lat:number}) => {
    if (hint) {
      setLotteryOrigin({ name: hint.name || hint.address, lng: hint.lng, lat: hint.lat });
    } else {
      // Enter 键：用第一个提示
      if (originHints.length > 0) {
        setLotteryOrigin({ name: originHints[0].name || originHints[0].address, lng: originHints[0].lng, lat: originHints[0].lat });
      }
    }
    setOriginInput('');
    setShowOriginHints(false);
    setOriginHints([]);
  };

  const tree=useMemo(()=>{
    const m=new Map<string,Array<{type:string;data:Attraction|Restaurant|Street}>>();
    const add=(type:string,item:Attraction|Restaurant|Street,dist:string)=>{if(!m.has(dist))m.set(dist,[]);m.get(dist)!.push({type,data:item})};
    const showAtt=view==='overview'||view==='attraction',showRes=view==='overview'||view==='food';
    if(showAtt)for(const a of attractions){if(searchQ&&!a.name.includes(searchQ)&&!a.address?.includes(searchQ))continue;if(catFilter!=='all'&&a.category!==catFilter)continue;if(distFilter!=='all'&&a.district!==distFilter)continue;add('attraction',a,a.district)}
    if(showRes)for(const r of restaurants){if(searchQ&&!r.name.includes(searchQ)&&!r.address?.includes(searchQ))continue;if(catFilter!=='all'&&r.category!==catFilter)continue;if(distFilter!=='all'&&r.district!==distFilter)continue;add('restaurant',r,r.district)}
    if(view==='overview')for(const s of streets){if(searchQ&&!s.name.includes(searchQ))continue;if(distFilter!=='all'&&s.district!==distFilter)continue;add('street',s,s.district)}
    for(const[,items]of m)items.sort((a,b)=>{const ra='ratingAvg'in a.data?(a.data.ratingAvg??0):0,rb='ratingAvg'in b.data?(b.data.ratingAvg??0):0;return rb-ra});
    return m;
  },[view,attractions,restaurants,streets,searchQ,catFilter,distFilter]);

  const totalVisible=useMemo(()=>{let n=0;for(const[,items]of tree)n+=items.length;return n},[tree]);
  const filteredRoutes=useMemo(()=>view!=='route'?[]:routes.filter(r=>!searchQ||r.name.includes(searchQ)),[view,routes,searchQ]);

  return <>
    <div className="px-3 pt-2.5 pb-2 border-b border-blue-100/30">
      <div className="flex gap-1">{(['overview','food','attraction','route']as MapView[]).map(v=><button key={v} onClick={()=>setView(v)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors duration-200 cursor-pointer font-medium ${view===v?'bg-blue-100/60 text-blue-700':'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}>{VIEW_ICONS[v]}<span>{VIEW_LABELS[v]}</span></button>)}</div>

      {/* ---- 抽签 ---- */}
      {lotteryMode ? (
        <div className="mt-2 space-y-1.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800/10 rounded-lg text-xs">
            <Dices size={13} className="text-slate-600" />
            <span className="text-slate-600 font-medium">抽签中</span>
            <span className="text-slate-400 tabular-nums">{lotteryItems.length} 个地点</span>
            <button onClick={clearLottery} className="ml-auto px-2 py-0.5 rounded-md bg-white/60 text-slate-500 hover:text-red-500 hover:bg-white transition-colors cursor-pointer text-[11px]">清除</button>
          </div>
          {lotteryOrigin && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-slate-500">
              <span>★</span>
              <span className="truncate">{lotteryOrigin.name}</span>
              <button onClick={() => setLotteryOrigin(null)} className="ml-auto text-slate-300 hover:text-red-400 cursor-pointer">
                <X size={10} />
              </button>
            </div>
          )}
        </div>
      ) : showLottery ? (
        <div className="mt-2 px-2.5 py-2 bg-white/40 rounded-lg text-xs space-y-2 animate-fade-in">
          <div className="flex items-center gap-2">
            <Dices size={13} className="text-slate-500" />
            <span className="text-slate-600 font-medium">随机抽签</span>
            <button onClick={() => setShowLottery(false)} className="ml-auto p-0.5 rounded hover:bg-white/60 text-slate-300 hover:text-slate-500 transition-colors cursor-pointer">
              <X size={12} />
            </button>
          </div>
          {/* 初始位置 */}
          {lotteryOrigin && (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-amber-50 rounded-md">
              <span className="text-amber-500">★</span>
              <span className="text-amber-700 truncate flex-1">{lotteryOrigin.name}</span>
              <button onClick={() => setLotteryOrigin(null)} className="text-slate-300 hover:text-red-400 cursor-pointer">
                <X size={10} />
              </button>
            </div>
          )}
          <div className="relative">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={originInput}
                onChange={e => setOriginInput(e.target.value)}
                onFocus={() => { if (originHints.length > 0) setShowOriginHints(true); }}
                onBlur={() => setTimeout(() => setShowOriginHints(false), 150)}
                onKeyDown={e => { if (e.key === 'Enter') selectOrigin(); }}
                placeholder={lotteryOrigin ? '更改起点…' : '输入起点（如 新街口）'}
                className="flex-1 px-2 py-1 rounded-md bg-white text-slate-600 text-xs outline-none border border-blue-100/40 placeholder:text-slate-300"
              />
              {originSearching && (
                <span className="text-[10px] text-slate-300 shrink-0">搜索中…</span>
              )}
            </div>
            {showOriginHints && originHints.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden z-[60] max-h-[180px] overflow-y-auto animate-fade-in">
                {originHints.map((h, i) => (
                  <button
                    key={i}
                    onMouseDown={() => selectOrigin(h)}
                    className="w-full px-3 py-2 text-left hover:bg-amber-50 flex items-center gap-2 text-xs border-b border-gray-50 last:border-0 transition-colors duration-100 cursor-pointer"
                  >
                    <MapPin size={11} className="text-amber-400 shrink-0" />
                    <span className="text-slate-700 truncate">{h.name}</span>
                    {h.address && <span className="text-slate-400 truncate text-[10px]">{h.address}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">数量</span>
            <select
              value={lotteryCount}
              onChange={e => setLotteryCount(Number(e.target.value))}
              className="px-2 py-1 rounded-md bg-white text-slate-600 text-xs outline-none border border-blue-100/40 cursor-pointer"
            >
              {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
            <span className="text-slate-300">个</span>
            <button onClick={handleLottery} className="ml-auto px-3 py-1 rounded-md bg-blue-500 text-white text-xs font-medium hover:bg-blue-600 transition-colors cursor-pointer">
              抽取
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowLottery(v => !v)}
          className="mt-2 w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-600 hover:bg-white/40 transition-colors cursor-pointer"
        >
          <Dices size={13} />
          <span>抽签</span>
          {lotteryOrigin && <span className="text-amber-400">★</span>}
        </button>
      )}
    </div>
    <div className="px-3 py-2 border-b border-blue-100/30 space-y-2">
      <div className="flex items-center gap-2"><span className="text-xs text-slate-400 font-medium"><Hash size={13} className="inline mr-0.5"/>{totalVisible} 项</span><button onClick={()=>setShowFilter(!showFilter)} className={`ml-auto p-1 rounded-md transition-colors duration-200 cursor-pointer ${showFilter||catFilter!=='all'?'bg-blue-100/60 text-blue-600':'text-slate-300 hover:text-slate-500'}`}><SlidersHorizontal size={14}/></button></div>
      <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white/50 rounded-lg transition-all duration-200 focus-within:bg-white focus-within:ring-1.5 focus-within:ring-blue-200"><Search size={14} className="text-slate-300 shrink-0"/><input type="text" placeholder="搜索…" value={searchQ} onChange={e=>setSearchQ(e.target.value)} className="flex-1 bg-transparent text-sm outline-none text-slate-700 placeholder:text-slate-300"/></div>
      {showFilter&&<div className="flex flex-wrap gap-1.5 text-xs animate-fade-in">{['all',...(view==='food'?['snack','formal','dessert','noodle','timehonored']:['historical','natural','cultural','memorial','modern'])].map(cat=>{const clr=cat!=='all'?CAT_MARKER_COLORS[cat]:null;return <button key={cat} onClick={()=>setCatFilter(cat)} className={`px-2.5 py-1 rounded-lg transition-colors duration-150 cursor-pointer flex items-center gap-1.5 ${catFilter===cat?'bg-blue-500 text-white shadow-sm':'bg-white/60 text-slate-500 hover:bg-white border border-blue-100/40'}`}>{clr&&<span className="w-[8px] h-[8px] rounded-full shrink-0" style={{backgroundColor:clr}}/>}<span>{cat==='all'?'全部':(CATEGORY_NAMES_ZH[cat]||cat)}</span></button>})}</div>}
    </div>
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      {view==='route'?<div className="py-0.5">{filteredRoutes.length===0&&<p className="text-center text-sm text-slate-300 py-20">暂无路线</p>}{filteredRoutes.map(r=>{const sel=selId===r.id&&selType==='route';return <button key={r.id} onClick={()=>select('route',r.id)} className={`w-full px-3 py-3 text-left hover:bg-white/40 border-b border-blue-50/40 transition-colors duration-150 cursor-pointer text-sm ${sel?'bg-blue-100/40 border-l-[3px] border-l-blue-500':'border-l-[3px] border-l-transparent'}`}><div className="flex items-center gap-2"><RouteIcon size={15} className="text-slate-400"/><span className="font-medium text-slate-700">{r.name}</span></div><div className="ml-6 mt-0.5 flex items-center gap-3 text-xs text-slate-400">{r.totalDistance&&<span>{r.totalDistance}</span>}{r.estimatedHours&&<span>{r.estimatedHours}</span>}<span>{r.likesCount} 喜欢</span></div></button>})}</div>:
      <div className="py-0.5">{Array.from(tree.entries()).length===0&&<div className="text-center py-20 text-slate-300"><Search size={28} className="mx-auto mb-2 opacity-30"/><p className="text-sm">没有匹配结果</p></div>}
        {Array.from(tree.entries()).map(([district,items])=><div key={district}>
          <button onClick={()=>toggleDist(district)} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-white/40 transition-colors duration-150 sticky top-0 bg-[var(--color-sidebar)]/95 backdrop-blur z-[4] cursor-pointer">{expanded.has(district)?<ChevronDown size={13} className="text-slate-300"/>:<ChevronRight size={13} className="text-slate-300"/>}<span className="font-medium text-slate-600">{DISTRICT_NAMES[district]||district}</span><span className="ml-auto text-xs text-slate-400 bg-white/50 px-2 py-0.5 rounded-full tabular-nums">{items.length}</span></button>
          {expanded.has(district)&&items.map(item=>{const id=item.data.id,name=item.data.name,isSel=selId===id&&selType===item.type,rating='ratingAvg'in item.data?item.data.ratingAvg:undefined;let cat='',clr='#ccc';if(item.type==='attraction'){cat=(item.data as Attraction).category;clr=CAT_MARKER_COLORS[cat]||'#999'}else if(item.type==='restaurant'){cat=(item.data as Restaurant).category;clr=CAT_MARKER_COLORS[cat]||'#e74c3c'}const isPoi=(item.data as Attraction|Restaurant).source==='高德POI';return <button key={`${item.type}-${id}`} onClick={()=>select(item.type,id)} className={`w-full pl-8 pr-3 py-1.5 text-left hover:bg-white/40 transition-colors duration-150 flex items-center gap-2 text-sm cursor-pointer ${isSel?'bg-blue-100/40 border-l-[3px] border-l-blue-500':'border-l-[3px] border-l-transparent'}`}><span className="w-[8px] h-[8px] rounded-full shrink-0" style={{backgroundColor:clr}}/><span className={`truncate flex-1 ${isSel?'font-medium text-slate-800':'text-slate-600'}`}>{name}{isPoi&&<span className="ml-1 text-[9px] bg-white/60 text-slate-400 px-1 py-px rounded-sm align-middle font-normal">POI</span>}</span>{rating&&rating>0&&<span className="ml-auto text-xs text-amber-500 shrink-0 tabular-nums">{rating.toFixed(1)}</span>}</button>})}
        </div>)}
      </div>}
    </div>
  </>;
}

/* ---- 消息内容 ---- */
function ChatContent({ onBack }: { onBack: () => void }) {
  const logged=useAppStore(s=>s.isLoggedIn);
  const activeContactId=useChatStore(s=>s.activeContactId);
  const contacts=useChatStore(s=>s.contacts);
  const messagesAll=useChatStore(s=>s.messages);
  const messages=activeContactId?(messagesAll[activeContactId]??EMPTY_ARR):EMPTY_ARR;
  const userId=useAppStore(s=>s.userId)||0;
  const setActiveContact=useChatStore(s=>s.setActiveContact);
  const doSendMessage=useChatStore(s=>s.doSendMessage);
  const loadContacts=useChatStore(s=>s.loadContacts);
  const startPolling=useChatStore(s=>s.startPolling);
  const stopPolling=useChatStore(s=>s.stopPolling);
  const initRef=useRef(false);

  useEffect(() => {
    if(!logged||initRef.current) return;
    initRef.current=true;
    loadContacts();
    startPolling();
    return () => { stopPolling(); initRef.current=false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if(!logged) return <div className="flex-1 flex items-center justify-center text-slate-300 text-sm">请先登录</div>;
  if(activeContactId) {
    const contact=contacts.find(c=>c.userId===activeContactId);
    return <ChatThreadView chatUserId={activeContactId} chatName={contact?.nickname||'用户'} messages={messages} myUserId={userId} onBack={()=>setActiveContact(null)} onSend={text=>doSendMessage(activeContactId,text)}/>;
  }
  return <ContactListView contacts={contacts} onSelect={id=>setActiveContact(id)} loadContacts={loadContacts}/>;
}

function ContactListView({ contacts, onSelect, loadContacts }: { contacts: ContactItemType[]; onSelect: (id:number)=>void; loadContacts: ()=>void }) {
  const [showSearch,setShowSearch]=useState(false);
  const [query,setQuery]=useState('');
  const searchResults=useChatStore(s=>s.searchResults);
  const searchLoading=useChatStore(s=>s.searchLoading);
  const doSearch=useChatStore(s=>s.doSearch);
  const clearSearch=useChatStore(s=>s.clearSearch);

  const handleAdd=async(contactId:number)=>{
    try{await addContact(contactId);loadContacts();clearSearch();setShowSearch(false);setQuery('');}catch{/*ok*/}
  };
  const toggleSearch=()=>{
    setShowSearch(!showSearch);
    if(!showSearch){clearSearch();setQuery('');}
  };
  const handleQuery=(e:React.ChangeEvent<HTMLInputElement>)=>{
    setQuery(e.target.value);doSearch(e.target.value);
  };

  return <div className="flex flex-col flex-1 overflow-hidden">
    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-blue-100/30">
      <span className="text-sm font-semibold text-slate-600 flex-1">联系人</span>
      <button onClick={toggleSearch}
        className={`p-1 rounded-md transition-colors duration-150 cursor-pointer ${showSearch?'bg-blue-100 text-blue-600':'text-slate-400 hover:text-slate-600 hover:bg-white/50'}`}>
        <UserPlus size={16}/>
      </button>
    </div>

    {showSearch&&<div className="border-b border-blue-100/30 p-3 space-y-2">
      <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white/50 rounded-lg focus-within:ring-1.5 focus-within:ring-blue-200">
        <Search size={14} className="text-slate-300 shrink-0"/>
        <input type="text" placeholder="搜索用户昵称或邮箱…" value={query}
          onChange={handleQuery}
          className="flex-1 bg-transparent text-sm outline-none text-slate-600 placeholder:text-slate-300" autoFocus/>
        {query&&<button onClick={()=>{setQuery('');clearSearch();}} className="cursor-pointer">
          <X size={14} className="text-slate-300 hover:text-slate-500"/>
        </button>}
      </div>
      {searchLoading&&<p className="text-xs text-slate-300 text-center">搜索中…</p>}
      {searchResults.length>0&&<div className="max-h-[160px] overflow-y-auto space-y-0.5">
        {searchResults.map(u=>(
          <button key={u.id} onClick={()=>handleAdd(u.id)}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-blue-50 text-sm transition-colors duration-150 cursor-pointer">
            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[11px] font-bold shrink-0">{u.nickname[0]}</div>
            <span className="text-slate-600">{u.nickname}</span>
            <span className="ml-auto text-slate-300 text-xs">添加</span>
          </button>
        ))}
      </div>}
      {query&&!searchLoading&&searchResults.length===0&&
        <p className="text-xs text-slate-300 text-center">未找到用户</p>}
    </div>}

    <div className="flex-1 overflow-y-auto custom-scrollbar">
      {contacts.length===0&&
        <div className="flex flex-col items-center justify-center py-20 text-slate-300">
          <UserPlus size={30} className="mb-3 opacity-30"/>
          <p className="text-sm">暂无联系人</p>
          <p className="text-xs mt-1">点击 + 搜索添加好友</p>
        </div>}
      {contacts.map(c=>(
        <button key={c.userId} onClick={()=>onSelect(c.userId)}
          className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/40 transition-colors duration-150 cursor-pointer border-b border-blue-50/20">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 flex items-center justify-center text-sm font-bold shrink-0 ring-1 ring-blue-200/50">
            {c.nickname[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-700 truncate">{c.nickname}</span>
              {c.unreadCount>0&&
                <span className="ml-auto min-w-[20px] h-[20px] rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1.5 shrink-0">
                  {c.unreadCount>99?'99+':c.unreadCount}
                </span>}
            </div>
            {c.lastMessage&&<p className="text-xs text-slate-400 truncate mt-0.5">{c.lastMessage}</p>}
          </div>
        </button>
      ))}
    </div>
  </div>;
}

function ChatThreadView({ chatUserId, chatName, messages, myUserId, onBack, onSend }: {
  chatUserId:number; chatName:string; messages:ChatMessage[]; myUserId:number;
  onBack:()=>void; onSend:(text:string)=>void;
}) {
  const [text,setText]=useState('');
  const bottomRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth'});},[messages]);

  const handleSend=()=>{const t=text.trim();if(!t)return;onSend(t);setText('');};
  const handleKey=(e:React.KeyboardEvent)=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();handleSend();}};

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-blue-100/30 shrink-0 bg-white/40">
        <button onClick={onBack} className="p-1 hover:bg-white/60 rounded-lg transition-colors duration-150 cursor-pointer">
          <ArrowLeft size={16} className="text-slate-400"/>
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 ring-1 ring-blue-200/50">
          {chatName[0]}
        </div>
        <span className="text-sm font-medium text-slate-700 truncate">{chatName}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 custom-scrollbar">
        {messages.length===0&&
          <div className="flex items-center justify-center h-full text-slate-300 text-sm">发送第一条消息吧</div>}
        {messages.map(m=>{
          const mine=m.senderId===myUserId;
          const time=m.createdAt?.slice(11,16)||'';
          return (
            <div key={m.id} className={`flex ${mine?'justify-end':'justify-start'} mb-2.5`}>
              <div className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${mine?'bg-blue-500 text-white rounded-br-md':'bg-white/80 text-slate-700 rounded-bl-md shadow-sm'}`}>
                <p className="whitespace-pre-wrap break-words">{m.content}</p>
                <div className={`flex items-center gap-1.5 mt-1 text-[11px] ${mine?'text-white/60 justify-end':'text-slate-400'}`}>
                  <span>{time}</span>{mine&&<span>{m.isRead?'已读':'已发'}</span>}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef}/>
      </div>

      <div className="flex items-end gap-2 px-4 py-3 border-t border-blue-100/30 shrink-0 bg-white/40">
        <textarea value={text} onChange={e=>setText(e.target.value)} onKeyDown={handleKey}
          placeholder="输入消息…" rows={1}
          className="flex-1 resize-none bg-white/60 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-1.5 focus:ring-blue-200 placeholder:text-slate-300"/>
        <button onClick={handleSend} disabled={!text.trim()}
          className="p-2.5 rounded-xl bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer shrink-0">
          <Send size={16}/>
        </button>
      </div>
    </div>
  );
}
