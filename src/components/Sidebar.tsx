import React from 'react';
import { BookOpen, HelpCircle, CheckCircle2, MessageCircle, Code, Award, Database, Trophy, ChevronRight, Languages, Swords, Camera } from 'lucide-react';
import { VocabularyDatabase, AppMode } from '../types';

interface SidebarProps {
  categories: { key: string; label: string; icon: string }[];
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  onImport?: (newData: VocabularyDatabase) => void;
  masteredCount: number;
  totalCount: number;
  theme: 'dark' | 'light';
}

export const Sidebar: React.FC<SidebarProps> = ({
  categories,
  activeCategory,
  setActiveCategory,
  mode,
  setMode,
  masteredCount,
  totalCount,
  theme
}) => {
  const progressPercent = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  // Render Category Icon dynamically
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'MessageCircle':
        return <MessageCircle className="h-4.5 w-4.5" />;
      case 'Code':
        return <Code className="h-4.5 w-4.5" />;
      case 'Award':
        return <Award className="h-4.5 w-4.5" />;
      default:
        return <BookOpen className="h-4.5 w-4.5" />;
    }
  };

  return (
    <div className="flex flex-col gap-4.5 p-5 rounded-[2rem] glass-panel h-full" id="sidebar-container">
      {/* 1. Mode selection */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          Chế Độ Học Tập
        </label>
        <div className="grid grid-cols-3 gap-1.5 bg-slate-950/40 dark:bg-slate-950/50 p-1.5 rounded-xl border border-white/5">
          <button
            onClick={() => setMode('flashcard')}
            className={`flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-semibold rounded-lg transition-all duration-300 cursor-pointer ${
              mode === 'flashcard' 
                ? 'bg-teal-500/10 border border-teal-500/20 text-teal-400 font-bold' 
                : 'text-slate-400 hover:text-slate-300 hover:bg-white/5 border border-transparent'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            Flashcard
          </button>
          
          <button
            onClick={() => setMode('quiz')}
            className={`flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-semibold rounded-lg transition-all duration-300 cursor-pointer ${
              mode === 'quiz' 
                ? 'bg-violet-500/10 border border-violet-500/20 text-violet-400 font-bold' 
                : 'text-slate-400 hover:text-slate-300 hover:bg-white/5 border border-transparent'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            Quiz
          </button>

          <button
            onClick={() => setMode('docs')}
            className={`flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-semibold rounded-lg transition-all duration-300 cursor-pointer ${
              mode === 'docs' 
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold' 
                : 'text-slate-400 hover:text-slate-300 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Database className="h-3.5 w-3.5 shrink-0" />
            Tài Liệu
          </button>
        </div>
      </div>

      {/* 1.5 Bảng Xếp Hạng & PvP Arena (Mục Riêng Biệt, Cực Kỳ Dễ Tìm) */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          🏆 Đấu trường học tập
        </label>
        
        {/* PvP Arena Mode Button */}
        <button
          onClick={() => setMode('pvp')}
          className={`w-full p-3.5 rounded-xl flex items-center justify-between transition-all duration-300 border cursor-pointer relative overflow-hidden group ${
            mode === 'pvp'
              ? 'bg-gradient-to-r from-teal-500/15 to-violet-500/10 border-teal-500/40 shadow-lg shadow-teal-500/5'
              : 'bg-slate-950/40 dark:bg-slate-950/60 border-white/5 hover:border-teal-500/30 hover:bg-slate-900/40'
          }`}
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-teal-500/5 rounded-full blur-xl group-hover:bg-teal-500/10 transition-all duration-300 pointer-events-none" />
          
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${
              mode === 'pvp'
                ? 'bg-teal-500/25 text-teal-400 scale-105'
                : 'bg-slate-800/50 text-slate-400 group-hover:text-teal-400 group-hover:bg-teal-500/10'
            }`}>
              <Swords className={`h-4.5 w-4.5 ${mode === 'pvp' ? 'animate-bounce' : ''}`} />
            </div>
            <div className="text-left">
              <span className={`text-xs font-bold uppercase tracking-wide block ${
                mode === 'pvp' ? 'text-teal-400' : 'text-slate-200'
              }`}>
                THÁCH ĐẤU PVP
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                Đấu Trực Tiếp & Bạn Bè
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[9px] font-extrabold font-mono px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 tracking-wider animate-pulse">
              HOT
            </span>
            <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-teal-400 transition-all" />
          </div>
        </button>

        <button
          onClick={() => setMode('leaderboard')}
          className={`w-full p-3.5 rounded-xl flex items-center justify-between transition-all duration-300 border cursor-pointer relative overflow-hidden group ${
            mode === 'leaderboard'
              ? 'bg-gradient-to-r from-yellow-500/15 to-amber-500/10 border-yellow-500/40 shadow-lg shadow-yellow-500/5'
              : 'bg-slate-950/40 dark:bg-slate-950/60 border-white/5 hover:border-yellow-500/30 hover:bg-slate-900/40'
          }`}
        >
          {/* Glowing backdrops */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-500/5 rounded-full blur-xl group-hover:bg-yellow-500/10 transition-all duration-300 pointer-events-none" />
          
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${
              mode === 'leaderboard'
                ? 'bg-yellow-500/25 text-yellow-400 scale-105'
                : 'bg-slate-800/50 text-slate-400 group-hover:text-yellow-400 group-hover:bg-yellow-500/10'
            }`}>
              <Trophy className={`h-4.5 w-4.5 ${mode === 'leaderboard' ? 'animate-bounce' : ''}`} />
            </div>
            <div className="text-left">
              <span className={`text-xs font-bold uppercase tracking-wide block ${
                mode === 'leaderboard' ? 'text-yellow-400' : 'text-slate-200'
              }`}>
                BẢNG XẾP HẠNG
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                Đua Top & Reset Hàng Tháng
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[9px] font-extrabold font-mono px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 tracking-wider animate-pulse">
              LIVE
            </span>
            <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-yellow-400 transition-all" />
          </div>
        </button>
      </div>

      {/* 1.6 Công cụ thông minh (Dịch thuật Anh - Việt nâng cấp) */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          ✨ Trợ lý dịch thuật AI
        </label>
        <button
          onClick={() => setMode('translate')}
          className={`w-full p-3.5 rounded-xl flex items-center justify-between transition-all duration-300 border cursor-pointer relative overflow-hidden group ${
            mode === 'translate'
              ? 'bg-gradient-to-r from-teal-500/15 to-violet-500/10 border-teal-500/40 shadow-lg shadow-teal-500/5'
              : 'bg-slate-950/40 dark:bg-slate-950/60 border-white/5 hover:border-teal-500/30 hover:bg-slate-900/40'
          }`}
        >
          {/* Glowing backdrops */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-teal-500/5 rounded-full blur-xl group-hover:bg-teal-500/10 transition-all duration-300 pointer-events-none" />
          
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${
              mode === 'translate'
                ? 'bg-teal-500/25 text-teal-400 scale-105'
                : 'bg-slate-800/50 text-slate-400 group-hover:text-teal-400 group-hover:bg-teal-500/10'
            }`}>
              <Languages className="h-4.5 w-4.5" />
            </div>
            <div className="text-left">
              <span className={`text-xs font-bold uppercase tracking-wide block ${
                mode === 'translate' ? 'text-teal-400' : 'text-slate-200'
              }`}>
                DỊCH THUẬT ANH-VIỆT
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                Dịch văn bản & Ảnh (OCR)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[9px] font-extrabold font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-400 border border-teal-500/20 tracking-wider">
              NEW
            </span>
            <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-teal-400 transition-all" />
          </div>
        </button>
      </div>

      {/* 1.7 Gia sư tiếng Anh qua ảnh (Vũ khí hạng nặng) */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          📸 Vũ khí hạng nặng Gen Z
        </label>
        <button
          onClick={() => setMode('camera_tutor')}
          className={`w-full p-3.5 rounded-xl flex items-center justify-between transition-all duration-300 border cursor-pointer relative overflow-hidden group ${
            mode === 'camera_tutor'
              ? 'bg-gradient-to-r from-amber-500/15 to-rose-500/10 border-amber-500/40 shadow-lg shadow-amber-500/5'
              : 'bg-slate-950/40 dark:bg-slate-950/60 border-white/5 hover:border-amber-500/30 hover:bg-slate-900/40'
          }`}
        >
          {/* Glowing backdrops */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all duration-300 pointer-events-none" />
          
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${
              mode === 'camera_tutor'
                ? 'bg-amber-500/25 text-amber-400 scale-105'
                : 'bg-slate-800/50 text-slate-400 group-hover:text-amber-400 group-hover:bg-amber-500/10'
            }`}>
              <Camera className="h-4.5 w-4.5" />
            </div>
            <div className="text-left">
              <span className={`text-xs font-bold uppercase tracking-wide block ${
                mode === 'camera_tutor' ? 'text-amber-400' : 'text-slate-200'
              }`}>
                GIA SƯ AI QUA ẢNH
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                Chụp & Giải Ngữ Pháp Ngay
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[9px] font-extrabold font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 tracking-wider animate-pulse">
              VIRAL
            </span>
            <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-amber-400 transition-all" />
          </div>
        </button>
      </div>

      {/* 2. Vocabulary Category selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          Vocabulary Category
        </label>
        <div className="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto pr-1">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-sm font-medium border transition-all duration-200 cursor-pointer btn-depress ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-500/10 to-violet-500/10 border-teal-500/30 text-teal-400 font-semibold'
                    : 'bg-slate-900/10 dark:bg-slate-900/40 border-transparent text-slate-400 hover:bg-slate-800/20 hover:text-slate-300 hover:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {getCategoryIcon(cat.icon)}
                  <span className="truncate max-w-[160px] md:max-w-none">{cat.label}</span>
                </div>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-sm shadow-teal-400/50" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Progress tracking */}
      <div className="flex flex-col gap-2.5 p-4 rounded-xl bg-slate-950/30 dark:bg-slate-950/40 border border-white/5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-400">Category Progress</span>
          <span className="text-teal-400 font-mono">{progressPercent}%</span>
        </div>
        
        {/* Progress bar background */}
        <div className="w-full h-2.5 bg-slate-900 dark:bg-slate-900/80 rounded-full overflow-hidden border border-white/5">
          <div 
            className="h-full bg-gradient-to-r from-teal-500 to-violet-500 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-400/80" />
            <span>Mastered: {masteredCount}/{totalCount}</span>
          </div>
          <span>Remaining: {totalCount - masteredCount}</span>
        </div>
      </div>
    </div>
  );
};
