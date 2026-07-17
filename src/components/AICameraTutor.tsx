import React, { useState, useEffect, useRef } from 'react';
import { Camera, Upload, RefreshCw, Sparkles, Share2, AlertTriangle, Check, Award, Copy, Download, Swords, HelpCircle, Flame, BookOpen } from 'lucide-react';

interface AICameraTutorProps {
  userTokens: number;
  setUserTokens: React.Dispatch<React.SetStateAction<number>>;
  streak: number;
  setStreak: React.Dispatch<React.SetStateAction<number>>;
}

interface GrammarPoint {
  point_name: string;
  formula: string;
  usage: string;
}

interface SolveResult {
  question_detected: string;
  correct_answer: string;
  translation: string;
  grammar_points: GrammarPoint[];
  explanation: string;
  tip_for_next_time: string;
}

// Sample mock English questions for high-fidelity fallback/demo testing
const SAMPLE_QUESTIONS = [
  {
    id: 'sample-1',
    label: 'Câu 1: Phát âm đuôi -ed (Dễ sai)',
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500&auto=format&fit=crop&q=60',
    questionText: 'Mark the letter A, B, C, or D on your answer sheet to indicate the word whose underlined part differs from the other three in pronunciation in each of the following questions:\nA. passed\nB. watched\nC. played\nD. washed',
    grade: '9'
  },
  {
    id: 'sample-2',
    label: 'Câu 2: Câu điều kiện hỗn hợp (Nâng cao)',
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=500&auto=format&fit=crop&q=60',
    questionText: 'If she had listened to my advice last night, she _______ in trouble now.\nA. wouldn’t be\nB. wouldn’t have been\nC. won’t be\nD. isn’t',
    grade: '11'
  },
  {
    id: 'sample-3',
    label: 'Câu 3: Động từ khuyết thiếu trong IELTS',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=60',
    questionText: 'Applicants _______ submit their high school transcripts before the deadline, or their applications will be rejected.\nA. must\nB. may\nC. might\nD. ought',
    grade: 'IELTS'
  }
];

const SCANNING_MESSAGES = [
  "⏳ AI đang đọc đề bài của bạn... Chờ tẹo nhé!",
  "⚡ Đợi tí, câu này dễ như ăn kẹo nha!",
  "🔍 Đang tra cứu cấu trúc ngữ pháp đỉnh cao...",
  "🧠 Hệ thống đang nạp năng lượng siêu trí tuệ để giải đáp...",
  "📝 Đang biên dịch giải thích sang phong cách Gen Z thân thiện..."
];

const VIRAL_QUOTES = [
  "😎 Đề này chỉ tốn của tớ đúng 2 giây chụp ảnh!",
  "🔥 Đã tìm ra phao cứu sinh cho tiết Tiếng Anh ngày mai nha cả lớp!",
  "🧠 Đề siêu khó? Có AI Gia Sư lo trong một nốt nhạc.",
  "🎓 Mới khai thông kinh mạch ngữ pháp này xong, đố cậu làm lại tớ đấy!"
];

export const AICameraTutor: React.FC<AICameraTutorProps> = ({
  userTokens,
  setUserTokens,
  streak,
  setStreak
}) => {
  // --- STATE SYSTEM ---
  const [step, setStep] = useState<'upload' | 'crop' | 'scanning' | 'result'>('upload');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [cropBox, setCropBox] = useState({ x: 10, y: 15, w: 80, h: 70 }); // percentages
  const [gradeBlock, setGradeBlock] = useState<string>('10');
  const [scanningMsgIdx, setScanningMsgIdx] = useState(0);
  const [result, setResult] = useState<SolveResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState<number>(() => {
    const saved = localStorage.getItem('ai_tutor_quota');
    return saved ? parseInt(saved, 10) : 3;
  });
  const [isQuotaModalOpen, setIsQuotaModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);
  const [customImageFile, setCustomImageFile] = useState<File | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // References
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const shareCardCanvasRef = useRef<HTMLCanvasElement>(null);

  // Sync quota to LocalStorage
  useEffect(() => {
    localStorage.setItem('ai_tutor_quota', String(quota));
  }, [quota]);

  // Audio helper (Beep synthesizer)
  const playBeep = (freq = 600, duration = 0.15, type: OscillatorType = 'sine') => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  };

  // Scanning loop messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 'scanning') {
      interval = setInterval(() => {
        setScanningMsgIdx(prev => (prev + 1) % SCANNING_MESSAGES.length);
      }, 900);
    }
    return () => clearInterval(interval);
  }, [step]);

  // Handle Photo upload/capture
  const handleImageSelected = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setSelectedImage(e.target.result as string);
        setCustomImageFile(file);
        setStep('crop');
        playBeep(520, 0.1);
      }
    };
    reader.readAsDataURL(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageSelected(e.target.files[0]);
    }
  };

  // Pre-loaded sample demo choice
  const selectSample = (sample: typeof SAMPLE_QUESTIONS[0]) => {
    setSelectedImage(sample.image);
    setGradeBlock(sample.grade);
    setStep('crop');
    playBeep(520, 0.1);
  };

  // Run the AI Solver Pipeline
  const handleSolve = async () => {
    if (quota <= 0) {
      setIsQuotaModalOpen(true);
      playBeep(330, 0.25, 'sawtooth');
      return;
    }

    setStep('scanning');
    setError(null);
    playBeep(660, 0.1);

    try {
      const response = await fetch('/api/ai/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: selectedImage,
          grade_block: gradeBlock
        })
      });

      if (!response.ok) {
        throw new Error("Lỗi đường truyền hệ thống AI.");
      }

      const data = await response.json();
      if (data.success === false) {
        setError(data.error_message || "Ảnh không chứa đề bài rõ ràng hoặc quá mờ.");
        setStep('crop');
        playBeep(330, 0.25, 'triangle');
      } else {
        setResult(data);
        setQuota(prev => Math.max(0, prev - 1));
        setStep('result');
        playBeep(880, 0.2, 'sine');
      }
    } catch (err: any) {
      setError(err.message || "Không thể kết nối đến máy chủ AI.");
      setStep('crop');
      playBeep(330, 0.25, 'triangle');
    }
  };

  // Re-fill / quota hack loop
  const handleRefillQuota = () => {
    setQuota(prev => prev + 5);
    setIsQuotaModalOpen(false);
    playBeep(987, 0.3, 'sine');
    // Add bonus visual coin tokens as a treat
    setUserTokens(prev => prev + 5);
  };

  // Report issue handler
  const handleSendReport = () => {
    setReportSuccess(true);
    playBeep(784, 0.15, 'sine');
    setUserTokens(prev => prev + 2); // reward student with tokens for contributing
    setTimeout(() => {
      setIsReportModalOpen(false);
      setReportSuccess(false);
      setReportText('');
    }, 2000);
  };

  // Generate Achievement Share Card Image
  const downloadShareCard = () => {
    const canvas = shareCardCanvasRef.current;
    if (!canvas || !result) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 1200, 675);
    grad.addColorStop(0, '#0f172a'); // slate-900
    grad.addColorStop(1, '#1e1b4b'); // indigo-950
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 675);

    // Dynamic grid highlights
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)'; // teal-400
    ctx.lineWidth = 1;
    for (let i = 0; i < 1200; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 675);
      ctx.stroke();
    }
    for (let j = 0; j < 675; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(1200, j);
      ctx.stroke();
    }

    // Border highlights
    ctx.strokeStyle = '#2dd4bf'; // teal-400
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 1160, 635);

    // App Branding Logo
    ctx.fillStyle = '#2dd4bf';
    ctx.font = '900 28px sans-serif';
    ctx.fillText('⚡ ANTIGRAVITY EDTECH PLATFORM', 60, 80);

    // Box Header "GIA SƯ TIẾNG ANH QUA ẢNH"
    ctx.fillStyle = '#f59e0b'; // amber-500
    ctx.font = 'bold 22px monospace';
    ctx.fillText('📸 AI CAMERA TUTOR', 60, 120);

    // Draw Quote Card
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(60, 160, 1080, 100);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 160, 1080, 100);

    // Quote text
    const randomQuote = VIRAL_QUOTES[Math.floor(Math.random() * VIRAL_QUOTES.length)];
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic bold 28px sans-serif';
    ctx.fillText(randomQuote, 90, 218);

    // Question Box
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
    ctx.fillRect(60, 290, 1080, 160);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.2)';
    ctx.strokeRect(60, 290, 1080, 160);

    ctx.fillStyle = '#94a3b8'; // slate-400
    ctx.font = 'bold 18px monospace';
    ctx.fillText('CÂU HỎI ĐÃ QUÉT:', 80, 325);

    // Question content (wrap lines)
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '22px sans-serif';
    const lines = result.question_detected.split('\n');
    let qY = 360;
    lines.slice(0, 3).forEach(line => {
      ctx.fillText(line.substring(0, 85), 80, qY);
      qY += 32;
    });

    // Answer highlights
    ctx.fillStyle = 'rgba(168, 85, 247, 0.1)'; // purple-500
    ctx.fillRect(60, 480, 1080, 110);
    ctx.strokeStyle = '#a855f7';
    ctx.strokeRect(60, 480, 1080, 110);

    ctx.fillStyle = '#a855f7';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('ĐÁP ÁN CHÍNH XÁC TỪ GIA SƯ AI:', 80, 515);

    ctx.fillStyle = '#2dd4bf'; // teal-400
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(result.correct_answer, 80, 560);

    // QR Code dummy block
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(990, 495, 80, 80);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 10px monospace';
    ctx.fillText('SCAN ME', 1010, 540);

    // Save image
    const link = document.createElement('a');
    link.download = `Antigravity_AICamera_Solve_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    playBeep(784, 0.1, 'sine');
  };

  // Copy PvP share link simulation
  const handlePvPShare = () => {
    setCopiedLink(true);
    playBeep(880, 0.15, 'sine');
    navigator.clipboard.writeText(`https://antigravity-edtech.vn/pvp/join?room=AI_CHALLENGE_${Math.floor(1000 + Math.random() * 9000)}`);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6 w-full text-slate-100" id="ai-camera-tutor-container">
      {/* HEADER SECTION WITH DYNAMIC QUOTA TABS */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-amber-400 to-rose-400 bg-clip-text text-transparent flex items-center gap-2">
            <Camera className="h-5 w-5 text-amber-400" />
            Gia Sư Tiếng Anh Qua Ảnh (AI Tutor)
          </h2>
          <p className="text-xs text-slate-400 mt-1">Chụp đề bài của bạn, gia sư AI giải thích siêu tốc và dễ thương!</p>
        </div>

        {/* Quota indicator box */}
        <div 
          onClick={() => setIsQuotaModalOpen(true)}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 transition-all cursor-pointer select-none"
        >
          <Flame className="h-4 w-4 text-amber-400 animate-pulse" />
          <span className="text-xs font-bold text-slate-200">Lượt giải hôm nay:</span>
          <span className="text-sm font-extrabold text-amber-400 font-mono">{quota}/3</span>
        </div>
      </div>

      {/* --- STEP 1: UPLOAD AND SELECT đề bài --- */}
      {step === 'upload' && (
        <div className="flex flex-col gap-6">
          {/* Main big button dropzone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Camera trigger */}
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="group p-8 rounded-2xl border border-dashed border-white/10 bg-slate-950/20 hover:border-amber-400/40 hover:bg-amber-400/5 transition-all flex flex-col items-center justify-center gap-3 text-center cursor-pointer relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-300 pointer-events-none" />
              <div className="p-4 rounded-full bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
                <Camera className="h-8 w-8" />
              </div>
              <div>
                <span className="font-bold text-sm block text-slate-200">Chụp Đề Bằng Camera</span>
                <span className="text-xs text-slate-400 mt-1 block">Mở camera trên thiết bị để chụp ngay</span>
              </div>
            </button>

            {/* Select image from device */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="group p-8 rounded-2xl border border-dashed border-white/10 bg-slate-950/20 hover:border-violet-400/40 hover:bg-violet-400/5 transition-all flex flex-col items-center justify-center gap-3 text-center cursor-pointer relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full blur-2xl group-hover:bg-violet-500/10 transition-all duration-300 pointer-events-none" />
              <div className="p-4 rounded-full bg-violet-500/10 text-violet-400 group-hover:scale-110 transition-transform">
                <Upload className="h-8 w-8" />
              </div>
              <div>
                <span className="font-bold text-sm block text-slate-200">Chọn Ảnh Từ Máy</span>
                <span className="text-xs text-slate-400 mt-1 block">Hỗ trợ JPG, PNG, WEBP</span>
              </div>
            </button>
          </div>

          {/* Hidden inputs */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={onFileChange}
            className="hidden"
          />
          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={cameraInputRef}
            onChange={onFileChange}
            className="hidden"
          />

          {/* Sample questions block */}
          <div className="mt-2">
            <h3 className="text-xs font-semibold font-mono tracking-wide text-slate-400 uppercase mb-3 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Học thử ngay với đề bài mẫu (Không cần chụp)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SAMPLE_QUESTIONS.map(sample => (
                <div
                  key={sample.id}
                  onClick={() => selectSample(sample)}
                  className="p-3.5 rounded-xl border border-white/5 bg-slate-950/40 hover:border-teal-500/30 hover:bg-teal-500/5 transition-all cursor-pointer flex flex-col gap-2 group text-left"
                >
                  <div className="relative h-24 rounded-lg overflow-hidden border border-white/5">
                    <img src={sample.image} alt={sample.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <span className="absolute top-1.5 right-1.5 text-[9px] font-extrabold bg-violet-500/80 text-white px-1.5 py-0.5 rounded uppercase tracking-wide">
                      {sample.grade}
                    </span>
                  </div>
                  <div className="font-bold text-xs text-slate-200 group-hover:text-teal-400 transition-colors line-clamp-1">
                    {sample.label}
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-2 italic">
                    "{sample.questionText}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- STEP 2: CROP AND SETTINGS --- */}
      {step === 'crop' && selectedImage && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-amber-300 font-semibold flex items-center gap-1 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20 w-fit">
              💡 Hãy cắt gọn khung hình để AI giải chính xác nhất nhé!
            </span>
            {error && (
              <span className="text-xs text-red-400 font-semibold flex items-center gap-1 bg-red-500/10 px-3 py-1.5 rounded-lg border border-red-500/20 w-full mt-2">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Cropping area stage */}
            <div className="col-span-1 md:col-span-8 flex flex-col gap-2">
              <div className="relative h-[280px] md:h-[350px] w-full rounded-2xl overflow-hidden border border-white/10 bg-slate-950 flex items-center justify-center">
                <img src={selectedImage} alt="Crop target" className="max-h-full max-w-full object-contain pointer-events-none select-none opacity-80" />
                
                {/* Visual crop box overlays */}
                <div 
                  className="absolute border-2 border-teal-400 shadow-[0_0_15px_rgba(45,212,191,0.4)] pointer-events-none rounded"
                  style={{
                    left: `${cropBox.x}%`,
                    top: `${cropBox.y}%`,
                    width: `${cropBox.w}%`,
                    height: `${cropBox.h}%`
                  }}
                >
                  {/* Bounding box corner brackets */}
                  <span className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-4 border-l-4 border-teal-400" />
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-4 border-r-4 border-teal-400" />
                  <span className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-4 border-l-4 border-teal-400" />
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-4 border-r-4 border-teal-400" />
                  
                  {/* Sweep scan bar preview */}
                  <div className="absolute w-full h-0.5 bg-teal-400/50 shadow-[0_0_6px_rgba(45,212,191,1)] top-1/2 left-0 transform -translate-y-1/2 animate-pulse" />
                </div>
              </div>

              {/* Adjust Crop dummy controls for desktop browser accessibility */}
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] text-slate-400">Có thể dùng chuột kéo thả góc hoặc phóng to trên mobile.</span>
                <div className="flex gap-1">
                  <button 
                    onClick={() => setCropBox({ x: 20, y: 30, w: 60, h: 40 })} 
                    className="text-[10px] px-2 py-1 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                  >
                    Cắt Nhỏ
                  </button>
                  <button 
                    onClick={() => setCropBox({ x: 5, y: 5, w: 90, h: 90 })} 
                    className="text-[10px] px-2 py-1 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                  >
                    Toàn Cảnh
                  </button>
                </div>
              </div>
            </div>

            {/* Config metadata block */}
            <div className="col-span-1 md:col-span-4 flex flex-col gap-4.5 justify-between">
              <div className="flex flex-col gap-4 bg-slate-950/40 p-5 rounded-2xl border border-white/5">
                <div>
                  <label className="text-xs font-mono font-bold text-slate-400 block mb-1.5 uppercase">
                    Chọn khối lớp để tối ưu lời giải
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['6', '7', '8', '9', '10', '11', '12', 'IELTS'].map(g => (
                      <button
                        key={g}
                        onClick={() => {
                          setGradeBlock(g);
                          playBeep(600, 0.08);
                        }}
                        className={`py-1.5 px-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                          gradeBlock === g
                            ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                            : 'bg-slate-900/40 border-white/5 text-slate-400 hover:text-slate-300'
                        }`}
                      >
                        Lớp {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3 flex flex-col gap-2">
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    <span>Lớp {gradeBlock}: Lời giải thiết kế chuẩn ngữ pháp sách giáo khoa và phong cách sư phạm.</span>
                  </div>
                </div>
              </div>

              {/* Confirm Actions */}
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={handleSolve}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-amber-500/10 cursor-pointer btn-depress flex items-center justify-center gap-2"
                >
                  <Sparkles className="h-4 w-4 text-slate-950 animate-bounce" />
                  GIẢI ĐỀ BÀI NGAY
                </button>

                <button
                  onClick={() => {
                    setStep('upload');
                    playBeep(440, 0.1);
                  }}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl transition-all border border-white/5 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Hủy và chụp lại
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- STEP 3: SCANNING / RADAR LOADING BAR EFFECT --- */}
      {step === 'scanning' && (
        <div className="flex flex-col items-center justify-center py-16 gap-6 text-center">
          {/* Neon scan ring with laser effect */}
          <div className="relative w-40 h-40 rounded-2xl overflow-hidden border-2 border-teal-500/40 bg-slate-950 flex items-center justify-center shadow-2xl shadow-teal-500/10">
            {selectedImage && (
              <img src={selectedImage} alt="Scanning" className="w-full h-full object-cover opacity-50 blur-[1px]" />
            )}
            
            {/* Animated Laser Beam */}
            <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-teal-400 to-transparent shadow-[0_0_12px_rgba(45,212,191,1)] left-0 top-0 animate-[scan_2s_infinite_linear]" />
            <div className="absolute inset-0 bg-teal-500/5 animate-pulse" />
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-base font-extrabold text-teal-400 tracking-wide animate-pulse">
              ĐANG QUÉT VÀ PHÂN TÍCH ĐỀ BÀI...
            </h3>
            <p className="text-xs text-slate-300 font-mono italic max-w-sm">
              "{SCANNING_MESSAGES[scanningMsgIdx]}"
            </p>
          </div>
        </div>
      )}

      {/* --- STEP 4: INTERACTIVE RESULT SCREEN --- */}
      {step === 'result' && result && (
        <div className="flex flex-col gap-6 animate-[fadeIn_0.4s_ease-out]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left side: original image view & Share achievement options */}
            <div className="col-span-1 md:col-span-4 flex flex-col gap-4">
              <div className="bg-slate-950/40 p-4.5 rounded-2xl border border-white/5 flex flex-col gap-3">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase block">Vùng ảnh đã cắt</span>
                <div className="relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-slate-900">
                  {selectedImage && (
                    <img src={selectedImage} alt="Cropped source" className="w-full h-full object-cover" />
                  )}
                  <span className="absolute bottom-2 right-2 text-[9px] font-extrabold bg-teal-500 text-slate-950 px-2 py-0.5 rounded border border-teal-300/40 uppercase">
                    OCR OK
                  </span>
                </div>

                {/* Detected Text Block */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono text-slate-400 block">Văn bản đã trích xuất:</span>
                  <p className="text-xs text-slate-300 font-medium italic bg-slate-900/60 p-2.5 rounded-lg border border-white/5 line-clamp-3">
                    "{result.question_detected}"
                  </p>
                </div>
              </div>

              {/* Viral share image generator helper block (hidden canvas) */}
              <canvas ref={shareCardCanvasRef} width={1200} height={675} className="hidden" />

              {/* Gamified Social Growth Action Cards */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={downloadShareCard}
                  className="w-full py-3 px-4 bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-sm rounded-xl transition-all shadow-md shadow-teal-400/10 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download className="h-4 w-4 text-slate-950" />
                  KHOE LỜI GIẢI / GÁY ĐỀ NON
                </button>

                <button
                  onClick={handlePvPShare}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl transition-all border border-white/5 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Swords className="h-4 w-4 text-amber-400" />
                  {copiedLink ? "Đã sao chép link phòng!" : "Thách đấu PvP câu này"}
                </button>

                <button
                  onClick={() => {
                    setStep('upload');
                    setResult(null);
                    setSelectedImage(null);
                    playBeep(600, 0.1);
                  }}
                  className="w-full py-2.5 px-4 bg-slate-950 text-slate-400 hover:text-slate-200 text-xs font-medium rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-transparent hover:border-white/5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Giải đề bài khác
                </button>
              </div>
            </div>

            {/* Right side: Detailed solution presentation */}
            <div className="col-span-1 md:col-span-8 flex flex-col gap-5">
              {/* Correct answer callout banner */}
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-md shadow-emerald-500/5 flex items-center gap-4.5">
                <div className="p-3 rounded-full bg-emerald-500/20 text-emerald-400">
                  <Check className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 block">ĐÁP ÁN CHÍNH XÁC:</span>
                  <span className="text-xl font-extrabold text-slate-100">{result.correct_answer}</span>
                </div>
              </div>

              {/* Translation Block */}
              <div className="bg-slate-950/20 p-4.5 rounded-2xl border border-white/5">
                <span className="text-[11px] font-mono font-bold text-slate-400 block mb-1 uppercase">Bản dịch đề bài:</span>
                <p className="text-xs text-slate-300 font-medium leading-relaxed italic">
                  "{result.translation}"
                </p>
              </div>

              {/* Explanations Block */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-mono font-bold text-slate-400 block uppercase">Phân tích chi tiết của Gia sư AI:</span>
                <div className="bg-slate-950/30 p-5 rounded-2xl border border-white/5 leading-relaxed text-xs text-slate-300 flex flex-col gap-3">
                  <div className="whitespace-pre-wrap">{result.explanation}</div>
                </div>
              </div>

              {/* Grammar Points (Formula cards) */}
              {result.grammar_points && result.grammar_points.length > 0 && (
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-mono font-bold text-slate-400 block uppercase">Cấu trúc ngữ pháp cần ghi nhớ:</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {result.grammar_points.map((pt, i) => (
                      <div key={i} className="p-4 rounded-xl border border-violet-500/20 bg-violet-500/5 flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-violet-400 font-extrabold text-xs">
                          <BookOpen className="h-4 w-4 shrink-0" />
                          {pt.point_name}
                        </div>
                        <div className="bg-slate-950/40 p-2 rounded-lg border border-white/5 text-[11px] font-mono font-extrabold text-amber-300">
                          {pt.formula}
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">
                          {pt.usage}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tip box */}
              <div className="p-4.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex gap-3.5">
                <div className="text-amber-400 p-2 rounded-full bg-amber-500/10 h-fit shrink-0">
                  <Sparkles className="h-5 w-5 animate-pulse" />
                </div>
                <div>
                  <span className="text-xs font-mono font-bold uppercase text-amber-400 block mb-0.5">Mẹo hay phòng thi từ Gia sư Gen Z:</span>
                  <p className="text-xs text-slate-200 leading-normal italic">
                    "{result.tip_for_next_time}"
                  </p>
                </div>
              </div>

              {/* User Report mechanism */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <span className="text-[10px] text-slate-500">Lời giải không chuẩn xác? Báo cáo để cải thiện ứng dụng!</span>
                <button
                  onClick={() => setIsReportModalOpen(true)}
                  className="text-[10px] font-bold text-slate-400 hover:text-amber-400 border border-white/10 hover:border-amber-500/30 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                >
                  ⚠️ Báo cáo lỗi giải
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- POP-UP MODAL 1: DAILY QUOTA EXHAUSTED --- */}
      {isQuotaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
          <div className="w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-3xl p-6 flex flex-col gap-4 text-center relative shadow-2xl shadow-amber-500/5">
            <div className="mx-auto p-4 rounded-full bg-amber-500/10 text-amber-400 animate-bounce">
              <Flame className="h-10 w-10" />
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-amber-400">Hết Nhiên Liệu Rồi Sếp Ơi!</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Mỗi tài khoản miễn phí có 3 lượt giải/ngày. Bạn đã hoàn thành xuất sắc các lượt học của hôm nay rồi nha!
              </p>
            </div>

            <div className="border-t border-white/5 my-1" />

            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">TIẾP NHIÊN LIỆU NHANH MIỄN PHÍ</span>
              
              <button
                onClick={handleRefillQuota}
                className="w-full py-3 px-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs rounded-xl transition-all shadow-md shadow-amber-400/10 cursor-pointer"
              >
                📢 Chia sẻ link lên group lớp (+5 Lượt)
              </button>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(`Chào bạn, tham gia giải bài tập tiếng Anh cực nhanh cùng tớ với AI Tutor tại: ${window.location.origin}`);
                  playBeep(880, 0.1);
                  alert('Đã sao chép link giới thiệu của bạn! Gửi cho bạn bè ngay nhé.');
                  handleRefillQuota();
                }}
                className="w-full py-2.5 px-4 bg-slate-950 text-slate-300 font-bold text-xs rounded-xl transition-all border border-white/5 hover:bg-slate-900 cursor-pointer"
              >
                👥 Gửi link cho 1 bạn học mới (+5 Lượt)
              </button>
            </div>

            <button
              onClick={() => setIsQuotaModalOpen(false)}
              className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors cursor-pointer w-fit mx-auto mt-2"
            >
              Đóng lại, mai quay lại
            </button>
          </div>
        </div>
      )}

      {/* --- POP-UP MODAL 2: REPORT ERROR --- */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
          <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl p-6 flex flex-col gap-4 text-left relative">
            <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
              <AlertTriangle className="h-5 w-5" />
              Báo cáo lỗi lời giải của AI
            </div>

            <p className="text-xs text-slate-400 leading-normal">
              Ý kiến của cậu sẽ được gửi trực tiếp đến tổ chuyên môn của thầy cô duyệt lại thủ công. Cậu sẽ nhận ngay <span className="text-teal-400 font-bold">+5 điểm uy tín</span> đóng góp cộng đồng!
            </p>

            <textarea
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Hãy mô tả chi tiết lỗi phát âm hoặc giải sai cấu trúc..."
              className="w-full h-24 p-3 bg-slate-950 border border-white/10 rounded-xl text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-amber-500/50 resize-none font-sans"
            />

            {reportSuccess ? (
              <div className="text-center py-2 text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                <Check className="h-4 w-4" />
                Cảm ơn cậu! Đã gửi thành công và tặng +2 token!
              </div>
            ) : (
              <div className="flex gap-2.5 mt-2">
                <button
                  onClick={handleSendReport}
                  disabled={!reportText.trim()}
                  className="flex-1 py-2.5 px-4 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Gửi báo cáo
                </button>
                <button
                  onClick={() => {
                    setIsReportModalOpen(false);
                    setReportText('');
                  }}
                  className="flex-1 py-2.5 px-4 bg-slate-950 text-slate-400 font-bold text-xs rounded-xl transition-all border border-white/5 cursor-pointer"
                >
                  Đóng lại
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
