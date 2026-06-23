import { ArrowLeft } from 'lucide-react';

export default function ChatThreadHeader({ name, avatar, onBack }: {
  name: string; avatar?: string; onBack: () => void;
}) {
  return (
    <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-100 bg-white shrink-0">
      <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-150 cursor-pointer" aria-label="返回">
        <ArrowLeft size={16} className="text-slate-400" />
      </button>
      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">
        {avatar ? <img src={avatar} alt="" className="w-7 h-7 rounded-full object-cover" /> : name[0]}
      </div>
      <span className="text-sm font-medium text-slate-700 truncate">{name}</span>
    </div>
  );
}
