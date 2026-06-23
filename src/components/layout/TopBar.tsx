import { Search, Menu, MapPin, User, LogOut, MessageCircle } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { useNavigate } from 'react-router-dom';
import { CAT_MARKER_COLORS, CATEGORY_NAMES_ZH } from '@/utils/constants';
import type { Attraction, Restaurant } from '@/types';

export default function TopBar() {
  const toggle = useAppStore((s) => s.toggleSidebar);
  const searchQ = useAppStore((s) => s.searchQuery);
  const setSearchQ = useAppStore((s) => s.setSearchQuery);
  const select = useAppStore((s) => s.selectItem);
  const logged = useAppStore((s) => s.isLoggedIn);
  const profile = useAppStore((s) => s.profile);
  const logout = useAppStore((s) => s.logout);
  const attractions = useAppStore((s) => s.attractions);
  const restaurants = useAppStore((s) => s.restaurants);
  const streets = useAppStore((s) => s.streets);
  const nav = useNavigate();

  const hints = searchQ.trim()
    ? [
        ...attractions.filter((a) => a.name.includes(searchQ) || a.address?.includes(searchQ)).slice(0, 3).map((a) => ({ ...a, _type: 'attraction' as const })),
        ...restaurants.filter((r) => r.name.includes(searchQ) || r.address?.includes(searchQ)).slice(0, 3).map((r) => ({ ...r, _type: 'restaurant' as const })),
        ...streets.filter((s) => s.name.includes(searchQ)).slice(0, 2).map((s) => ({ ...s, _type: 'street' as const })),
      ]
    : [];

  return (
    <header className="h-11 flex items-center gap-2.5 px-3 bg-[#1e3a5f] backdrop-blur border-b border-white/10 z-50 shrink-0">
      {/* 侧栏切换 */}
      <button onClick={toggle} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 cursor-pointer" aria-label="切换侧栏">
        <Menu size={18} className="text-white/60" />
      </button>

      {/* 品牌 */}
      <div className="flex items-center gap-1.5 shrink-0 cursor-default select-none">
        <MapPin size={18} className="text-white" />
        <span className="font-serif text-base font-bold text-white tracking-tight">金陵寻迹</span>
      </div>

      {/* 搜索 */}
      <div className="relative flex-1 max-w-sm">
        <div className="flex items-center gap-2 px-2.5 py-1 bg-white/10 rounded-lg transition-all duration-200 focus-within:bg-white/15 focus-within:ring-1.5 focus-within:ring-white/20">
          <Search size={14} className="text-white/40 shrink-0" />
          <input
            type="text"
            placeholder="搜索景点、美食、街道…"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            className="flex-1 bg-transparent text-[13px] outline-none text-white placeholder:text-white/30"
          />
        </div>
        {hints.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50 animate-fade-in">
            {hints.map((item) => {
              const id = Number(item.id);
              const name = String(item.name);
              const type = item._type;
              const cat = String((item as Record<string, string>).category || '');
              const clr = CAT_MARKER_COLORS[cat] || '#ccc';
              const catName = CATEGORY_NAMES_ZH[cat] || '';
              return (
                <button
                  key={`${type}-${id}`}
                  onClick={() => { setSearchQ(''); select(type, id); }}
                  className="w-full px-3.5 py-2 text-left hover:bg-gray-50 flex items-center gap-2.5 text-[13px] border-b border-gray-50 last:border-0 transition-colors duration-150 cursor-pointer"
                >
                  <span className="w-[7px] h-[7px] rounded-full shrink-0" style={{ backgroundColor: clr }} />
                  <span className="flex-1 truncate text-nanjing-ink">{name}</span>
                  {(item as Attraction | Restaurant).address && (
                    <span className="text-[10px] text-nanjing-stone/30 truncate max-w-[120px]">{(item as Attraction).address}</span>
                  )}
                  <span className="text-[10px] text-nanjing-stone/30 shrink-0">
                    {type === 'attraction' ? '景点' : type === 'restaurant' ? '美食' : '街道'}
                    {catName ? ` · ${catName}` : ''}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 右侧 */}
      <div className="flex items-center gap-1 ml-auto">
        {logged ? (
          <>
            <button onClick={() => nav('/community')} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 cursor-pointer" aria-label="社区">
              <MessageCircle size={16} className="text-white/50" />
            </button>
            <button onClick={() => nav('/my-travels')} className="flex items-center gap-1.5 px-2 py-1 hover:bg-white/10 rounded-lg transition-colors duration-200 cursor-pointer">
              <span className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center text-[10px] font-bold">
                {profile?.nickname?.[0] || 'U'}
              </span>
              <span className="text-[13px] text-white/70">{profile?.nickname || '用户'}</span>
            </button>
            <button onClick={logout} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 cursor-pointer" aria-label="退出">
              <LogOut size={14} className="text-white/30" />
            </button>
          </>
        ) : (
          <button onClick={() => nav('/login')} className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/15 text-white text-[13px] rounded-lg hover:bg-white/25 transition-colors duration-200 cursor-pointer font-medium">
            <User size={14} />
            登录
          </button>
        )}
      </div>
    </header>
  );
}
