import React, { useState, useEffect, useRef } from 'react';
import { 
  Swords, MessageSquare, Copy, Share2, Send, Play, CheckCircle2, 
  XCircle, Award, Trophy, Users, ShieldAlert, Sparkles, Smile, 
  UserPlus, RefreshCw, Zap, Flame, Compass, Volume2, VolumeX, Dumbbell
} from 'lucide-react';
import { defaultDatabase } from '../data';
import { VocabItem } from '../types';

interface PvPArenaProps {
  userTokens: number;
  setUserTokens: React.Dispatch<React.SetStateAction<number>>;
  streak: number;
  setStreak: React.Dispatch<React.SetStateAction<number>>;
}

interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'studying' | 'in-battle' | 'offline';
  level: number;
  school: string;
  reputation: number;
}

interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text?: string;
  isSticker?: boolean;
  stickerUrl?: string;
  isInviteCard?: boolean;
  inviteStatus?: 'pending' | 'accepted' | 'declined' | 'expired';
  timestamp: string;
}

export const PvPArena: React.FC<PvPArenaProps> = ({
  userTokens,
  setUserTokens,
  streak,
  setStreak
}) => {
  // --- STATE SYSTEM ---
  const [friends, setFriends] = useState<Friend[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Friend[]>([]);
  const [recommendations, setRecommendations] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch initial friends on mount
  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const res = await fetch('/api/friends/list');
        if (res.ok) {
          const data = await res.json();
          setFriends(data.map((u: any) => ({
            id: u.id,
            name: u.display_name,
            avatar: u.avatar,
            status: u.status,
            level: u.level,
            school: u.school,
            reputation: u.reputation
          })));
        }
      } catch (err) {}
    };

    const fetchRecommendations = async () => {
      try {
        const res = await fetch('/api/friends/recommendations');
        if (res.ok) {
          const data = await res.json();
          setRecommendations(data.map((u: any) => ({
            id: u.id,
            name: u.display_name,
            avatar: u.avatar,
            status: u.status,
            level: u.level,
            school: u.school,
            reputation: u.reputation
          })));
        }
      } catch (err) {}
    };

    fetchFriends();
    fetchRecommendations();
  }, []);

  // Fetch search results on searchQuery change
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/friends/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.map((u: any) => ({
            id: u.id,
            name: u.display_name,
            avatar: u.avatar,
            status: u.status,
            level: u.level,
            school: u.school,
            reputation: u.reputation,
            connection_status: u.connection_status
          })));
        }
      } catch (err) {}
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [chatLogs, setChatLogs] = useState<Record<string, ChatMessage[]>>({
    '1': [
      { id: 'm1', sender: 'them', text: 'Hey! Hôm qua học được nhiều từ vựng IELTS đỉnh quá cậu ơi', timestamp: '09:30' },
      { id: 'm2', sender: 'me', text: 'Tuyệt vời luôn! Vừa lướt flashcard vừa làm quiz cuốn thực sự', timestamp: '09:31' },
      { id: 'm3', sender: 'them', text: 'Vào làm trận PvP đọ tài coi ai lên hạng cao hơn đi ⚡', timestamp: '09:32' }
    ],
    '2': [
      { id: 'm4', sender: 'them', text: 'Tớ vừa cày lên streak 15 ngày rồi nè! Bạn được bao nhiêu rồi?', timestamp: 'Hôm qua' },
      { id: 'm5', sender: 'me', text: 'Ghê vậy, tớ đang cố đuổi theo đây haha', timestamp: 'Hôm qua' }
    ],
    '3': [
      { id: 'm6', sender: 'them', text: 'Đang rảnh nè, làm trận tiếng anh công nghệ không người anh em?', timestamp: '10:05' }
    ]
  });

  const [inputMessage, setInputMessage] = useState('');
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  
  // Game Setup & Lobby States
  const [gameStage, setGameStage] = useState<'hub' | 'lobby' | 'battle' | 'results'>('hub');
  const [lobbyRoomCode, setLobbyRoomCode] = useState('PVP-8274');
  const [selectedCategory, setSelectedCategory] = useState('giao_tiep_hang_ngay');
  const [currentOpponent, setCurrentOpponent] = useState<Friend | null>(null);
  const [isOpponentReady, setIsOpponentReady] = useState(false);
  const [isMeReady, setIsMeReady] = useState(false);
  const [showShareTooltip, setShowShareTooltip] = useState(false);

  // Battle Core States
  const [questions, setQuestions] = useState<VocabItem[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [myScore, setMyScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  
  // Track accuracy history
  const [myHistory, setMyHistory] = useState<('correct' | 'incorrect' | null)[]>([]);
  const [opponentHistory, setOpponentHistory] = useState<('correct' | 'incorrect' | null)[]>([]);
  const [opponentCurrentIdx, setOpponentCurrentIdx] = useState(0);

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  
  // Floating Taunt Emojis
  const [activeTaunts, setActiveTaunts] = useState<{ id: string; emoji: string; x: number; y: number; sender: 'me' | 'them' }[]>([]);

  // Sound triggers state
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Viral text templates
  const viralTemplates = [
    "🔥 Non lắm! Vào đây so trình từ vựng Tiếng Anh xem ai là 'Chiến Thần' nào: [LINK]",
    "🎓 Học tài thi phận? Thách đấu trực tiếp 1-1 Anh ngữ đỉnh cao với mình ngay: [LINK]",
    "⚡ Kẻ hủy diệt ngữ pháp đã xuất hiện! Click ngay để đọ tốc độ từ vựng: [LINK]",
    "👀 15 giây một câu hỏi! Ai sẽ giành lấy rương báu 100 Tokens? Thách đấu đi: [LINK]"
  ];
  const [selectedViralText, setSelectedViralText] = useState(viralTemplates[0]);

  // Audio synths
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) audioCtxRef.current = new AudioContextClass();
    }
  };

  const playBeep = (freq: number, duration: number, type: 'sine' | 'square' | 'triangle' = 'sine') => {
    if (!soundEnabled) return;
    try {
      initAudio();
      if (!audioCtxRef.current) return;
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration + 0.1);
    } catch (e) {}
  };

  // Sticker pack URLs (educative-style cool emojis)
  const stickerPack = [
    '🔥', '🧠', '👑', '💯', '🚀', '🦉', '💥', '✨', '🏆', '🎉', '🌟', '📚'
  ];

  // Profanity filter logic (Vietnamese & English vulgar words)
  const filterProfanity = (text: string): string => {
    const blacklisted = [
      'đm', 'dm', 'vcl', 'cl', 'vl', 'đéo', 'cc', 'fuck', 'shit', 'bitch', 'asshole'
    ];
    let filtered = text;
    blacklisted.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      filtered = filtered.replace(regex, '***');
    });
    return filtered;
  };

  // Trigger floating taunt
  const triggerTaunt = (emoji: string, sender: 'me' | 'them') => {
    const id = Date.now().toString() + Math.random().toString();
    const x = sender === 'me' ? 25 + Math.random() * 15 : 60 + Math.random() * 15;
    const y = 20 + Math.random() * 30;
    
    setActiveTaunts(prev => [...prev, { id, emoji, x, y, sender }]);
    playBeep(440 + Math.random() * 300, 0.2, 'triangle');

    setTimeout(() => {
      setActiveTaunts(prev => prev.filter(t => t.id !== id));
    }, 2000);
  };

  // Opponent simulator: makes moves & answers questions with realistic delays
  useEffect(() => {
    if (gameStage !== 'battle' || isAnswerRevealed || selectedAnswer) return;

    // Simulate opponent answering
    const delay = 3000 + Math.random() * 5000; // 3 to 8 seconds delay
    const timer = setTimeout(() => {
      if (isAnswerRevealed) return;
      
      const currentQuestion = questions[currentQuestionIdx];
      if (!currentQuestion) return;

      // Opponent decides correctness based on level
      const successChance = (currentOpponent?.level || 10) / 22 + 0.5; // level determines chance (max 95%)
      const isCorrect = Math.random() < Math.min(0.95, successChance);
      
      // Update opponent history
      setOpponentHistory(prev => {
        const copy = [...prev];
        copy[currentQuestionIdx] = isCorrect ? 'correct' : 'incorrect';
        return copy;
      });

      // Calculate opponent points based on timing
      if (isCorrect) {
        const timeSpent = 15 - timeLeft;
        const pts = Math.max(10, Math.round(100 - (timeSpent * 5)));
        setOpponentScore(prev => prev + pts);
        playBeep(784, 0.1);
      } else {
        playBeep(196, 0.2, 'square');
      }

      // Simulate occasional opponent taunt on correct answer or when you make a mistake
      if (Math.random() < 0.3) {
        setTimeout(() => {
          const taunts = ['😎', '😏', '⚡', '🔥', '🤪'];
          const randTaunt = taunts[Math.floor(Math.random() * taunts.length)];
          triggerTaunt(randTaunt, 'them');
        }, 1000);
      }

      // Step opponent forward visually
      setOpponentCurrentIdx(prev => prev + 1);

    }, delay);

    return () => clearTimeout(timer);
  }, [gameStage, currentQuestionIdx, selectedAnswer, isAnswerRevealed]);

  // Main game 15-second timer
  useEffect(() => {
    if (gameStage !== 'battle') return;

    if (timeLeft <= 0) {
      handleTimeOut();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 5) {
          // Tension pulse tick
          playBeep(1200, 0.05, 'sine');
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, gameStage]);

  const handleTimeOut = () => {
    // Treat as incorrect
    setSelectedAnswer('');
    setIsAnswerRevealed(true);
    setMyHistory(prev => {
      const copy = [...prev];
      copy[currentQuestionIdx] = 'incorrect';
      return copy;
    });
    playBeep(150, 0.4, 'square');

    // Wait and advance
    setTimeout(() => {
      advanceQuestion();
    }, 2500);
  };

  // Load questions based on category
  const startMatch = (friend: Friend) => {
    const rawList = defaultDatabase[selectedCategory] || defaultDatabase['giao_tiep_hang_ngay'];
    // Shuffle and pick 10 questions
    const shuffled = [...rawList].sort(() => 0.5 - Math.random()).slice(0, 10);
    
    setQuestions(shuffled);
    setCurrentQuestionIdx(0);
    setMyScore(0);
    setOpponentScore(0);
    setTimeLeft(15);
    setMyHistory(Array(10).fill(null));
    setOpponentHistory(Array(10).fill(null));
    setOpponentCurrentIdx(0);
    setSelectedAnswer(null);
    setIsAnswerRevealed(false);

    setGameStage('battle');
    playBeep(880, 0.3);
  };

  const selectAnswerOption = (answerEng: string) => {
    if (isAnswerRevealed || selectedAnswer) return;

    setSelectedAnswer(answerEng);
    setIsAnswerRevealed(true);
    
    const correctAns = questions[currentQuestionIdx].eng;
    const isCorrect = answerEng === correctAns;

    setMyHistory(prev => {
      const copy = [...prev];
      copy[currentQuestionIdx] = isCorrect ? 'correct' : 'incorrect';
      return copy;
    });

    if (isCorrect) {
      const elapsed = 15 - timeLeft;
      const pts = Math.max(10, Math.round(100 - (elapsed * 5)));
      setMyScore(prev => prev + pts);
      playBeep(1046, 0.15, 'sine');
    } else {
      playBeep(220, 0.3, 'square');
    }

    // Auto move opponent to answer if they haven't yet
    if (opponentHistory[currentQuestionIdx] === null) {
      const isOppCorrect = Math.random() < 0.7;
      setOpponentHistory(prev => {
        const copy = [...prev];
        copy[currentQuestionIdx] = isOppCorrect ? 'correct' : 'incorrect';
        return copy;
      });
      if (isCorrect) {
        setOpponentScore(prev => prev + (isOppCorrect ? Math.max(10, Math.round(90 - Math.random() * 30)) : 0));
      }
      setOpponentCurrentIdx(prev => prev + 1);
    }

    // Advance after brief reveal delay
    setTimeout(() => {
      advanceQuestion();
    }, 2500);
  };

  const advanceQuestion = () => {
    if (currentQuestionIdx < 9) {
      setCurrentQuestionIdx(prev => prev + 1);
      setTimeLeft(15);
      setSelectedAnswer(null);
      setIsAnswerRevealed(false);
    } else {
      // Game ended! Compute final streak and tokens
      setGameStage('results');
      
      const won = myScore >= opponentScore;
      if (won) {
        setUserTokens(prev => prev + 25);
        setStreak(prev => prev + 1);
        playBeep(1320, 0.5);
      } else {
        setStreak(0);
        playBeep(330, 0.5, 'square');
      }
    }
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !selectedFriend) return;

    const filtered = filterProfanity(inputMessage);
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'me',
      text: filtered,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatLogs(prev => ({
      ...prev,
      [selectedFriend.id]: [...(prev[selectedFriend.id] || []), newMsg]
    }));
    setInputMessage('');
    playBeep(600, 0.05);

    // Simulate instant friendly reply
    setTimeout(() => {
      const replies = [
        "Hay quá cậu ơi! 🔥",
        "Ui xịn đét! Làm trận PvP so trình liền nào!",
        "Ok luôn nha cậu!",
        "Chờ xíu, tớ đang cày nốt từ vựng bên Flashcard lật 3D rồi tớ rep nha."
      ];
      const botReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'them',
        text: replies[Math.floor(Math.random() * replies.length)],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatLogs(prev => ({
        ...prev,
        [selectedFriend.id]: [...(prev[selectedFriend.id] || []), botReply]
      }));
      playBeep(520, 0.08);
    }, 1500);
  };

  const handleSendSticker = (sticker: string) => {
    if (!selectedFriend) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'me',
      isSticker: true,
      text: sticker,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatLogs(prev => ({
      ...prev,
      [selectedFriend.id]: [...(prev[selectedFriend.id] || []), newMsg]
    }));
    setShowStickerPicker(false);
    playBeep(700, 0.05);

    // Friend replies with sticker
    setTimeout(() => {
      const botSticker = stickerPack[Math.floor(Math.random() * stickerPack.length)];
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'them',
        isSticker: true,
        text: botSticker,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatLogs(prev => ({
        ...prev,
        [selectedFriend.id]: [...(prev[selectedFriend.id] || []), botMsg]
      }));
    }, 1000);
  };

  const handleSendInviteCard = () => {
    if (!selectedFriend) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'me',
      isInviteCard: true,
      inviteStatus: 'pending',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatLogs(prev => ({
      ...prev,
      [selectedFriend.id]: [...(prev[selectedFriend.id] || []), newMsg]
    }));
    playBeep(900, 0.1);

    // Simulate friend accepting invite after 1.5 seconds
    setTimeout(() => {
      setChatLogs(prev => {
        const copy = { ...prev };
        const msgs = copy[selectedFriend.id] || [];
        const updated = msgs.map(m => m.isInviteCard ? { ...m, inviteStatus: 'accepted' as const } : m);
        copy[selectedFriend.id] = updated;
        return copy;
      });

      // Show accepted text and trigger lobby transition
      const successMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: 'them',
        text: 'Tớ chấp nhận lời mời! Kéo tớ vào lobby đi cậu! 🚀',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatLogs(prev => ({
        ...prev,
        [selectedFriend.id]: [...(prev[selectedFriend.id] || []), successMsg]
      }));

      // Automatically open match lobby
      setCurrentOpponent(selectedFriend);
      setIsOpponentReady(false);
      setIsMeReady(false);
      setGameStage('lobby');

      // Simulate guest readying up after 3 seconds in lobby
      setTimeout(() => {
        setIsOpponentReady(true);
        playBeep(660, 0.15);
      }, 3000);

    }, 2000);
  };

  const handleInviteUser = async (targetId: string) => {
    try {
      const res = await fetch('/api/friends/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_user_id: targetId })
      });
      if (res.ok) {
        // Update connection status locally in search results
        setSearchResults(prev => prev.map(item => {
          if (item.id === targetId) {
            return { ...item, connection_status: 'PENDING' };
          }
          return item;
        }));
        
        // Also update in recommendations if present
        setRecommendations(prev => prev.map(item => {
          if (item.id === targetId) {
            return { ...item, connection_status: 'PENDING' };
          }
          return item;
        }));

        playBeep(880, 0.1);
      }
    } catch (err) {}
  };

  const handleAddFriend = async () => {
    if (!searchQuery.trim()) return;
    
    // Attempt exact username match via API search
    try {
      const res = await fetch(`/api/friends/search?q=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          const matchedUser = data[0];
          await handleInviteUser(matchedUser.id);
        } else {
          // Fallback dummy friend if no backend match found
          const newFriend: Friend = {
            id: (friends.length + 1).toString(),
            name: searchQuery,
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop',
            status: 'online',
            level: 1,
            school: 'THCS Thăng Long',
            reputation: 10
          };
          setFriends(prev => [...prev, newFriend]);
        }
      }
    } catch (err) {}
    
    setSearchQuery('');
    playBeep(880, 0.1);
  };

  const handleCopyRoomCode = () => {
    navigator.clipboard.writeText(lobbyRoomCode);
    setShowShareTooltip(true);
    playBeep(950, 0.08);
    setTimeout(() => setShowShareTooltip(false), 2000);
  };

  // Gamified descriptive title helper
  const getGamifiedTitle = (score: number, oppScore: number, history: any[]) => {
    const acc = history.filter(h => h === 'correct').length * 10;
    if (score > oppScore) {
      if (acc === 100) return 'Chiến Thần Từ Vựng 👑';
      return 'Kẻ Hủy Diệt Ngữ Pháp ⚡';
    } else {
      if (acc >= 50) return 'Học Tài Thi Phận 📚';
      return 'Chúa Tể Đoán Mò 🦉';
    }
  };

  return (
    <div className="flex flex-col h-full text-slate-100 p-1" id="pvp-arena-container">
      
      {/* 1. TOP HEADER SUMMARY INFOBAR */}
      <div className="flex items-center justify-between mb-4 bg-slate-900/60 p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-teal-400 to-violet-500 text-slate-950 font-bold">
            <Swords className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-base md:text-lg leading-tight text-white flex items-center gap-2">
              PvP Arena & Hub Xã Hội
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 uppercase tracking-widest animate-pulse">
                Gaming Real-time
              </span>
            </h2>
            <p className="text-xs text-slate-400">Kết nối bạn bè, trò chuyện & so trình Anh ngữ trực tiếp</p>
          </div>
        </div>

        {/* Global Sound & Tokens view */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 hover:bg-slate-800 rounded-xl transition-all cursor-pointer text-slate-400 hover:text-white"
            title="Âm thanh"
          >
            {soundEnabled ? <Volume2 className="h-4.5 w-4.5" /> : <VolumeX className="h-4.5 w-4.5" />}
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/60 border border-white/5 font-mono text-sm">
            <span className="text-amber-400 font-extrabold">🪙 {userTokens}</span>
            <span className="text-slate-500">|</span>
            <span className="text-orange-400 font-extrabold">🔥 {streak} ngày</span>
          </div>
        </div>
      </div>

      {/* --- STAGE A: SOCIAL HUB & CHAT (DEFAULT HUB) --- */}
      {gameStage === 'hub' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[600px] md:h-[650px]">
          
          {/* LEFT: FRIEND LIST & FINDER (4 Columns) */}
          <div className="lg:col-span-5 bg-slate-900/40 rounded-3xl p-5 border border-white/5 flex flex-col justify-between overflow-hidden">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-teal-400" /> Bạn Bè & Trạng Thái ({friends.length})
                </span>
                <span className="text-[10px] bg-teal-500/10 text-teal-300 px-2 py-0.5 rounded-full border border-teal-500/20 font-semibold uppercase tracking-wider">
                  Trực tuyến
                </span>
              </div>

              {/* Add friend input */}
              <div className="flex gap-2 mb-4.5">
                <input
                  type="text"
                  placeholder="Nhập ID, tên lớp hoặc tên bạn bè..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-slate-950/60 border border-white/5 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-teal-500/40 placeholder-slate-500"
                />
                <button
                  onClick={handleAddFriend}
                  className="px-3.5 bg-gradient-to-r from-teal-400 to-emerald-400 hover:scale-102 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-all btn-depress"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Kết bạn</span>
                </button>
              </div>

              {/* Class Recommendation Suggestion badge */}
              <div className="mb-4 bg-slate-950/40 p-2.5 rounded-xl border border-dashed border-white/5">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block mb-1">Gợi ý bạn bè cùng trường THCS Lê Quý Đôn:</span>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => setSearchQuery('MinhChau_9A')} className="text-[10px] bg-slate-800/60 border border-white/5 px-2 py-1 rounded-lg text-slate-300 hover:text-white cursor-pointer hover:border-teal-500/20">
                    + MinhChau_9A
                  </button>
                  <button onClick={() => setSearchQuery('QuangHai_LQD')} className="text-[10px] bg-slate-800/60 border border-white/5 px-2 py-1 rounded-lg text-slate-300 hover:text-white cursor-pointer hover:border-teal-500/20">
                    + QuangHai_LQD
                  </button>
                </div>
              </div>

              {/* Friend or Search results listing */}
              <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1">
                {isLoading && (
                  <div className="text-center py-6 text-xs text-slate-400">Đang tìm kiếm đấu thủ...</div>
                )}
                
                {!isLoading && searchQuery.trim() !== '' && searchResults.length === 0 && (
                  <div className="text-center py-6 text-xs text-slate-400">Không tìm thấy người dùng phù hợp</div>
                )}

                {!isLoading && searchQuery.trim() !== '' && searchResults.map(res => {
                  const statusColors = {
                    online: 'bg-emerald-400 shadow-emerald-400/50',
                    studying: 'bg-amber-400 shadow-amber-400/50 animate-pulse',
                    'in-battle': 'bg-red-400 shadow-red-400/50 animate-bounce',
                    offline: 'bg-slate-600'
                  };

                  return (
                    <div
                      key={res.id}
                      className="w-full p-3 rounded-2xl border bg-slate-950/20 border-white/5 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img src={res.avatar} alt={res.name} className="w-10 h-10 rounded-full object-cover border border-white/10" />
                          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${statusColors[res.status] || 'bg-slate-600'}`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-xs text-white">{res.name}</span>
                            <span className="text-[9px] font-mono font-extrabold bg-violet-500/10 text-violet-400 px-1 py-0.2 rounded border border-violet-500/20">
                              Lv.{res.level}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 truncate max-w-[130px] block">{res.school}</span>
                        </div>
                      </div>

                      <div className="text-right flex items-center gap-2">
                        {res.connection_status === 'ACCEPTED' ? (
                          <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                            Bạn bè
                          </span>
                        ) : res.connection_status === 'PENDING' ? (
                          <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20">
                            Đã gửi
                          </span>
                        ) : (
                          <button
                            onClick={() => handleInviteUser(res.id)}
                            className="text-[10px] font-bold text-slate-950 bg-teal-400 hover:bg-teal-300 px-3 py-1.5 rounded-lg transition-all cursor-pointer btn-depress"
                          >
                            + Kết bạn
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {searchQuery.trim() === '' && friends.length === 0 && (
                  <div className="text-center py-6 text-xs text-slate-500">
                    Chưa có bạn bè trực tuyến. Gõ tìm bạn ở trên hoặc mời từ danh sách gợi ý!
                  </div>
                )}

                {searchQuery.trim() === '' && friends.map(friend => {
                  const isSelected = selectedFriend?.id === friend.id;
                  
                  // Status helper
                  const statusColors = {
                    online: 'bg-emerald-400 shadow-emerald-400/50',
                    studying: 'bg-amber-400 shadow-amber-400/50 animate-pulse',
                    'in-battle': 'bg-red-400 shadow-red-400/50 animate-bounce',
                    offline: 'bg-slate-600'
                  };

                  const statusLabels = {
                    online: 'Trực tuyến',
                    studying: 'Đang học bài',
                    'in-battle': 'Đang thách đấu ⚔️',
                    offline: 'Ngoại tuyến'
                  };

                  return (
                    <button
                      key={friend.id}
                      onClick={() => setSelectedFriend(friend)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center justify-between ${
                        isSelected 
                          ? 'bg-gradient-to-r from-teal-500/10 to-violet-500/5 border-teal-500/30 shadow-md'
                          : 'bg-slate-950/20 border-transparent hover:bg-slate-950/50 hover:border-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img src={friend.avatar} alt={friend.name} className="w-10 h-10 rounded-full object-cover border border-white/10" />
                          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${statusColors[friend.status]}`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-xs text-white">{friend.name}</span>
                            <span className="text-[9px] font-mono font-extrabold bg-violet-500/10 text-violet-400 px-1 py-0.2 rounded border border-violet-500/20">
                              Lv.{friend.level}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 truncate max-w-[130px] block">{friend.school}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[9px] block font-mono text-slate-500">{statusLabels[friend.status]}</span>
                        <span className="text-[10px] font-bold text-yellow-400">⭐ {friend.reputation} RP</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Challenge Lobby match button */}
            <button
              onClick={() => {
                // Pick random friend to simulate lobby
                const activeOnes = friends.filter(f => f.status === 'online' || f.status === 'studying');
                const opp = activeOnes[Math.floor(Math.random() * activeOnes.length)] || friends[0];
                setCurrentOpponent(opp);
                setIsOpponentReady(false);
                setIsMeReady(false);
                setGameStage('lobby');

                // Simulate friend joining and readying up
                setTimeout(() => {
                  setIsOpponentReady(true);
                  playBeep(660, 0.15);
                }, 4000);
              }}
              className="w-full mt-4 py-3 bg-gradient-to-r from-teal-400 via-emerald-400 to-violet-500 hover:scale-102 text-slate-950 font-extrabold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-teal-500/10 cursor-pointer transition-all btn-depress"
            >
              <Swords className="h-4 w-4" />
              <span>Tạo phòng & Chờ bạn bè vào</span>
            </button>
          </div>

          {/* RIGHT: LIVE CHAT AREA (7 Columns) */}
          <div className="lg:col-span-7 bg-slate-900/40 rounded-3xl border border-white/5 flex flex-col overflow-hidden h-full">
            {selectedFriend ? (
              <div className="flex flex-col h-full justify-between">
                
                {/* Chat Partner Info Header */}
                <div className="px-5 py-3.5 bg-slate-950/40 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={selectedFriend.avatar} alt={selectedFriend.name} className="w-8.5 h-8.5 rounded-full object-cover" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs">{selectedFriend.name}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      </div>
                      <span className="text-[9px] font-mono text-slate-400">Trường: {selectedFriend.school}</span>
                    </div>
                  </div>

                  {/* High-impact SHORTCUT PvP invite button inside chat! */}
                  <button
                    onClick={handleSendInviteCard}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-red-500/25 to-orange-500/20 hover:scale-102 border border-red-500/40 hover:border-red-500/70 text-red-300 hover:text-white cursor-pointer transition-all duration-300 shadow-md animate-pulse"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>Thách đấu ngay ⚔️</span>
                  </button>
                </div>

                {/* Message Log List */}
                <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-slate-950/20 max-h-[380px] md:max-h-[430px]">
                  {(chatLogs[selectedFriend.id] || []).map((msg) => {
                    const isMe = msg.sender === 'me';
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                        <div className={`max-w-[80%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          
                          {/* Message bubble */}
                          {msg.isSticker ? (
                            <span className="text-4xl filter drop-shadow-md py-1">{msg.text}</span>
                          ) : msg.isInviteCard ? (
                            /* Interative Invite Card markup */
                            <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 border-2 border-red-500/40 p-4.5 rounded-2xl shadow-xl w-64 md:w-72 flex flex-col gap-3">
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-red-500/20 text-red-400">
                                  <Swords className="h-4 w-4 animate-bounce" />
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-bold text-white block">Lời Mời Thách Đấu</span>
                                  <span className="text-[9px] font-mono text-slate-400 uppercase">Chủ đề: Giao tiếp hàng ngày</span>
                                </div>
                              </div>

                              <p className="text-[11px] text-slate-300 text-left bg-slate-950/40 p-2 rounded-lg">
                                {isMe 
                                  ? `Bạn đã gửi lời mời thách đấu đến ${selectedFriend.name}...`
                                  : `${selectedFriend.name} thách thức bạn so tài 10 câu hỏi!`
                                }
                              </p>

                              {/* Action buttons inside Card */}
                              <div className="flex gap-2">
                                {msg.inviteStatus === 'pending' ? (
                                  <>
                                    <button 
                                      onClick={() => {
                                        // Simulator accepted trigger
                                        setCurrentOpponent(selectedFriend);
                                        setGameStage('lobby');
                                        setTimeout(() => {
                                          setIsOpponentReady(true);
                                        }, 2000);
                                      }}
                                      className="flex-1 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white font-extrabold text-[11px] rounded-lg text-center cursor-pointer hover:opacity-90 transition-all uppercase"
                                    >
                                      Chấp nhận
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setChatLogs(prev => {
                                          const copy = { ...prev };
                                          copy[selectedFriend.id] = (copy[selectedFriend.id] || []).map(m => m.id === msg.id ? { ...m, inviteStatus: 'declined' as const } : m);
                                          return copy;
                                        });
                                      }}
                                      className="px-3 py-2 bg-slate-800 text-slate-300 font-bold text-[11px] rounded-lg text-center cursor-pointer hover:bg-slate-700 transition-all uppercase"
                                    >
                                      Từ chối
                                    </button>
                                  </>
                                ) : msg.inviteStatus === 'accepted' ? (
                                  <span className="w-full text-center py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold uppercase rounded-lg">
                                    ✓ Đã chấp nhận - Đang chuyển hướng...
                                  </span>
                                ) : (
                                  <span className="w-full text-center py-1.5 bg-slate-800 text-slate-500 font-mono text-[10px] uppercase rounded-lg">
                                    ✗ Đối phương đã từ chối hoặc hết hạn
                                  </span>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                              isMe 
                                ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-medium rounded-tr-none'
                                : 'bg-slate-800/80 text-slate-100 rounded-tl-none border border-white/5'
                            }`}>
                              {msg.text}
                            </div>
                          )}

                          {/* Timestamp */}
                          <span className="text-[9px] font-mono text-slate-500 mt-1">{msg.timestamp}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Input Text box & Emojis picker panel */}
                <div className="p-4 bg-slate-950/40 border-t border-white/5 relative">
                  
                  {/* Sticker Picker drawer overlay */}
                  {showStickerPicker && (
                    <div className="absolute bottom-full left-4 mb-2 bg-slate-900 border border-white/10 p-3 rounded-2xl shadow-xl w-60 z-20">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Stickers độc quyền:</span>
                        <button onClick={() => setShowStickerPicker(false)} className="text-xs text-slate-500 hover:text-white">✕</button>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        {stickerPack.map((sticker) => (
                          <button
                            key={sticker}
                            onClick={() => handleSendSticker(sticker)}
                            className="text-2xl p-1.5 hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
                          >
                            {sticker}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowStickerPicker(!showStickerPicker)}
                      className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-xl transition-all cursor-pointer"
                      title="Gửi sticker độc quyền"
                    >
                      <Smile className="h-5 w-5" />
                    </button>
                    
                    <input
                      type="text"
                      placeholder="Viết tin nhắn cho bạn bè... (Hệ thống tự lọc từ thô tục)"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1 bg-slate-900 border border-white/5 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-teal-500/40"
                    />

                    <button
                      onClick={handleSendMessage}
                      className="p-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 rounded-xl cursor-pointer transition-all btn-depress"
                      title="Gửi tin nhắn"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500">
                <MessageSquare className="h-16 w-16 text-slate-700 mb-4 animate-bounce" />
                <h3 className="font-display font-extrabold text-base text-slate-300 mb-1">Chưa Chọn Người Trò Chuyện</h3>
                <p className="text-xs max-w-sm text-slate-400">
                  Hãy nhấn chọn một người bạn từ danh sách bên trái hoặc nhấn "Tạo phòng nhanh" để bắt đầu hành trình thách đấu đỉnh cao.
                </p>
              </div>
            )}
          </div>
        </div>
      )}


      {/* --- STAGE B: INTERACTIVE MATCH LOBBY (MÀN HÌNH 1) --- */}
      {gameStage === 'lobby' && currentOpponent && (
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col gap-6 animate-fade-in">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div>
              <span className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-bold">Màn Hình 1 • Phòng Chờ Trực Tiếp</span>
              <h3 className="font-display font-extrabold text-lg md:text-xl text-white">Chờ Đấu Thủ Sẵn Sàng</h3>
            </div>
            
            <button
              onClick={() => setGameStage('hub')}
              className="px-3.5 py-1.5 bg-slate-800 text-xs font-bold rounded-lg cursor-pointer hover:bg-slate-700 text-slate-300"
            >
              Thoát ra Hub
            </button>
          </div>

          {/* Core visual layout: 2 Avatars facing each other */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            {/* Host: Me (5 Columns) */}
            <div className="md:col-span-5 bg-slate-950/40 p-5 rounded-2xl border border-white/5 flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute top-2 left-2 text-[9px] font-mono px-2 py-0.5 rounded bg-teal-500/10 text-teal-400 border border-teal-500/20 uppercase tracking-wider font-bold">
                Chủ Phòng
              </div>

              <div className="w-20 h-20 rounded-full border-4 border-teal-400/40 shadow-xl overflow-hidden mb-3 relative">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop" alt="Me" className="w-full h-full object-cover" />
              </div>

              <h4 className="font-display font-black text-sm text-white">Học Sinh Ưu Tú (Bạn)</h4>
              <p className="text-[10px] font-mono text-slate-400">THPT Chuyên Hà Nội-Amsterdam</p>
              
              <div className="mt-4 px-3.5 py-1 bg-teal-400/10 border border-teal-400/20 rounded-full text-[10px] text-teal-300 font-extrabold uppercase">
                {isMeReady ? '✓ Sẵn sàng' : 'Chờ sẵn sàng...'}
              </div>
            </div>

            {/* VS CENTER ICON (2 Columns) */}
            <div className="md:col-span-2 flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center animate-pulse shadow-lg text-red-400 font-display font-extrabold text-sm tracking-tighter">
                VS
              </div>
              <span className="text-[10px] font-mono text-slate-500 mt-2">10 Câu Hỏi</span>
            </div>

            {/* Guest: Opponent (5 Columns) */}
            <div className="md:col-span-5 bg-slate-950/40 p-5 rounded-2xl border border-white/5 flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute top-2 right-2 text-[9px] font-mono px-2 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20 uppercase tracking-wider font-bold">
                Khách mời
              </div>

              <div className="w-20 h-20 rounded-full border-4 border-violet-400/40 shadow-xl overflow-hidden mb-3">
                <img src={currentOpponent.avatar} alt={currentOpponent.name} className="w-full h-full object-cover" />
              </div>

              <h4 className="font-display font-black text-sm text-white">{currentOpponent.name}</h4>
              <p className="text-[10px] font-mono text-slate-400">{currentOpponent.school}</p>
              
              <div className={`mt-4 px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                isOpponentReady 
                  ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400' 
                  : 'bg-slate-800 text-slate-500 animate-pulse'
              }`}>
                {isOpponentReady ? '✓ Đã sẵn sàng' : 'Đang đợi chuẩn bị...'}
              </div>
            </div>

          </div>

          {/* Lobby settings, quick links and code copier */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/40 p-5 rounded-2xl border border-white/5">
            
            {/* Left Column: Match configurations */}
            <div className="flex flex-col gap-3">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Thiết lập bộ câu hỏi:</span>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => {
                    setSelectedCategory('giao_tiep_hang_ngay');
                    playBeep(440, 0.08);
                  }}
                  className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === 'giao_tiep_hang_ngay'
                      ? 'bg-gradient-to-r from-teal-500/15 to-violet-500/10 border-teal-500/40 text-teal-300'
                      : 'bg-slate-900/40 border-transparent text-slate-400 hover:bg-slate-800/40'
                  }`}
                >
                  💬 Giao tiếp hàng ngày (10 câu - 15 giây/câu)
                </button>
                <button
                  onClick={() => {
                    setSelectedCategory('tieng_anh_cong_nghe');
                    playBeep(440, 0.08);
                  }}
                  className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === 'tieng_anh_cong_nghe'
                      ? 'bg-gradient-to-r from-teal-500/15 to-violet-500/10 border-teal-500/40 text-teal-300'
                      : 'bg-slate-900/40 border-transparent text-slate-400 hover:bg-slate-800/40'
                  }`}
                >
                  💻 Từ vựng tiếng Anh công nghệ (10 câu)
                </button>
                <button
                  onClick={() => {
                    setSelectedCategory('tu_vung_ielts_cao_cap');
                    playBeep(440, 0.08);
                  }}
                  className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === 'tu_vung_ielts_cao_cap'
                      ? 'bg-gradient-to-r from-teal-500/15 to-violet-500/10 border-teal-500/40 text-teal-300'
                      : 'bg-slate-900/40 border-transparent text-slate-400 hover:bg-slate-800/40'
                  }`}
                >
                  🎓 Từ vựng IELTS cao cấp (10 câu)
                </button>
              </div>
            </div>

            {/* Right Column: Code copiers and Sharing */}
            <div className="flex flex-col gap-3 justify-between">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1 font-bold">Mã phòng / Link mời nhanh:</span>
                <div className="flex gap-2">
                  <div className="flex-1 bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-xs font-mono text-teal-400 flex items-center justify-between">
                    <span>{lobbyRoomCode}</span>
                    <button onClick={handleCopyRoomCode} className="text-slate-400 hover:text-white cursor-pointer" title="Copy mã phòng">
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                  {showShareTooltip && (
                    <span className="absolute mt-10 right-4 text-[10px] font-mono bg-emerald-500 text-slate-950 px-2 py-1 rounded">
                      Đã copy mã!
                    </span>
                  )}
                </div>
              </div>

              {/* Share templates picker for Zalo/Messenger */}
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1 font-bold">Mẫu tin nhắn thách đấu Gen Z siêu hài:</span>
                <div className="flex flex-col gap-2">
                  <select 
                    value={selectedViralText}
                    onChange={(e) => setSelectedViralText(e.target.value)}
                    className="bg-slate-900 border border-white/5 rounded-xl px-2 py-2 text-xs focus:outline-none text-slate-200"
                  >
                    {viralTemplates.map((t, idx) => (
                      <option key={idx} value={t}>{t.substring(0, 40)}...</option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedViralText.replace('[LINK]', `https://ais-dev.run.app/join/${lobbyRoomCode}`));
                      setShowShareTooltip(true);
                      setTimeout(() => setShowShareTooltip(false), 2000);
                      playBeep(1000, 0.1);
                    }}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Copy mẫu & share qua Zalo/Mess</span>
                  </button>
                </div>
              </div>

            </div>

          </div>

          {/* Action Trigger start buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => {
                setIsMeReady(!isMeReady);
                playBeep(880, 0.1);
              }}
              className={`flex-1 py-3.5 rounded-xl text-xs font-extrabold transition-all uppercase tracking-wider btn-depress cursor-pointer ${
                isMeReady 
                  ? 'bg-slate-800 border border-teal-500/40 text-teal-400'
                  : 'bg-teal-400 text-slate-950 font-black'
              }`}
            >
              {isMeReady ? '✓ Đã sẵn sàng' : 'Tôi Sẵn Sàng ⚡'}
            </button>

            <button
              onClick={() => startMatch(currentOpponent)}
              disabled={!isMeReady || !isOpponentReady}
              className={`flex-1 py-3.5 rounded-xl text-xs font-black transition-all uppercase tracking-wider text-center flex items-center justify-center gap-2 btn-depress ${
                isMeReady && isOpponentReady
                  ? 'bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 text-white cursor-pointer shadow-lg shadow-red-500/20'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
              }`}
            >
              <Play className="h-4 w-4" />
              <span>Bắt Đầu Trận Đấu! ⚔️</span>
            </button>
          </div>

        </div>
      )}


      {/* --- STAGE C: PVP BATTLE SCREEN (MÀN HÌNH 2) --- */}
      {gameStage === 'battle' && questions[currentQuestionIdx] && (
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-5 md:p-7 flex flex-col gap-6 animate-fade-in relative overflow-hidden">
          
          {/* Floating Emoji animations rendering */}
          {activeTaunts.map(taunt => (
            <div 
              key={taunt.id}
              className="absolute text-5xl pointer-events-none animate-bounce font-serif z-50 transition-all duration-[2000ms] ease-out select-none"
              style={{
                left: `${taunt.x}%`,
                top: `${taunt.y}%`,
                transform: `scale(${1.2 + Math.random() * 0.4})`
              }}
            >
              {taunt.emoji}
            </div>
          ))}

          {/* 1. REAL-TIME VS STATUS (DUAL PROGRESS HEALTH BARS) - QUAN TRỌNG NHẤT */}
          <div className="bg-slate-950/60 p-4.5 rounded-2xl border border-white/5 flex flex-col gap-3">
            
            {/* Top Name Bar & Current Point Count */}
            <div className="flex items-center justify-between text-xs font-mono font-bold">
              <div className="flex items-center gap-2">
                <span className="text-teal-400">Bạn</span>
                <span className="text-slate-500">|</span>
                <span className="text-white text-sm">{myScore} pts</span>
              </div>
              <div className="text-[10px] uppercase text-slate-500 tracking-widest bg-slate-900 px-3 py-1 rounded-full border border-white/5">
                CÂU {currentQuestionIdx + 1} / 10
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white text-sm">{opponentScore} pts</span>
                <span className="text-slate-500">|</span>
                <span className="text-violet-400">{currentOpponent?.name}</span>
              </div>
            </div>

            {/* Duel Health Progress bar layout */}
            <div className="grid grid-cols-12 gap-3 items-center">
              
              {/* Host Left progress bar */}
              <div className="col-span-5 h-3 bg-slate-900 rounded-full overflow-hidden border border-white/5 flex justify-end">
                <div 
                  className="h-full bg-gradient-to-l from-teal-400 to-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${(currentQuestionIdx + 1) * 10}%` }}
                />
              </div>

              {/* Middle VS Badge & Clock countdown timer */}
              <div className="col-span-2 flex flex-col items-center justify-center relative">
                <div className={`w-11 h-11 rounded-full flex flex-col items-center justify-center font-mono font-black text-xs border-2 shadow-lg transition-all duration-300 ${
                  timeLeft <= 5 
                    ? 'bg-red-500/25 border-red-500 text-red-400 animate-pulse scale-110 shadow-red-500/20'
                    : 'bg-slate-900 border-teal-500/40 text-teal-400'
                }`}>
                  <span>{timeLeft}s</span>
                </div>
              </div>

              {/* Guest Right progress bar */}
              <div className="col-span-5 h-3 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full transition-all duration-300"
                  style={{ width: `${opponentCurrentIdx * 10}%` }}
                />
              </div>

            </div>

            {/* Answer bubble dot history indicators */}
            <div className="flex items-center justify-between text-[11px] font-mono mt-1">
              {/* Host correct list */}
              <div className="flex gap-1">
                {myHistory.map((h, i) => (
                  <span 
                    key={i} 
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${
                      h === 'correct' 
                        ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400' 
                        : h === 'incorrect' 
                          ? 'bg-red-500/25 border-red-500 text-red-400' 
                          : 'bg-slate-800 border-white/5 text-slate-600'
                    }`}
                  >
                    {h === 'correct' ? '✓' : h === 'incorrect' ? '✗' : i + 1}
                  </span>
                ))}
              </div>

              <span className="text-[10px] text-slate-500 uppercase tracking-widest">Tiến độ</span>

              {/* Opponent correct list */}
              <div className="flex gap-1">
                {opponentHistory.map((h, i) => (
                  <span 
                    key={i} 
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${
                      h === 'correct' 
                        ? 'bg-emerald-500/25 border-emerald-500 text-emerald-400' 
                        : h === 'incorrect' 
                          ? 'bg-red-500/25 border-red-500 text-red-400' 
                          : 'bg-slate-800 border-white/5 text-slate-600'
                    }`}
                  >
                    {h === 'correct' ? '✓' : h === 'incorrect' ? '✗' : i + 1}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* 2. CORE QUIZ AREA - Câu hỏi & 4 nút đáp án lớn */}
          <div className="bg-slate-950/20 p-6 rounded-3xl border border-white/5 flex flex-col gap-4 text-center">
            
            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Chọn nghĩa tiếng Anh chính xác của:</span>
              <h2 className="text-3xl font-display font-black text-white mt-1">{questions[currentQuestionIdx].viet}</h2>
              <p className="text-xs text-slate-400 italic mt-1.5 font-mono">Ví dụ ngữ cảnh: "{questions[currentQuestionIdx].example}"</p>
            </div>

            {/* Answer Options buttons grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-4">
              {[questions[currentQuestionIdx].eng, ...questions[currentQuestionIdx].distractors]
                .sort() // random order based on alpha sorting
                .map((option, idx) => {
                  const optionLetters = ['A', 'B', 'C', 'D'];
                  const correctAns = questions[currentQuestionIdx].eng;
                  const isSelected = selectedAnswer === option;
                  
                  // Stylers
                  let btnStyle = 'bg-slate-900 border-white/5 text-slate-300 hover:bg-slate-800/60 hover:border-white/10';
                  
                  if (isAnswerRevealed) {
                    if (option === correctAns) {
                      btnStyle = 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 font-extrabold ring-2 ring-emerald-500/20';
                    } else if (isSelected) {
                      btnStyle = 'bg-red-500/20 border-red-500/60 text-red-300 font-extrabold';
                    } else {
                      btnStyle = 'bg-slate-900 border-transparent text-slate-600 opacity-40';
                    }
                  } else if (isSelected) {
                    btnStyle = 'bg-teal-500/10 border-teal-500/60 text-teal-300 font-extrabold';
                  }

                  return (
                    <button
                      key={option}
                      disabled={isAnswerRevealed}
                      onClick={() => selectAnswerOption(option)}
                      className={`p-4 rounded-2xl border text-left text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center justify-between btn-depress ${btnStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-lg text-xs font-mono font-black flex items-center justify-center border ${
                          isSelected ? 'bg-teal-500/20 border-teal-400' : 'bg-slate-950 border-white/5 text-slate-500'
                        }`}>
                          {optionLetters[idx]}
                        </span>
                        <span className="font-display tracking-tight text-white">{option}</span>
                      </div>

                      {isAnswerRevealed && option === correctAns && (
                        <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase bg-emerald-500/10 px-2 py-0.5 rounded-md">✓ Đúng</span>
                      )}
                      {isAnswerRevealed && isSelected && option !== correctAns && (
                        <span className="text-[10px] font-mono font-bold text-red-400 uppercase bg-red-500/10 px-2 py-0.5 rounded-md">✗ Sai</span>
                      )}
                    </button>
                  );
                })}
            </div>

          </div>

          {/* 3. QUICK TAUNT EMOJIS COMPONENT ("CÀ KHỊA" LAUNCHER) */}
          <div className="bg-slate-950/40 px-5 py-3 rounded-2xl border border-white/5 flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-yellow-400" /> Thả icon "Cà khịa" nhanh:
            </span>
            <div className="flex gap-2">
              {['😂', '😜', '🔥', '👑', '😭', '❤️'].map(emoji => (
                <button
                  key={emoji}
                  onClick={() => triggerTaunt(emoji, 'me')}
                  className="text-2xl hover:scale-125 transition-all duration-150 cursor-pointer active:scale-95"
                >
                  {emoji}
                </button>
              ))}
            </div>
            <span className="text-[10px] font-mono text-slate-500 hidden md:inline">Click để ném cảm xúc lên đối thủ!</span>
          </div>

        </div>
      )}


      {/* --- STAGE D: VICTORY / DEFEAT RESULTS (MÀN HÌNH KẾT QUẢ) --- */}
      {gameStage === 'results' && currentOpponent && (
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col gap-6 items-center text-center max-w-2xl mx-auto animate-fade-in">
          
          {/* Winner banner state display */}
          {myScore >= opponentScore ? (
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-gradient-to-tr from-yellow-400 via-amber-400 to-orange-500 rounded-full flex items-center justify-center text-slate-950 shadow-2xl shadow-yellow-500/20 mb-4 animate-bounce">
                <Trophy className="h-10 w-10" />
              </div>
              <h2 className="text-3xl font-display font-black bg-gradient-to-r from-yellow-400 via-amber-300 to-orange-400 bg-clip-text text-transparent uppercase tracking-tight">
                VICTORY! CHIẾN THẮNG
              </h2>
              <p className="text-xs font-mono text-slate-400 uppercase mt-1 tracking-widest">Bạn đã đè bẹp đối thủ xuất sắc!</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-18 h-18 bg-red-500/15 border-2 border-red-500/40 text-red-400 rounded-full flex items-center justify-center mb-4 shadow-xl">
                <Flame className="h-8 w-8 animate-pulse" />
              </div>
              <h2 className="text-3xl font-display font-black text-red-400 uppercase tracking-tight">
                DEFEAT! THẤT BẠI
              </h2>
              <p className="text-xs font-mono text-slate-400 uppercase mt-1 tracking-widest">Đừng nản chí! Học tập là một hành trình dài.</p>
            </div>
          )}

          {/* Descriptive title assignments */}
          <div className="bg-slate-950/60 px-5 py-2.5 rounded-xl border border-white/5 text-sm font-bold text-teal-400 tracking-wide mt-2">
            Danh hiệu đạt được: <span className="text-white underline">{getGamifiedTitle(myScore, opponentScore, myHistory)}</span>
          </div>

          {/* Score metrics comparisons table */}
          <div className="w-full bg-slate-950/40 rounded-2xl border border-white/5 p-5 mt-3">
            <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-3 font-bold text-left">Thống kê chỉ số:</h4>
            
            <div className="grid grid-cols-3 gap-3 text-center border-b border-white/5 pb-3.5">
              <div>
                <span className="text-[10px] font-mono text-slate-500 block">ĐIỂM BẠN</span>
                <span className="text-xl font-display font-black text-white">{myScore} pts</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 block">CHỦ ĐỀ</span>
                <span className="text-xs font-mono font-bold text-teal-400 block truncate mt-1">
                  {selectedCategory === 'giao_tiep_hang_ngay' ? 'Giao Tiếp' : selectedCategory === 'tieng_anh_cong_nghe' ? 'Công Nghệ' : 'IELTS'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 block">ĐIỂM ĐỐI THỦ</span>
                <span className="text-xl font-display font-black text-slate-400">{opponentScore} pts</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 text-xs font-mono">
              <div className="text-left flex flex-col gap-1.5 border-r border-white/5 pr-3">
                <span className="text-[10px] text-slate-500 uppercase">Độ chính xác của bạn:</span>
                <span className="font-bold text-white text-sm">
                  {myHistory.filter(h => h === 'correct').length * 10}% ({myHistory.filter(h => h === 'correct').length}/10)
                </span>
              </div>
              <div className="text-right flex flex-col gap-1.5 pl-3">
                <span className="text-[10px] text-slate-500 uppercase">Đối thủ chính xác:</span>
                <span className="font-bold text-slate-300 text-sm">
                  {opponentHistory.filter(h => h === 'correct').length * 10}% ({opponentHistory.filter(h => h === 'correct').length}/10)
                </span>
              </div>
            </div>
          </div>

          {/* Coins and token reward status cards */}
          <div className="grid grid-cols-2 gap-3.5 w-full">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 flex flex-col items-center">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">Tokens kiếm được:</span>
              <span className="text-lg font-display font-black text-amber-400 mt-1">
                {myScore >= opponentScore ? '+25 Tokens 🪙' : '+5 Tokens 🪙'}
              </span>
            </div>
            <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 flex flex-col items-center">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">Uy tín học thuật:</span>
              <span className="text-lg font-display font-black text-violet-400 mt-1">
                {myScore >= opponentScore ? '+15 RP ⭐' : '+5 RP ⭐'}
              </span>
            </div>
          </div>

          {/* Social share widget for Gen Z */}
          <div className="w-full bg-slate-950/50 p-4 rounded-2xl border border-dashed border-white/5 flex flex-col gap-2 text-left">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-bold">Chia sẻ chiến tích - Gáy với nhóm lớp:</span>
            <div className="flex gap-2">
              <input 
                type="text" 
                readOnly
                value={`🏆 Tao vừa đè bẹp ${currentOpponent.name} với số điểm ${myScore} ở trận đấu Anh Ngữ PvP đỉnh cao của Flashcard Pro! Ai muốn solo rũ kèo bơi hết vào đây!`}
                className="flex-1 bg-slate-900 text-xs px-3 py-2 rounded-xl text-slate-300 border border-white/5"
              />
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`🏆 Tao vừa đè bẹp ${currentOpponent.name} với số điểm ${myScore} ở trận đấu Anh Ngữ PvP đỉnh cao của Flashcard Pro! Ai muốn solo rũ kèo bơi hết vào đây!`);
                  playBeep(900, 0.1);
                  alert('Đã copy tin nhắn khoe chiến tích vào Clipboard! Hãy mang đi dán ở Zalo/Messenger lớp nha!');
                }}
                className="px-3 bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold text-xs rounded-xl cursor-pointer"
              >
                Copy
              </button>
            </div>
          </div>

          {/* Final Action Options */}
          <div className="flex gap-3 w-full">
            <button
              onClick={() => {
                // Return to lobby for revenge match
                setIsMeReady(false);
                setIsOpponentReady(false);
                setGameStage('lobby');
                playBeep(880, 0.1);

                // Simulate friend readying up after 2.5s
                setTimeout(() => {
                  setIsOpponentReady(true);
                  playBeep(660, 0.15);
                }, 2500);
              }}
              className="flex-1 py-3 bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl uppercase btn-depress cursor-pointer"
            >
              Tái đấu liền! 🔄
            </button>
            <button
              onClick={() => {
                setGameStage('hub');
                playBeep(600, 0.1);
              }}
              className="px-6 py-3 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl uppercase cursor-pointer"
            >
              Về Hub xã hội
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
