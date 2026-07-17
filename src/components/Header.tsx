import React from 'react';
import { Sun, Moon, Flame, GraduationCap, Cloud, Trophy, Waves, Sparkles } from 'lucide-react';
import { AppTheme, AppMode } from '../types';

interface HeaderProps {
  theme: AppTheme;
  toggleTheme: () => void;
  setTheme?: (theme: AppTheme) => void;
  streak: number;
  onOpenAuth: () => void;
  currentUser?: any;
  setMode?: (mode: AppMode) => void;
  currentMode?: AppMode;
  onOpenPromo?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  theme, 
  toggleTheme, 
  setTheme,
  streak, 
  onOpenAuth, 
  currentUser,
  setMode,
  currentMode,
  onOpenPromo
}) => {
  return (
    <header className="w-full flex items-center justify-between p-4 md:px-6 rounded-2xl glass-panel mb-4 md:mb-6 transition-all duration-300">
      {/* Brand logo */}
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-xl bg-gradient-to-tr from-teal-400 to-violet-500 text-white flex items-center justify-center shadow-lg shadow-teal-500/10">
          <GraduationCap className="h-6 w-6" id="logo-icon" />
        </div>
        <div className="flex flex-col">
          <span className="font-display font-extrabold text-lg md:text-xl tracking-tight bg-gradient-to-r from-teal-400 via-emerald-400 to-violet-400 bg-clip-text text-transparent">
            FlashCard Pro
          </span>
          <span className="text-[10px] font-mono opacity-60 uppercase tracking-widest leading-none">
            Flasher
          </span>
        </div>
      </div>

      {/* Control Buttons & Streak */}
      <div className="flex items-center gap-3 md:gap-4">
        {/* Streak indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 animate-pulse">
          <Flame className="h-4.5 w-4.5 fill-orange-500/20 stroke-[2.5]" />
          <span className="font-mono font-bold text-sm">
            {streak} {streak === 1 ? 'Day' : 'Days'}
          </span>
        </div>

        {/* Cinematic 3D Promo Intro */}
        {onOpenPromo && (
          <button
            onClick={onOpenPromo}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-teal-500/15 via-emerald-500/10 to-violet-500/10 border border-teal-500/30 hover:border-teal-500/60 text-teal-300 hover:text-teal-200 transition-all duration-300 cursor-pointer btn-depress shadow-lg shadow-teal-500/5"
          >
            <Sparkles className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span>Trải nghiệm 3D</span>
          </button>
        )}

        {/* Quick Access Leaderboard */}
        {setMode && (
          <button
            onClick={() => setMode('leaderboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
              currentMode === 'leaderboard'
                ? 'bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border border-yellow-500/40 text-yellow-400 shadow-md shadow-yellow-500/5'
                : 'bg-slate-500/10 hover:bg-yellow-500/10 hover:text-yellow-400 border border-transparent hover:border-yellow-500/20 text-slate-300'
            }`}
          >
            <Trophy className={`h-4 w-4 ${currentMode === 'leaderboard' ? 'animate-bounce text-yellow-400' : 'text-slate-400 hover:text-yellow-400'}`} />
            <span className="hidden sm:inline">Bảng Xếp Hạng</span>
          </button>
        )}

        {/* Auth / Cloud Sync Button */}
        <button
          onClick={onOpenAuth}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-500/10 border border-teal-500/25 text-teal-400 hover:bg-teal-500/20 cursor-pointer btn-depress transition-all duration-300"
          id="auth-trigger"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
          </span>
          <Cloud className="h-4 w-4" />
          <span>{currentUser ? `Chào, ${currentUser.email.split('@')[0]}` : 'Đăng nhập & Đồng bộ'}</span>
        </button>

        {/* Multi-theme Selector */}
        <div className="flex items-center gap-1 p-1.5 bg-slate-500/5 dark:bg-slate-950/40 rounded-xl border border-slate-500/10 dark:border-white/5 shadow-inner">
          <button
            onClick={() => setTheme && setTheme('dark')}
            className={`p-2 rounded-lg transition-all duration-200 cursor-pointer btn-depress ${
              theme === 'dark'
                ? 'bg-slate-800 text-amber-400 border border-slate-700/50 shadow-md scale-105'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/20'
            }`}
            title="Giao diện Tối"
          >
            <Moon className="h-4 w-4" />
          </button>
          <button
            onClick={() => setTheme && setTheme('light')}
            className={`p-2 rounded-lg transition-all duration-200 cursor-pointer btn-depress ${
              theme === 'light'
                ? 'bg-white text-amber-500 border border-slate-200 shadow-md scale-105'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/50'
            }`}
            title="Giao diện Sáng"
          >
            <Sun className="h-4 w-4" />
          </button>
          <button
            onClick={() => setTheme && setTheme('ocean')}
            className={`p-2 rounded-lg transition-all duration-200 cursor-pointer btn-depress ${
              theme === 'ocean'
                ? 'bg-[#0284c7]/15 text-[#0284c7] border border-[#0284c7]/30 shadow-md scale-105 font-bold'
                : 'text-slate-400 hover:text-[#0284c7] hover:bg-[#0284c7]/10'
            }`}
            title="Giao diện Gió Biển (Ocean)"
          >
            <Waves className="h-4 w-4" />
          </button>
          <button
            onClick={() => setTheme && setTheme('lavender')}
            className={`p-2 rounded-lg transition-all duration-200 cursor-pointer btn-depress ${
              theme === 'lavender'
                ? 'bg-[#7c3aed]/15 text-[#7c3aed] border border-[#7c3aed]/30 shadow-md scale-105 font-bold'
                : 'text-slate-400 hover:text-[#7c3aed] hover:bg-[#7c3aed]/10'
            }`}
            title="Giao diện Lavender (Lavender)"
          >
            <Sparkles className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
