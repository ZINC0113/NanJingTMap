import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '@/api';
import { useAppStore } from '@/store/appStore';
import { MapPin, Mail, Lock, User } from 'lucide-react';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const doLogin = useAppStore((s) => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await register(email, nickname, password);
      doLogin(res.token, res.userId);
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || '注册失败';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-nanjing-cream p-4 relative overflow-hidden">
      {/* 装饰性背景：金色光晕 */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,_rgba(201,168,76,0.08)_0%,_transparent_70%)]" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle,_rgba(196,30,42,0.04)_0%,_transparent_70%)]" />

      <div className="relative w-full max-w-md animate-fade-in">
        {/* 品牌区 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5">
            <MapPin size={26} className="text-nanjing-red" />
            <h1 className="font-serif text-3xl font-bold text-nanjing-ink tracking-tight">
              金陵寻迹
            </h1>
          </div>
          <p className="mt-2.5 text-sm text-nanjing-stone">
            创建账号，开启金陵之旅
          </p>
        </div>

        {/* 表单卡片 */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg shadow-black/[0.03] ring-1 ring-gray-200/40 p-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-nanjing-ink/80 mb-1.5">昵称</label>
            <div className="flex items-center gap-2.5 px-3 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-nanjing-gold/25 focus-within:border-nanjing-gold/50 transition-all duration-200">
              <User size={15} className="text-nanjing-stone/50 shrink-0" />
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="你的昵称"
                className="flex-1 bg-transparent outline-none text-sm text-nanjing-ink placeholder:text-nanjing-stone/40"
                required minLength={2} maxLength={50}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-nanjing-ink/80 mb-1.5">邮箱</label>
            <div className="flex items-center gap-2.5 px-3 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-nanjing-gold/25 focus-within:border-nanjing-gold/50 transition-all duration-200">
              <Mail size={15} className="text-nanjing-stone/50 shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 bg-transparent outline-none text-sm text-nanjing-ink placeholder:text-nanjing-stone/40"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-nanjing-ink/80 mb-1.5">密码（至少6位）</label>
            <div className="flex items-center gap-2.5 px-3 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-nanjing-gold/25 focus-within:border-nanjing-gold/50 transition-all duration-200">
              <Lock size={15} className="text-nanjing-stone/50 shrink-0" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="flex-1 bg-transparent outline-none text-sm text-nanjing-ink placeholder:text-nanjing-stone/40"
                required minLength={6}
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-nanjing-red text-white rounded-xl hover:bg-nanjing-red/90 transition-all duration-200 font-medium text-sm disabled:opacity-50 shadow-sm shadow-nanjing-red/10"
          >
            {loading ? '注册中...' : '注册'}
          </button>

          <p className="text-center text-xs text-nanjing-stone/60">
            已有账号？{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-nanjing-red hover:underline font-medium"
            >
              去登录
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
