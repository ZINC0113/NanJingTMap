import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '@/api';
import { useAppStore } from '@/store/appStore';
import { MapPin, Mail, Lock } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('test@nanjing.com');
  const [password, setPassword] = useState('test123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const doLogin = useAppStore((s) => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password);
      doLogin(res.token, res.userId);
      navigate('/');
    } catch {
      setError('邮箱或密码错误');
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
            登录你的账号，开始探索南京
          </p>
        </div>

        {/* 表单卡片 */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg shadow-black/[0.03] ring-1 ring-gray-200/40 p-8 space-y-4">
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
            <label className="block text-sm font-medium text-nanjing-ink/80 mb-1.5">密码</label>
            <div className="flex items-center gap-2.5 px-3 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-nanjing-gold/25 focus-within:border-nanjing-gold/50 transition-all duration-200">
              <Lock size={15} className="text-nanjing-stone/50 shrink-0" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="flex-1 bg-transparent outline-none text-sm text-nanjing-ink placeholder:text-nanjing-stone/40"
                required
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
            {loading ? '登录中...' : '登录'}
          </button>

          <p className="text-center text-xs text-nanjing-stone/60">
            还没有账号？{' '}
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="text-nanjing-red hover:underline font-medium"
            >
              去注册
            </button>
          </p>

          <div className="text-center text-[10px] text-nanjing-stone/40 pt-2 border-t border-gray-100">
            测试账号：test@nanjing.com / test123
          </div>
        </form>
      </div>
    </div>
  );
}
