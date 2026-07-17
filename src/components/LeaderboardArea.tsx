import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Award, Timer, Sparkles, LogIn, ChevronRight, History, Calendar, 
  HelpCircle, Star, ArrowUpRight, Zap, Play, CheckCircle2, ShieldAlert, Settings, 
  MousePointer, FileCode, Check, RefreshCw, Layers
} from 'lucide-react';

interface LeaderboardAreaProps {
  currentUser: any;
  userTokens: number;
  onOpenAuth: () => void;
  streak: number;
  lastActiveDate: string;
  onStreakUpdate: () => Promise<void>;
  clickCount: number;
  keypressCount: number;
  hasScrolled: boolean;
  focusSeconds: number;
  hasMasteredWord: boolean;
  isClientActiveUse: boolean;
}

interface LeaderboardEntry {
  rank?: number;
  name: string;
  email?: string;
  tokens: number;
  correctRate: number;
  isSelf?: boolean;
}

export const LeaderboardArea: React.FC<LeaderboardAreaProps> = ({
  currentUser,
  userTokens,
  onOpenAuth,
  streak,
  lastActiveDate,
  onStreakUpdate,
  clickCount,
  keypressCount,
  hasScrolled,
  focusSeconds,
  hasMasteredWord,
  isClientActiveUse
}) => {
  const [activeTab, setActiveTab] = useState<'ranks' | 'streak_engine'>('ranks');
  const [selectedMonth, setSelectedMonth] = useState<'current' | '06-2026' | '05-2026'>('current');
  const [timeRemaining, setTimeRemaining] = useState('');

  // Simulator State
  const [simCurrentTime, setSimCurrentTime] = useState(() => new Date().toISOString().split('T')[0]);
  const [simLastActiveDate, setSimLastActiveDate] = useState(() => {
    // default yesterday
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  });
  const [simCurrentStreak, setSimCurrentStreak] = useState(3);
  const [simIsActiveUse, setSimIsActiveUse] = useState(true);

  const [apiRequestJson, setApiRequestJson] = useState<string>('');
  const [apiResponseJson, setApiResponseJson] = useState<string>('');
  const [apiResponseData, setApiResponseData] = useState<any>(null);
  const [isSimLoading, setIsSimLoading] = useState(false);

  // 1. Live Countdown to 1st of next month
  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
      const diffMs = nextMonth.getTime() - now.getTime();

      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

      setTimeRemaining(`${days} ngày ${hours} giờ ${minutes} phút ${seconds} giây`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  // 2. Pre-seeded other students to build a competitive feel
  const baseStudents: LeaderboardEntry[] = [
    { name: 'Nguyễn Trần Hải', email: 'hai.nguyen@edu.vn', tokens: 148, correctRate: 98.2 },
    { name: 'Phạm Minh Hoàng', email: 'hoang.pm@edu.vn', tokens: 124, correctRate: 95.0 },
    { name: 'Lê Thị Hồng', email: 'hong.le@edu.vn', tokens: 95, correctRate: 91.8 },
    { name: 'Trần Văn Nam', email: 'nam.tran@edu.vn', tokens: 72, correctRate: 88.5 },
    { name: 'Nguyễn Thị Mai', email: 'mai.nguyen@edu.vn', tokens: 58, correctRate: 90.0 },
    { name: 'Vũ Anh Tuấn', email: 'tuan.vu@edu.vn', tokens: 45, correctRate: 86.4 },
  ];

  const pastMonthsData = {
    '06-2026': [
      { name: 'Phạm Minh Hoàng', tokens: 210, correctRate: 96.8 },
      { name: 'Nguyễn Trần Hải', tokens: 195, correctRate: 97.4 },
      { name: 'Vũ Anh Tuấn', tokens: 180, correctRate: 92.5 },
      { name: 'Lê Thị Hồng', tokens: 165, correctRate: 89.0 },
      { name: 'Trần Văn Nam', tokens: 120, correctRate: 85.0 }
    ],
    '05-2026': [
      { name: 'Nguyễn Trần Hải', tokens: 245, correctRate: 98.0 },
      { name: 'Lê Thị Hồng', tokens: 200, correctRate: 93.4 },
      { name: 'Trần Văn Nam', tokens: 185, correctRate: 89.2 },
      { name: 'Phạm Minh Hoàng', tokens: 170, correctRate: 91.0 },
      { name: 'Nguyễn Thị Mai', tokens: 110, correctRate: 87.5 }
    ]
  };

  const getCurrentLeaderboard = (): LeaderboardEntry[] => {
    let list = [...baseStudents];
    if (currentUser) {
      list.push({
        name: currentUser.email.split('@')[0],
        email: currentUser.email,
        tokens: userTokens,
        correctRate: 92.0,
        isSelf: true
      });
    }

    return list.sort((a, b) => {
      if (b.tokens !== a.tokens) return b.tokens - a.tokens;
      return b.correctRate - a.correctRate;
    }).map((item, index) => ({ ...item, rank: index + 1 }));
  };

  const currentLeaderboard = getCurrentLeaderboard();
  const selfRankInfo = currentLeaderboard.find(item => item.isSelf);

  // Trigger POST API simulation to /api/streak
  const handleRunSimulation = async (
    customTime?: string,
    customLastActive?: string | null,
    customStreak?: number,
    customActiveUse?: boolean
  ) => {
    setIsSimLoading(true);

    const timeVal = customTime !== undefined ? customTime : simCurrentTime;
    const lastActiveVal = customLastActive !== undefined ? customLastActive : simLastActiveDate;
    const streakVal = customStreak !== undefined ? customStreak : simCurrentStreak;
    const activeVal = customActiveUse !== undefined ? customActiveUse : simIsActiveUse;

    const payload = {
      current_time_local: timeVal,
      last_activity_date_local: lastActiveVal || null,
      current_streak_count: streakVal,
      is_active_use: activeVal
    };

    setApiRequestJson(JSON.stringify(payload, null, 2));
    setApiResponseJson('');
    setApiResponseData(null);

    try {
      const res = await fetch('/api/streak', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setApiResponseJson(JSON.stringify(data, null, 2));
        setApiResponseData(data);
      } else {
        const errData = await res.json();
        setApiResponseJson(JSON.stringify(errData, null, 2));
      }
    } catch (err: any) {
      setApiResponseJson(JSON.stringify({ error: err.message || 'Lỗi mạng hoặc server' }, null, 2));
    } finally {
      setIsSimLoading(false);
    }
  };

  // Run initial simulation on load so sandbox is populated
  useEffect(() => {
    handleRunSimulation();
  }, []);

  // Quick preset loader helper
  const applyPreset = (type: 'consecutive' | 'sameday' | 'missed' | 'passive') => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    let time = todayStr;
    let lastActive: string | null = '';
    let curStreak = 3;
    let active = true;

    if (type === 'consecutive') {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      lastActive = yesterday.toISOString().split('T')[0];
      curStreak = 3;
      active = true;
    } else if (type === 'sameday') {
      lastActive = todayStr;
      curStreak = 4;
      active = true;
    } else if (type === 'missed') {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      lastActive = threeDaysAgo.toISOString().split('T')[0];
      curStreak = 4;
      active = true;
    } else if (type === 'passive') {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      lastActive = yesterday.toISOString().split('T')[0];
      curStreak = 3;
      active = false;
    }

    setSimCurrentTime(time);
    setSimLastActiveDate(lastActive);
    setSimCurrentStreak(curStreak);
    setSimIsActiveUse(active);

    handleRunSimulation(time, lastActive, curStreak, active);
  };

  return (
    <div className="flex flex-col h-full gap-5 text-slate-100" id="leaderboard-area-container">
      
      {/* Upper Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
        <button
          onClick={() => setActiveTab('ranks')}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'ranks'
              ? 'border-yellow-400 text-yellow-400 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Trophy className="h-4 w-4" />
          <span>Bảng Xếp Hạng</span>
        </button>
        <button
          onClick={() => setActiveTab('streak_engine')}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'streak_engine'
              ? 'border-teal-400 text-teal-400 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings className="h-4 w-4 text-teal-400" />
          <span>Động Cơ Tính Streak</span>
          <span className="text-[9px] font-mono font-bold bg-teal-400/10 text-teal-300 border border-teal-400/20 px-1.5 py-0.5 rounded-full">
            REAL API
          </span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'ranks' ? (
          <motion.div
            key="ranks-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-5 h-full"
          >
            {/* Header section with switch tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono text-yellow-400 font-semibold tracking-widest uppercase block mb-1">
                  Student Leaderboard
                </span>
                <h2 className="text-2xl font-display font-extrabold text-slate-100 flex items-center gap-2">
                  <Trophy className="h-6 w-6 text-yellow-400 animate-pulse" />
                  Đường Đua Học Viên
                </h2>
              </div>

              {/* History Switcher Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-950/40 rounded-xl border border-white/5 self-start">
                <button
                  onClick={() => setSelectedMonth('current')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    selectedMonth === 'current'
                      ? 'bg-yellow-500/15 border border-yellow-500/20 text-yellow-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Tháng Này
                </button>
                <button
                  onClick={() => setSelectedMonth('06-2026')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    selectedMonth === '06-2026'
                      ? 'bg-teal-500/15 border border-teal-500/20 text-teal-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  T6/2026
                </button>
                <button
                  onClick={() => setSelectedMonth('05-2026')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    selectedMonth === '05-2026'
                      ? 'bg-teal-500/15 border border-teal-500/20 text-teal-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  T5/2026
                </button>
              </div>
            </div>

            {/* Countdown Reset Banner */}
            {selectedMonth === 'current' && (
              <div className="flex items-center gap-3 p-3 bg-violet-950/20 border border-violet-500/10 rounded-xl">
                <Timer className="h-5 w-5 text-violet-400 shrink-0" />
                <div className="text-xs">
                  <span className="text-slate-400 block font-medium">Bảng xếp hạng reset về 0 trong:</span>
                  <span className="font-mono font-extrabold text-violet-400">{timeRemaining}</span>
                </div>
                <div className="ml-auto text-[10px] bg-violet-400/10 text-violet-300 font-mono px-2 py-0.5 rounded border border-violet-400/10">
                  00:00 Ngày 1
                </div>
              </div>
            )}

            {/* Main Container: Unauthenticated Call to Action vs Leaderboard list */}
            {!currentUser && selectedMonth === 'current' ? (
              <div className="flex flex-col items-center justify-center text-center p-8 bg-slate-900/20 border border-white/5 rounded-2xl min-h-[250px]">
                <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 flex items-center justify-center rounded-full mb-4">
                  <Trophy className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-200 mb-2">Yêu Cầu Đăng Nhập</h3>
                <p className="text-sm text-slate-400 max-w-sm mb-6 leading-relaxed">
                  Học viên thi đấu và lưu điểm số trên Bảng xếp hạng yêu cầu tài khoản để đồng bộ kết quả trực tuyến và bảo vệ điểm tích lũy.
                </p>
                <button
                  onClick={onOpenAuth}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-yellow-500/10 hover:shadow-yellow-500/20 hover:scale-102 transition-all cursor-pointer btn-depress"
                >
                  <LogIn className="h-4.5 w-4.5" />
                  Đăng nhập để đua Top
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* User's Current Live Ranking Card */}
                {selectedMonth === 'current' && currentUser && selfRankInfo && (
                  <div className="p-4 bg-gradient-to-r from-teal-500/10 to-violet-500/10 border border-teal-500/20 rounded-xl flex items-center justify-between shadow-md">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-teal-400/10 border border-teal-400/20 text-teal-400 rounded-full flex items-center justify-center font-display font-extrabold text-lg">
                        #{selfRankInfo.rank}
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-teal-400 font-bold uppercase tracking-wider block">Hạng của bạn</span>
                        <span className="text-sm font-bold text-slate-100">{selfRankInfo.name}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono text-slate-400 block">Tích lũy</span>
                      <span className="text-xl font-display font-black text-teal-400 flex items-center gap-1.5 justify-end">
                        <Star className="h-5 w-5 fill-teal-400/20 text-teal-400 animate-pulse" />
                        {userTokens} Token
                      </span>
                    </div>
                  </div>
                )}

                {/* List display */}
                <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto pr-1">
                  <AnimatePresence mode="popLayout">
                    {(selectedMonth === 'current' ? currentLeaderboard : pastMonthsData[selectedMonth]).map((student, idx) => {
                      const rank = student.rank || (idx + 1);
                      const isTop1 = rank === 1;
                      const isTop2 = rank === 2;
                      const isTop3 = rank === 3;
                      
                      return (
                        <motion.div
                          key={student.name}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2, delay: idx * 0.05 }}
                          className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                            student.isSelf 
                              ? 'bg-teal-500/5 border-teal-400/30' 
                              : 'bg-slate-950/20 dark:bg-slate-950/40 border-white/5 hover:bg-slate-800/10'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-display font-extrabold text-sm ${
                              isTop1 
                                ? 'bg-yellow-400/10 border border-yellow-400/30 text-yellow-400' 
                                : isTop2 
                                ? 'bg-slate-300/10 border border-slate-300/30 text-slate-300' 
                                : isTop3 
                                ? 'bg-amber-600/10 border border-amber-600/30 text-amber-500' 
                                : 'bg-slate-800/30 text-slate-400 border border-transparent'
                            }`}>
                              {isTop1 ? '🥇' : isTop2 ? '🥈' : isTop3 ? '🥉' : rank}
                            </div>

                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-bold text-slate-200">
                                  {student.name}
                                </span>
                                {student.isSelf && (
                                  <span className="text-[9px] font-mono uppercase bg-teal-400/10 text-teal-300 px-1.5 py-0.5 rounded border border-teal-400/10">
                                    Bạn
                                  </span>
                                )}
                                {isTop1 && (
                                  <Zap className="h-3 w-3 text-yellow-400 fill-yellow-400/20" />
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-slate-500">
                                Tỉ lệ làm đúng: {student.correctRate}%
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-sm font-display font-bold text-slate-200 block">
                              {student.tokens} Token
                            </span>
                            <span className="text-[9px] font-mono text-slate-500 block">
                              {student.tokens} Câu Đúng
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Rules Info Footer Accordion style */}
            <div className="mt-auto p-3.5 bg-slate-950/30 border border-white/5 rounded-xl text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-300">
                <HelpCircle className="h-4 w-4 text-violet-400" />
                <span>Quy chế Tính điểm & Reset:</span>
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-400 text-[11px]">
                <li>Mỗi câu trắc nghiệm làm đúng tích lũy <strong className="text-yellow-400">+1 Token</strong>.</li>
                <li>Chỉ học viên đã đăng nhập mới được lưu thông tin và đua Top xếp hạng.</li>
                <li>Hệ thống tự động lưu trữ Top Vinh Danh và Reset điểm về 0 vào <strong className="text-violet-400">00:00 ngày 1 hàng tháng</strong>.</li>
              </ul>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="streak-engine-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-4 text-slate-100"
          >
            {/* Real-time Interaction Monitor Panel */}
            <div className="p-4 bg-teal-950/15 border border-teal-500/25 rounded-2xl">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-teal-400 animate-spin-slow" />
                  <h3 className="font-display font-extrabold text-sm text-teal-300 uppercase tracking-wide">
                    Hệ Thống Giám Sát Hoạt Động Thực Tế (Live Client Monitor)
                  </h3>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border ${
                  isClientActiveUse 
                    ? 'bg-teal-500/10 text-teal-400 border-teal-500/30' 
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse'
                }`}>
                  {isClientActiveUse ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 fill-teal-500/10" />
                      <span>ĐÃ ĐẠT TIÊU CHÍ (ACTIVE)</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="h-3 w-3" />
                      <span>CHƯA ĐỦ TƯƠNG TÁC (PASSIVE)</span>
                    </>
                  )}
                </span>
              </div>

              {/* Grid of indicators */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col justify-between">
                  <span className="text-slate-400 block mb-1">🖱️ Clicks</span>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono font-black text-slate-200 text-lg">{clickCount}</span>
                    <span className="text-[10px] text-slate-500">≥ 3 click</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-teal-400 h-full transition-all duration-300" style={{ width: `${Math.min((clickCount / 3) * 100, 100)}%` }} />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col justify-between">
                  <span className="text-slate-400 block mb-1">⌨️ Phím ấn</span>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono font-black text-slate-200 text-lg">{keypressCount}</span>
                    <span className="text-[10px] text-slate-500">≥ 3 phím</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-teal-400 h-full transition-all duration-300" style={{ width: `${Math.min((keypressCount / 3) * 100, 100)}%` }} />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col justify-between">
                  <span className="text-slate-400 block mb-1">📜 Cuộn trang</span>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-200">{hasScrolled ? 'ĐÃ CUỘN' : 'CHƯA'}</span>
                    <Check className={`h-4 w-4 ${hasScrolled ? 'text-teal-400' : 'text-slate-600'}`} />
                  </div>
                  <div className={`w-full h-1 rounded-full mt-1.5 ${hasScrolled ? 'bg-teal-400' : 'bg-slate-800'}`} />
                </div>

                <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col justify-between">
                  <span className="text-slate-400 block mb-1">⏱️ Đọc sâu</span>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono font-black text-slate-200 text-lg">{focusSeconds}s</span>
                    <span className="text-[10px] text-slate-500">≥ 15s</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-teal-400 h-full transition-all duration-300" style={{ width: `${Math.min((focusSeconds / 15) * 100, 100)}%` }} />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-950/40 rounded-xl border border-white/5 flex flex-col justify-between col-span-2 sm:col-span-1">
                  <span className="text-slate-400 block mb-1">🎓 Đã thuộc từ</span>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-200">{hasMasteredWord ? 'HOÀN THÀNH' : 'CHƯA'}</span>
                    <Check className={`h-4 w-4 ${hasMasteredWord ? 'text-teal-400' : 'text-slate-600'}`} />
                  </div>
                  <div className={`w-full h-1 rounded-full mt-1.5 ${hasMasteredWord ? 'bg-teal-400' : 'bg-slate-800'}`} />
                </div>
              </div>

              {/* Status explanation */}
              <p className="text-[11px] text-teal-300/70 mt-2.5 italic">
                * Ở phiên này: {isClientActiveUse 
                  ? 'Hệ thống đã nhận diện được tương tác học tập thực tế của bạn và tự động gửi payload kích hoạt / duy trì Streak lên Server thành công.' 
                  : 'Trang web mới chỉ ở trạng thái load thụ động. Hãy cuộn màn hình, ấn xem từ vựng hoặc học bài để đạt tiêu chí tương tác duy trì Streak nhé!'}
              </p>
            </div>

            {/* Split Simulator Controls vs HTTP Code Block Payload */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Left Sandbox Control Panel */}
              <div className="p-4 bg-slate-950/30 border border-white/5 rounded-2xl flex flex-col gap-3.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-bold text-sm text-yellow-400 flex items-center gap-1.5">
                    <Layers className="h-4 w-4" />
                    Trình Giả Lập Động Cơ Streak
                  </h4>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Sandbox Environment</span>
                </div>

                {/* Quick Presets selection */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Chọn Kịch Bản Giả Lập Nhanh:</span>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <button
                      onClick={() => applyPreset('consecutive')}
                      className="px-2.5 py-1.5 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 rounded-lg text-left border border-teal-500/20 font-bold transition-all cursor-pointer"
                    >
                      🔥 Hoạt động liên tiếp
                    </button>
                    <button
                      onClick={() => applyPreset('sameday')}
                      className="px-2.5 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-left border border-blue-500/20 font-bold transition-all cursor-pointer"
                    >
                      🔁 Học tiếp trong ngày
                    </button>
                    <button
                      onClick={() => applyPreset('missed')}
                      className="px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-left border border-red-500/20 font-bold transition-all cursor-pointer"
                    >
                      💔 Quên học (Reset streak)
                    </button>
                    <button
                      onClick={() => applyPreset('passive')}
                      className="px-2.5 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 rounded-lg text-left border border-yellow-500/20 font-bold transition-all cursor-pointer"
                    >
                      😴 Mở web thụ động
                    </button>
                  </div>
                </div>

                {/* Manual form inputs */}
                <div className="space-y-2 text-xs border-t border-white/5 pt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-slate-400 block mb-1">Ngày hoạt động (Hôm nay):</label>
                      <input
                        type="text"
                        value={simCurrentTime}
                        onChange={(e) => setSimCurrentTime(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-teal-500/50 outline-none"
                        placeholder="YYYY-MM-DD"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Ngày hoạt động cũ (Gần nhất):</label>
                      <input
                        type="text"
                        value={simLastActiveDate}
                        onChange={(e) => setSimLastActiveDate(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-teal-500/50 outline-none"
                        placeholder="YYYY-MM-DD hoặc bỏ trống"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 items-center">
                    <div>
                      <label className="text-slate-400 block mb-1">Chuỗi ngày hiện tại (Count):</label>
                      <input
                        type="number"
                        value={simCurrentStreak}
                        onChange={(e) => setSimCurrentStreak(parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-slate-900 border border-white/10 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-teal-500/50 outline-none"
                        min="0"
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <input
                        type="checkbox"
                        id="sim_is_active"
                        checked={simIsActiveUse}
                        onChange={(e) => setSimIsActiveUse(e.target.checked)}
                        className="rounded border-white/10 text-teal-500 focus:ring-teal-500 h-4 w-4 bg-slate-900 cursor-pointer"
                      />
                      <label htmlFor="sim_is_active" className="text-slate-300 font-bold select-none cursor-pointer">
                        Đã có tương tác học (Active)?
                      </label>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleRunSimulation()}
                  disabled={isSimLoading}
                  className="w-full py-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-extrabold rounded-xl transition-all shadow-md shadow-teal-500/5 flex items-center justify-center gap-1.5 cursor-pointer text-xs uppercase"
                >
                  <Play className="h-3.5 w-3.5 fill-slate-950 text-transparent" />
                  {isSimLoading ? 'Đang chạy tính toán...' : 'Gửi Request lên Động Cơ API'}
                </button>
              </div>

              {/* Right JSON & HTTP Codes Codeblock panel */}
              <div className="p-4 bg-slate-950/45 border border-white/5 rounded-2xl flex flex-col justify-between text-xs min-h-[280px]">
                <div className="space-y-3 h-full flex flex-col">
                  {/* API Request Block */}
                  <div>
                    <span className="text-[10px] font-mono text-teal-400 font-bold block mb-1">
                      POST /api/streak (JSON Request Payload)
                    </span>
                    <pre className="p-2.5 bg-slate-950 rounded-xl border border-white/5 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-[100px]">
                      {apiRequestJson || '// Đang nạp...'}
                    </pre>
                  </div>

                  {/* API Response Block */}
                  <div className="flex-1 flex flex-col min-h-[110px]">
                    <span className="text-[10px] font-mono text-pink-400 font-bold block mb-1">
                      HTTP Response Payload (JSON)
                    </span>
                    <pre className="p-2.5 bg-slate-950 rounded-xl border border-white/5 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-[120px] flex-1">
                      {apiResponseJson || '// Đang nạp dữ liệu...'}
                    </pre>
                  </div>
                </div>

                {/* Explanation Banner */}
                {apiResponseData && (
                  <div className={`mt-3 p-2.5 rounded-xl border flex items-start gap-2 ${
                    apiResponseData.action === 'INCREMENT_STREAK'
                      ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-300'
                      : apiResponseData.action === 'RESET_STREAK'
                      ? 'bg-rose-950/20 border-rose-500/20 text-rose-300'
                      : 'bg-amber-950/20 border-amber-500/20 text-amber-300'
                  }`}>
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold uppercase text-[9px] block">
                        KẾT QUẢ: {apiResponseData.action} (Streak: {apiResponseData.current_streak_count} ngày)
                      </span>
                      <span className="text-[11px] leading-relaxed block">{apiResponseData.explanation}</span>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Quick Summary of API Logic Rules */}
            <div className="p-3 bg-slate-950/20 border border-white/5 rounded-xl text-[11px] text-slate-400 space-y-1">
              <span className="font-bold text-slate-300 block">Quy tắc Động Cơ Streak (Quyết định bởi Server):</span>
              <ul className="list-disc pl-4 space-y-0.5 text-[10.5px]">
                <li><strong className="text-teal-400">Nếu is_active_use = false:</strong> Không thay đổi chuỗi học, tránh nạp tải ảo do reload tab.</li>
                <li><strong className="text-teal-400">Nếu trùng lặp ngày:</strong> Nhận diện học viên học nhiều phiên trong 1 ngày, giữ nguyên chuỗi.</li>
                <li><strong className="text-teal-400">Nếu cách đúng 1 ngày:</strong> Đạt tiêu chí ngày liên tiếp, cộng dồn +1 vào chuỗi hoạt động.</li>
                <li><strong className="text-teal-400">Nếu quá thời hạn &gt; 1 ngày:</strong> Bị trễ, reset chuỗi ngày hiện tại lập tức về 1 ngày.</li>
              </ul>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
