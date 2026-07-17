import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, RotateCcw, ChevronRight, 
  ChevronLeft, Sparkles, GraduationCap, Trophy, Globe, 
  Compass, Layout, Smartphone, HelpCircle, Eye, EyeOff
} from 'lucide-react';

interface PromoVideo3DProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Scene {
  id: number;
  title: string;
  subtitle: string;
  duration: number; // in seconds
}

export const PromoVideo3D: React.FC<PromoVideo3DProps> = ({ isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentScene, setCurrentScene] = useState(0);
  const [progress, setProgress] = useState(0); // Progress percentage of current scene (0 to 100)
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  
  // Custom manual interactive 3D angle control (for scene panels)
  const [mouseRotX, setMouseRotX] = useState(0);
  const [mouseRotY, setMouseRotY] = useState(0);
  const isDragging = useRef(false);
  const prevMouseCoords = useRef({ x: 0, y: 0 });

  // Web Audio Context for synthesizer
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Speech voice list
  const [viVoice, setViVoice] = useState<SpeechSynthesisVoice | null>(null);

  const scenes: Scene[] = [
    {
      id: 0,
      title: "Gamification EdTech Pro",
      subtitle: "Chào mừng bạn đến với Flashcard Pro - nền tảng EdTech Gamification thế hệ mới, tích hợp thẻ học 3D, Đấu trường PvP thời gian thực và Trợ lý Gia sư AI giải đề siêu tốc.",
      duration: 6
    },
    {
      id: 1,
      title: "Học Thuật Tương Tác 3D",
      subtitle: "Trải nghiệm học từ vựng trực quan với thẻ 3D lật xoay mượt mà, hỗ trợ phát âm chuẩn xác, phiên âm IPA quốc tế và ví dụ ngữ cảnh sinh động.",
      duration: 6
    },
    {
      id: 2,
      title: "Đấu Trường PvP & Chat Real-Time",
      subtitle: "Tham gia thách đấu từ vựng kịch tính 1v1 theo thời gian thực, giao tiếp qua PvP Chat bảo mật cao và tích lũy Token nâng hạng danh vọng trên Bảng xếp hạng.",
      duration: 6
    },
    {
      id: 3,
      title: "Trắc Nghiệm Gamification",
      subtitle: "Học tập không nhàm chán với chế độ Quiz làm bài tập phong phú, trả lời đúng để nhận ngay Token thưởng và bứt phá điểm số cá nhân.",
      duration: 6
    },
    {
      id: 4,
      title: "Bảng Xếp Hạng Quốc Học",
      subtitle: "Cạnh tranh lành mạnh cùng bạn bè bốn phương trên Bảng xếp hạng vinh danh học thuật, tích lũy điểm số để ghi danh bảng vàng trạng nguyên.",
      duration: 6
    },
    {
      id: 5,
      title: "Gia Sư AI Camera Solver",
      subtitle: "Tính năng bứt phá học thuật: Chỉ cần chụp ảnh hoặc tải lên đề bài khó, Gia sư AI thông minh sẽ tức tốc phân tích, dịch nghĩa và giải thích chi tiết từng bước cho bạn.",
      duration: 6
    },
    {
      id: 6,
      title: "AI Translate & Đọc Học Thuật",
      subtitle: "Nâng tầm kỹ năng đọc hiểu văn bản chuyên ngành với bảng dịch thông minh AI, hỗ trợ dịch song ngữ chuẩn xác và tra cứu từ vựng tức thì.",
      duration: 6
    },
    {
      id: 7,
      title: "An Ninh Tối Đa & Đa Giao Diện",
      subtitle: "Vận hành an toàn 24/7 với hệ thống bảo mật đường truyền WSS, Rate Limit chống spam và 4 bộ giao diện tuyệt đẹp tùy biến theo phong cách cá nhân.",
      duration: 6
    },
    {
      id: 8,
      title: "Khởi Đầu Hành Trình",
      subtitle: "Hành trình vạn dặm bắt đầu từ một bước chân. Hãy sở hữu ngay tài khoản Flashcard Pro để bứt phá giới hạn ngôn ngữ ngay hôm nay!",
      duration: 6
    }
  ];

  // Initialize Web Audio API safely
  const initAudioCtx = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Sound Synthesis helper 1: Deep cinematic hit for Intro
  const playCinematicHit = () => {
    try {
      initAudioCtx();
      if (!audioCtxRef.current) return;
      
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 1.5);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 1.5);

      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 2.0);
    } catch (e) {
      console.warn("Synth hit sound blocked by browser privacy rules until interaction", e);
    }
  };

  // Sound Synthesis helper 2: Upward transition sweep
  const playTransitionSweep = () => {
    try {
      initAudioCtx();
      if (!audioCtxRef.current) return;
      
      const ctx = audioCtxRef.current;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(200, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 1.0);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(400, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 1.0);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 1.2);
      osc2.stop(ctx.currentTime + 1.2);
    } catch (e) {}
  };

  // Sound Synthesis helper 3: High chimes/sparkle
  const playSparkleSound = () => {
    try {
      initAudioCtx();
      if (!audioCtxRef.current) return;

      const ctx = audioCtxRef.current;
      const playTone = (freq: number, delay: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.3);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.4);
      };

      playTone(880, 0);
      playTone(1100, 0.1);
      playTone(1320, 0.2);
      playTone(1650, 0.3);
    } catch (e) {}
  };

  // Pronounce subtitles in Vietnamese using Web Speech Synthesis API
  const speakSceneSubtitle = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    utterance.rate = 1.0;

    if (viVoice) {
      utterance.voice = viVoice;
    } else {
      const voices = window.speechSynthesis.getVoices();
      const foundVi = voices.find(v => v.lang.startsWith('vi'));
      if (foundVi) {
        setViVoice(foundVi);
        utterance.voice = foundVi;
      }
    }

    window.speechSynthesis.speak(utterance);
  };

  // Load Vietnamese voices on component mount
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        const foundVi = voices.find(v => v.lang.startsWith('vi'));
        if (foundVi) setViVoice(foundVi);
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Sync sound trigger to scene shifts
  useEffect(() => {
    if (!isOpen) return;

    if (currentScene === 0) {
      playCinematicHit();
    } else if (currentScene === 2) {
      playSparkleSound();
    } else {
      playTransitionSweep();
    }

    speakSceneSubtitle(scenes[currentScene].subtitle);
  }, [currentScene, isOpen]);

  // Voice toggle listener
  useEffect(() => {
    if (voiceEnabled && isOpen) {
      speakSceneSubtitle(scenes[currentScene].subtitle);
    } else {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    }
  }, [voiceEnabled]);

  // Main Player Timeline Loop
  useEffect(() => {
    if (!isPlaying || !isOpen) return;

    const intervalMs = 30; // ~33fps
    const sceneDurationMs = scenes[currentScene].duration * 1000;
    const progressStep = (intervalMs / sceneDurationMs) * 100;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          // Transition to next scene
          setCurrentScene(prevScene => {
            const next = prevScene + 1;
            if (next >= scenes.length) {
              setIsPlaying(false);
              return 0; // wrap back
            }
            return next;
          });
          return 0;
        }
        return prev + progressStep;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, currentScene, isOpen]);

  // Reset interactive angle when turning off interactive mode
  useEffect(() => {
    if (!isInteractive) {
      setMouseRotX(0);
      setMouseRotY(0);
    }
  }, [isInteractive]);

  // Pause playback if modal is closed
  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } else {
      setIsPlaying(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentSceneData = scenes[currentScene];

  // Mouse drag handlers for manual 3D orbit
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isInteractive) return;
    isDragging.current = true;
    prevMouseCoords.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !isInteractive) return;
    const deltaX = e.clientX - prevMouseCoords.current.x;
    const deltaY = e.clientY - prevMouseCoords.current.y;
    
    setMouseRotY(prev => prev + deltaX * 0.4);
    setMouseRotX(prev => Math.max(-45, Math.min(45, prev - deltaY * 0.4)));

    prevMouseCoords.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Playback control functions
  const handlePlayPause = () => {
    initAudioCtx();
    setIsPlaying(!isPlaying);
  };

  const handleRewind = () => {
    setProgress(0);
    if (currentScene > 0) {
      setCurrentScene(prev => prev - 1);
    } else {
      setCurrentScene(scenes.length - 1);
    }
  };

  const handleForward = () => {
    setProgress(0);
    setCurrentScene(prev => (prev + 1) % scenes.length);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/95 backdrop-blur-xl animate-fade-in text-slate-100 font-sans">
      
      {/* Cinematic Grid Lines Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-950/60 to-slate-950 pointer-events-none" />

      {/* Main Player Box */}
      <div className="relative w-full max-w-5xl bg-slate-900/60 border border-slate-700/40 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[95vh] md:h-[82vh]">
        
        {/* TOP STATUS BAR */}
        <div className="flex items-center justify-between px-4 py-3 md:px-6 md:py-4 bg-slate-900/80 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-teal-500/20 text-teal-400">
              <GraduationCap className="h-4.5 w-4.5 md:h-5 md:w-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-xs md:text-sm tracking-tight bg-gradient-to-r from-teal-400 to-violet-400 bg-clip-text text-transparent">
                Flashcard Pro Cinematic Showcase
              </span>
              <span className="text-[8px] md:text-[9px] font-mono opacity-50 tracking-wider">
                VERSION 3D PROMO PRESENTATION • HD 60FPS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <span className="hidden xs:flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] md:text-[10px] font-mono font-bold uppercase animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              Live rendering
            </span>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors duration-200 cursor-pointer"
            >
              <svg className="h-4.5 w-4.5 md:h-5 md:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* CENTER STAGE: 3D GRAPHIC PREVIEW CANVAS */}
        <div 
          className="flex-1 relative flex items-center justify-center p-4 md:p-6 overflow-hidden bg-slate-950/40 select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ cursor: isInteractive ? 'grab' : 'default' }}
        >
          {/* Subtle scene identifier overlay */}
          <div className="absolute top-4 left-4 md:left-6 text-[10px] md:text-xs font-mono text-slate-500/80 uppercase tracking-widest">
            SCENE {currentScene + 1}: {currentSceneData.title}
          </div>

          {/* Interactive Hint Indicator */}
          <button
            onClick={() => setIsInteractive(!isInteractive)}
            className={`absolute top-4 right-4 md:right-6 flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] md:text-[11px] font-mono transition-all duration-300 shadow-md ${
              isInteractive 
                ? 'bg-teal-500/10 border-teal-500/40 text-teal-400'
                : 'bg-slate-800/50 border-slate-700/30 text-slate-400 hover:text-slate-200 hover:border-slate-500/30'
            }`}
          >
            {isInteractive ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            <span>{isInteractive ? 'Tương tác: Bật' : 'Tương tác: Tắt'}</span>
          </button>

          {/* Core Rotating 3D Projections */}
          <div 
            className="perspective-container relative w-full max-w-lg h-[240px] md:h-[280px] flex items-center justify-center transition-transform duration-700 ease-out [--promo-3d-scale:0.7] min-[400px]:[--promo-3d-scale:0.85] sm:[--promo-3d-scale:1.0]"
            style={{
              transform: `perspective(1000px) scale(var(--promo-3d-scale, 1)) rotateX(${isInteractive ? mouseRotX : 10 + Math.sin(Date.now() / 2000) * 4}deg) rotateY(${isInteractive ? mouseRotY : Math.sin(Date.now() / 3500) * 15}deg)`
            }}
          >
            {/* Ambient Holographic Ring Grid under panels */}
            <div className="absolute w-[360px] h-[360px] rounded-full border border-teal-500/5 bg-teal-500/[0.005] [transform:rotateX(90deg)_translateZ(-80px)] pointer-events-none flex items-center justify-center">
              <div className="w-[240px] h-[240px] rounded-full border border-violet-500/10 border-dashed animate-spin-slow" />
            </div>

            {/* SCENE 0: HOME / BRAND INTRO */}
            {currentScene === 0 && (
              <div className="absolute w-[270px] sm:w-72 h-[260px] sm:h-72 bg-gradient-to-br from-slate-900/90 to-slate-950/90 border-2 border-teal-500/30 rounded-[2rem] p-5 sm:p-6 shadow-2xl flex flex-col items-center justify-center gap-4 sm:gap-5 glass-panel">
                <div className="relative p-4 sm:p-5 rounded-2xl bg-gradient-to-tr from-teal-400 via-emerald-400 to-violet-500 text-slate-950 shadow-xl shadow-teal-500/20 animate-bounce">
                  <GraduationCap className="h-10 w-10 sm:h-12 sm:w-12" />
                  <Sparkles className="absolute -top-1 -right-1 h-4 w-4 sm:h-5 sm:w-5 text-amber-300 animate-pulse" />
                </div>
                <div className="text-center">
                  <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight bg-gradient-to-r from-teal-400 to-violet-400 bg-clip-text text-transparent">
                    Flashcard Pro
                  </h1>
                  <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-1">
                    Next-Gen Gamified EdTech
                  </p>
                </div>
                <div className="w-full flex flex-col gap-1.5 text-center text-[9px] sm:text-[10px] font-mono text-slate-400 bg-slate-950/60 rounded-xl p-2 sm:p-2.5 border border-slate-800">
                  <span className="text-teal-400">⚡ Real-time PvP Arena & Chat</span>
                  <span className="text-violet-400">📸 AI Camera Question Solver</span>
                </div>
              </div>
            )}

            {/* SCENE 1: 3D FLASHCARD SCREEN */}
            {currentScene === 1 && (
              <div className="absolute w-[280px] sm:w-80 h-56 bg-slate-900/90 border border-teal-400/30 rounded-[2rem] p-4 sm:p-5 shadow-2xl flex flex-col justify-between glass-panel [transform:rotateY(10deg)]">
                <div className="flex justify-between items-center text-[9px] font-mono opacity-50">
                  <span className="uppercase tracking-wider">Flashcard View</span>
                  <span className="text-teal-400 font-bold">100% Retentive</span>
                </div>
                <div className="text-center my-auto flex flex-col gap-2">
                  <span className="text-2xl sm:text-3xl font-display font-black tracking-wide text-white">
                    Pristine
                  </span>
                  <span className="text-[10px] sm:text-xs font-mono text-slate-400 bg-slate-950/50 px-2 py-0.5 rounded-full w-fit mx-auto">
                    /ˈprɪstiːn/ • Adjective
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-teal-300">
                    Nguyên sơ, thuần khiết
                </span>
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono text-center text-slate-500 italic bg-slate-950/30 p-2 rounded-lg">
                  "The pristine mountains of Ha Giang."
                </div>
              </div>
            )}

            {/* SCENE 2: PVP ARENA & CHAT REAL-TIME */}
            {currentScene === 2 && (
              <div className="absolute w-[290px] sm:w-84 h-68 bg-slate-900/95 border border-violet-400/30 rounded-[2rem] p-4 shadow-2xl flex flex-col justify-between glass-panel">
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="text-violet-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                    PvP Match • 1v1 Arena
                  </span>
                  <span className="text-yellow-400 font-bold flex items-center gap-0.5">
                    <Trophy className="h-3 w-3" /> Token Race
                  </span>
                </div>
                
                {/* PvP Matchup Representation */}
                <div className="flex items-center justify-between gap-2 my-2 bg-slate-950/40 p-2 rounded-xl border border-white/5">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold flex items-center justify-center border border-teal-500/30">You</div>
                    <span className="text-[8px] font-mono text-slate-400 mt-1">Score: 120</span>
                  </div>
                  <div className="text-xs font-mono font-extrabold text-red-400 animate-pulse">VS</div>
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-pink-500/20 text-pink-300 text-xs font-bold flex items-center justify-center border border-pink-500/30">Kaitlyn</div>
                    <span className="text-[8px] font-mono text-slate-400 mt-1">Score: 110</span>
                  </div>
                </div>

                {/* Question Info & Chat bubble mockup */}
                <div className="flex flex-col gap-1.5">
                  <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800 text-[9px] text-slate-300">
                    <span className="text-[8px] font-mono text-slate-500 uppercase block">Trắc nghiệm</span>
                    "What is the synonym of 'Aesthetic'?"
                  </div>
                  
                  {/* Secure PvP Chat bubble */}
                  <div className="self-end bg-teal-500/10 border border-teal-500/20 text-[9px] text-teal-300 px-2 py-1 rounded-lg rounded-tr-none max-w-[80%]">
                    <span className="font-bold text-[7px] text-teal-400 block">WSS Chat (Secure)</span>
                    "Nice try, I will win! ⚡"
                  </div>
                </div>

                <div className="flex items-center justify-between bg-slate-950/50 px-2.5 py-1 rounded-lg border border-white/5 text-[9px] font-mono text-violet-400 mt-1">
                  <span>🔒 Secure Handshake:</span>
                  <span className="text-emerald-400 font-bold">WSS TLS 1.3 Active</span>
                </div>
              </div>
            )}

            {/* SCENE 3: GAMIFIED QUIZ & EXERCISE */}
            {currentScene === 3 && (
              <div className="absolute w-[290px] sm:w-84 h-64 bg-slate-900/95 border border-indigo-400/30 rounded-[2rem] p-4 sm:p-5 shadow-2xl flex flex-col justify-between glass-panel">
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    📖 Practice Mode • Quiz
                  </span>
                  <span className="text-amber-400 font-bold flex items-center gap-0.5">
                    🪙 Streak: 5 Days
                  </span>
                </div>
                
                {/* Question Info */}
                <div className="text-center flex flex-col gap-2.5 my-1">
                  <p className="text-[11px] font-mono text-slate-300">Choose the past participle of "Fly":</p>
                  
                  {/* Options */}
                  <div className="grid grid-cols-2 gap-2 text-left">
                    <div className="p-1.5 rounded-lg bg-slate-950/40 border border-slate-800 text-[9px] opacity-40">A. Flew</div>
                    <div className="p-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[9px] font-bold flex items-center justify-between animate-pulse">
                      <span>B. Flown</span>
                      <span className="text-[7px] bg-emerald-400/20 text-emerald-400 px-1 rounded">✓ +10</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-950/40 border border-slate-800 text-[9px] opacity-40">C. Flying</div>
                    <div className="p-1.5 rounded-lg bg-slate-950/40 border border-slate-800 text-[9px] opacity-40">D. Flyed</div>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-slate-950/50 px-2.5 py-1.5 rounded-xl border border-white/5 text-[9px] font-mono text-indigo-400">
                  <span>🎯 Gamified Exercise:</span>
                  <span className="font-extrabold text-amber-400 flex items-center gap-0.5 animate-pulse">+50 Exp</span>
                </div>
              </div>
            )}

            {/* SCENE 4: NATIONAL LEADERBOARD */}
            {currentScene === 4 && (
              <div className="absolute w-[290px] sm:w-84 h-68 bg-slate-900/95 border border-amber-500/30 rounded-[2rem] p-4 shadow-2xl flex flex-col justify-between glass-panel">
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    🏆 National Leaderboard
                  </span>
                  <span className="text-slate-400">Weekly Season</span>
                </div>

                {/* Leaderboard Podium List */}
                <div className="flex flex-col gap-1.5 my-2">
                  {/* Top 1 */}
                  <div className="flex items-center justify-between p-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[9px] sm:text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">🥇</span>
                      <span className="font-bold text-slate-200">Minh Trí</span>
                      <span className="text-[7px] bg-amber-500/20 text-amber-300 px-1 rounded font-mono">Trạng Nguyên</span>
                    </div>
                    <span className="font-mono text-amber-400 font-bold">2,450 XP</span>
                  </div>

                  {/* Top 2 */}
                  <div className="flex items-center justify-between p-1.5 rounded-xl bg-slate-800/40 border border-white/5 text-[9px] sm:text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">🥈</span>
                      <span className="font-bold text-slate-300">Vy Cửu</span>
                    </div>
                    <span className="font-mono text-slate-400">2,120 XP</span>
                  </div>

                  {/* Top 3 (You) */}
                  <div className="flex items-center justify-between p-1.5 rounded-xl bg-teal-500/15 border-2 border-teal-500/30 text-[9px] sm:text-[10px] animate-pulse">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">🥉</span>
                      <span className="font-extrabold text-teal-300">You (Bạn)</span>
                      <span className="text-[7px] bg-teal-500/20 text-teal-300 px-1 rounded font-mono">On Fire 🔥</span>
                    </div>
                    <span className="font-mono text-teal-400 font-extrabold">1,980 XP</span>
                  </div>
                </div>

                <div className="text-[8px] font-mono text-center text-slate-400">
                  Top 3 vinh danh bảng vàng • Nhận rương báu chủ nhật hàng tuần
                </div>
              </div>
            )}

            {/* SCENE 5: GIA SƯ AI CAMERA SOLVER */}
            {currentScene === 5 && (
              <div className="absolute w-[290px] sm:w-84 h-64 bg-slate-900/95 border border-emerald-400/30 rounded-[2rem] p-4 shadow-2xl flex flex-col justify-between glass-panel">
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    AI Camera Solver
                  </span>
                  <span className="text-slate-400 font-mono">Cost: 3 Req/Min Limit</span>
                </div>

                {/* Simulated Lens View and AI Feedback */}
                <div className="my-auto flex flex-col gap-2">
                  {/* Image Capture Area mockup */}
                  <div className="relative h-20 bg-slate-950/60 border border-emerald-500/20 rounded-xl overflow-hidden flex items-center justify-center">
                    {/* Reticle brackets */}
                    <div className="absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-emerald-400" />
                    <div className="absolute top-1.5 right-1.5 w-2 h-2 border-t border-r border-emerald-400" />
                    <div className="absolute bottom-1.5 left-1.5 w-2 h-2 border-b border-l border-emerald-400" />
                    <div className="absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-emerald-400" />
                    <span className="text-[9px] font-mono text-slate-400 italic">📄 Scanning Math/English assignment...</span>
                    {/* Glowing scanning laser line */}
                    <div className="absolute inset-x-0 h-0.5 bg-emerald-400/50 shadow-md shadow-emerald-400/60 animate-bounce" style={{ animationDuration: '2s' }} />
                  </div>

                  {/* AI Response popup */}
                  <div className="bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20 text-[9px] text-emerald-300 relative">
                    <span className="absolute right-2 top-1 text-[7px] uppercase tracking-wider font-bold text-emerald-400">Gia sư Vy Cửu AI</span>
                    <span className="font-bold block text-white mb-0.5">Lời giải chi tiết:</span>
                    Đáp án đúng là B. Cấu trúc câu điều kiện loại 3 diễn tả sự việc trái ngược quá khứ...
                  </div>
                </div>

                <div className="text-[8px] font-mono text-center text-slate-500">
                  Rate Limited via Redis Token Bucket • Smart Prompt engineering
                </div>
              </div>
            )}

            {/* SCENE 6: AI TRANSLATE SCREEN */}
            {currentScene === 6 && (
              <div className="absolute w-[290px] sm:w-84 h-56 bg-slate-900/95 border border-blue-400/30 rounded-[2rem] p-4 sm:p-5 shadow-2xl flex flex-col justify-between glass-panel">
                <div className="flex justify-between items-center text-[9px] font-mono opacity-50">
                  <span className="uppercase tracking-wider">Holographic Translate</span>
                  <span className="text-blue-400 font-bold flex items-center gap-0.5">
                    <Globe className="h-3 w-3 animate-spin-slow" /> Real-time
                  </span>
                </div>

                <div className="flex flex-col gap-2.5 my-auto">
                  {/* Left Source */}
                  <div className="bg-slate-950/50 p-2 rounded-xl border border-white/5 text-[10px] text-slate-300 relative">
                    <span className="absolute right-2 top-1 text-[8px] uppercase tracking-wider font-bold text-slate-500">English</span>
                    "The breakthrough marks an unprecedented leap in science."
                  </div>
                  {/* Holographic glowing scan line */}
                  <div className="h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent animate-pulse shadow-md" />
                  {/* Right Target */}
                  <div className="bg-teal-500/10 p-2 rounded-xl border border-teal-500/20 text-[10px] text-teal-300 relative">
                    <span className="absolute right-2 top-1 text-[8px] uppercase tracking-wider font-bold text-teal-500">Tiếng Việt</span>
                    "Sự bứt phá đánh dấu một bước nhảy vọt chưa từng có trong khoa học."
                  </div>
                </div>

                <div className="text-[8px] font-mono text-center text-slate-500">
                  Auto Scan Highlighted Text • Instant AI Translations
                </div>
              </div>
            )}

            {/* SCENE 7: SECURITY AND MULTI-THEME */}
            {currentScene === 7 && (
              <div className="absolute w-[280px] sm:w-80 h-64 bg-slate-900/90 border border-slate-700/30 rounded-[2rem] p-4 shadow-2xl flex flex-col justify-between glass-panel">
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="uppercase tracking-wider opacity-50">Infrastructure Protection</span>
                  <span className="text-teal-400 font-bold flex items-center gap-1">
                    🛡️ Web Application Firewall
                  </span>
                </div>

                {/* Overlapping theme cards styled with secure labels */}
                <div className="flex items-center justify-center gap-2.5 my-auto">
                  {/* Security Panel */}
                  <div className="w-24 h-28 rounded-xl bg-slate-950/80 border-2 border-teal-500/30 p-2 flex flex-col justify-between shadow-2xl scale-105 z-10 text-center">
                    <div className="w-8 h-8 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center mx-auto mb-1 border border-teal-500/30">
                      🔒
                    </div>
                    <span className="text-[8px] font-mono text-emerald-400 font-bold block leading-tight">TLS 1.3<br/>HSTS Enforced</span>
                    <span className="text-[7px] font-mono text-slate-500 uppercase tracking-widest mt-1">Secure</span>
                  </div>

                  {/* Theme Ocean Card */}
                  <div className="w-16 h-24 rounded-lg bg-[#ebf3f7] border border-sky-300/30 p-1.5 flex flex-col justify-between shadow-lg scale-95 opacity-60">
                    <div className="h-1.5 w-3 bg-sky-500 rounded-full" />
                    <div className="h-1 w-full bg-sky-300 rounded-full mt-1" />
                    <span className="text-[8px] font-mono text-[#1c2e3d]">Ocean</span>
                  </div>

                  {/* Theme Lavender Card */}
                  <div className="w-16 h-24 rounded-lg bg-[#f4f0fa] border border-violet-200 p-1.5 flex flex-col justify-between shadow-lg scale-95 opacity-60">
                    <div className="h-1.5 w-3 bg-[#7c3aed] rounded-full" />
                    <div className="h-1 w-full bg-violet-200 rounded-full mt-1" />
                    <span className="text-[8px] font-mono text-[#2b1b4d]">Lavender</span>
                  </div>
                </div>

                <div className="text-[8px] font-mono text-center text-slate-400">
                  DDoS Protected • Cloudflare WAF JS Challenge integration
                </div>
              </div>
            )}

            {/* SCENE 8: CALL TO ACTION */}
            {currentScene === 8 && (
              <div className="absolute w-[280px] sm:w-76 h-76 bg-gradient-to-tr from-slate-900 via-slate-950 to-indigo-950 border-2 border-violet-500/40 rounded-[2rem] p-5 sm:p-6 shadow-2xl flex flex-col items-center justify-between glass-panel">
                <div className="text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-tr from-teal-400 to-violet-500 flex items-center justify-center mx-auto shadow-lg mb-3 animate-pulse text-white">
                    <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-display font-extrabold tracking-tight text-white">
                    Kiến Tạo Tương Lai
                  </h2>
                  <p className="text-[9px] sm:text-[10px] font-mono text-slate-400 mt-1 leading-relaxed">
                    Khởi tạo hành trình làm chủ ngôn ngữ ngay bây giờ.
                  </p>
                </div>

                <div className="w-full flex flex-col gap-2">
                  <button 
                    onClick={onClose}
                    className="w-full py-2.5 sm:py-3 bg-gradient-to-r from-teal-400 to-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-teal-500/20 hover:scale-102 cursor-pointer transition-all duration-300"
                  >
                    Bắt đầu học ngay! 🚀
                  </button>
                  <p className="text-[8px] sm:text-[9px] font-mono text-slate-500 text-center uppercase tracking-widest">
                    Free Forever • Multi-device cloud Sync
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* VOICE & SUBTITLE BOX (CLOSED CAPTIONS) */}
        <div className="px-4 py-3 md:px-8 md:py-5 bg-slate-950/80 border-t border-slate-800/80 min-h-[70px] md:min-h-[90px] flex items-center justify-center text-center">
          <p className="text-slate-200 text-xs md:text-base font-display font-medium max-w-3xl leading-relaxed tracking-wide bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            {currentSceneData.subtitle}
          </p>
        </div>

        {/* CUSTOM VIDEO CONTROLS PANEL */}
        <div className="px-4 py-3 md:px-6 md:py-4 bg-slate-900/90 border-t border-slate-800/80 flex flex-col gap-2.5 md:gap-3.5">
          
          {/* SEEKBAR TIMELINE */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono opacity-50 select-none">
              {currentScene < 10 ? `0${currentScene}` : currentScene}:{Math.floor((progress/100) * currentSceneData.duration)}s
            </span>
            <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden relative cursor-pointer group">
              {/* Loaded Background Track */}
              <div 
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-teal-500 to-violet-500 rounded-full transition-all duration-75"
                style={{ width: `${((currentScene * 100) + progress) / scenes.length}%` }}
              />
              {/* Hover highlight scrub handle */}
              <div 
                className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 bg-white border border-teal-500 rounded-full scale-0 group-hover:scale-100 transition-all duration-200 shadow-md pointer-events-none"
                style={{ left: `calc(${((currentScene * 100) + progress) / scenes.length}% - 7px)` }}
              />
            </div>
            <span className="text-[10px] font-mono opacity-50 select-none">
              0{scenes.length - 1}:{scenes[scenes.length - 1].duration}s
            </span>
          </div>

          {/* PLAYER NAVIGATION FOOTER */}
          <div className="flex items-center justify-between flex-wrap gap-2.5 sm:gap-4">
            
            {/* Play/Pause & Skipping Buttons */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button 
                onClick={handleRewind}
                className="p-1.5 sm:p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all duration-200 cursor-pointer"
                title="Scene trước"
              >
                <ChevronLeft className="h-4 sm:h-5 w-4 sm:w-5" />
              </button>

              <button 
                onClick={handlePlayPause}
                className="p-2.5 sm:p-3.5 bg-gradient-to-tr from-teal-400 via-emerald-400 to-teal-500 text-slate-950 rounded-full font-extrabold hover:scale-105 active:scale-95 shadow-lg shadow-teal-500/10 cursor-pointer transition-all duration-200"
                title={isPlaying ? 'Tạm dừng' : 'Phát tiếp'}
              >
                {isPlaying ? <Pause className="h-4 sm:h-5 w-4 sm:w-5 fill-slate-950" /> : <Play className="h-4 sm:h-5 w-4 sm:w-5 fill-slate-950 ml-0.5" />}
              </button>

              <button 
                onClick={handleForward}
                className="p-1.5 sm:p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all duration-200 cursor-pointer"
                title="Scene kế tiếp"
              >
                <ChevronRight className="h-4 sm:h-5 w-4 sm:w-5" />
              </button>
            </div>

            {/* Scene Selectors (Dots with Titles) */}
            <div className="hidden lg:flex items-center gap-1.5">
              {scenes.map((scene, idx) => (
                <button
                  key={scene.id}
                  onClick={() => {
                    setCurrentScene(idx);
                    setProgress(0);
                  }}
                  className={`px-2 py-1 rounded-lg text-[9px] font-mono font-bold transition-all duration-300 uppercase cursor-pointer ${
                    currentScene === idx 
                      ? 'bg-gradient-to-r from-teal-500/20 to-violet-500/10 border border-teal-500/40 text-teal-300'
                      : 'bg-slate-800/40 hover:bg-slate-800 border border-transparent text-slate-400'
                  }`}
                >
                  {idx + 1}. {scene.title.split(' ')[0]}
                </button>
              ))}
            </div>

            {/* Narration voiceover & Synth controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all duration-300 cursor-pointer ${
                  voiceEnabled 
                    ? 'bg-gradient-to-r from-teal-500/20 to-emerald-500/10 border border-teal-500/30 text-teal-400'
                    : 'bg-slate-800 border border-transparent text-slate-400 hover:text-slate-200'
                }`}
                title="Thuyết minh Tiếng Việt"
              >
                {voiceEnabled ? <Volume2 className="h-3.5 sm:h-4.5 w-3.5 sm:w-4.5" /> : <VolumeX className="h-3.5 sm:h-4.5 w-3.5 sm:w-4.5" />}
                <span>{voiceEnabled ? 'Thuyết minh: Bật' : 'Thuyết minh: Tắt'}</span>
              </button>

              <div className="text-[10px] font-mono opacity-40 uppercase tracking-widest hidden md:inline">
                Press Drag orbit enabled
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
