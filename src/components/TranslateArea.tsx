import React, { useState, useRef } from 'react';
import { 
  Languages, Upload, Image as ImageIcon, Copy, Check, Volume2, 
  RefreshCw, X, Sparkles, AlertCircle, Trash2, ClipboardCopy
} from 'lucide-react';

export const TranslateArea: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [translationResult, setTranslationResult] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sample phrases to quickly test
  const samplePhrases = [
    { label: "Vocabulary", text: "Paradoxical" },
    { label: "Sentence", text: "With daily savings, buying a high-end electric bike is completely feasible." },
    { label: "Paragraph", text: "Artificial Intelligence is transforming how we learn languages. It acts as an adaptive tutor, correcting our syntax errors in real-time, providing immediate phonetic transcriptions, and creating tailored exercises that adjust dynamically to our individual pacing and knowledge gaps." }
  ];

  // Utility to read file as Base64
  const handleFileRead = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError("Chỉ hỗ trợ tệp tin hình ảnh chứa chữ tiếng Anh.");
      return;
    }
    setError(null);
    setImageFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.onerror = () => {
      setError("Không thể đọc tệp tin hình ảnh.");
    };
    reader.readAsDataURL(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileRead(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileRead(e.dataTransfer.files[0]);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTranslate = async () => {
    if (!inputText.trim() && !imagePreview) {
      setError("Vui lòng nhập văn bản tiếng Anh hoặc tải ảnh lên để dịch.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setTranslationResult('');

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: inputText,
          image: imagePreview || undefined,
          mimeType: imageFile ? imageFile.type : undefined
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        let errMsg = 'Dịch thuật thất bại.';
        try {
          const parsed = JSON.parse(errText);
          errMsg = parsed.error || errMsg;
        } catch (_) {}
        throw new Error(errMsg);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');

      if (!reader) {
        throw new Error("Không hỗ trợ stream phản hồi từ máy chủ.");
      }

      // Read chunk by chunk in real-time
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setTranslationResult((prev) => prev + chunk);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Có lỗi xảy ra trong quá trình kết nối máy chủ dịch thuật.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!translationResult) return;
    navigator.clipboard.writeText(translationResult);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const speakText = (text: string, lang: 'en-US' | 'vi-VN') => {
    if (!text) return;
    // Strip markdown formatting characters to speak cleanly
    const cleanText = text.replace(/[*#`_\[\]]/g, '');
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInputText(text);
    } catch (err) {
      setError("Không thể tự động dán văn bản từ khay nhớ tạm. Vui lòng dán thủ công bằng Ctrl+V.");
    }
  };

  // Beautiful render of translation markdown
  const renderTranslationResult = () => {
    if (!translationResult) return null;

    const blocks = translationResult.split('\n\n').map((block, idx) => {
      const trimmed = block.trim();
      if (!trimmed) return null;

      // Headers like ###
      if (trimmed.startsWith('### ')) {
        return (
          <h4 key={idx} className="text-base font-bold text-teal-400 mt-4 mb-2 first:mt-0 flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-teal-400" />
            {trimmed.replace('### ', '')}
          </h4>
        );
      }

      // Headers like ##
      if (trimmed.startsWith('## ')) {
        return (
          <h3 key={idx} className="text-lg font-bold text-violet-400 border-b border-white/5 pb-1 mt-5 mb-3 first:mt-0 uppercase tracking-wide">
            {trimmed.replace('## ', '')}
          </h3>
        );
      }

      // Lists starting with * or -
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        return (
          <ul key={idx} className="space-y-2 pl-4 my-2 list-disc marker:text-teal-400">
            {trimmed.split('\n').map((li, lIdx) => {
              const cleanLi = li.replace(/^[\s*-]+/, '').trim();
              return <li key={lIdx} className="text-sm text-slate-300">{parseInlineFormat(cleanLi)}</li>;
            })}
          </ul>
        );
      }

      // Ordered lists like 1.
      if (/^\d+\./.test(trimmed)) {
        return (
          <ol key={idx} className="space-y-2 pl-4 my-2 list-decimal marker:text-violet-400">
            {trimmed.split('\n').map((li, lIdx) => {
              const cleanLi = li.replace(/^\s*\d+\.\s*/, '').trim();
              return <li key={lIdx} className="text-sm text-slate-300">{parseInlineFormat(cleanLi)}</li>;
            })}
          </ol>
        );
      }

      // Default paragraph
      return (
        <p key={idx} className="text-sm leading-relaxed text-slate-300 mb-3">
          {parseInlineFormat(trimmed)}
        </p>
      );
    });

    return <div className="space-y-3">{blocks}</div>;
  };

  // Helper to render **bold** and `code` inline elements
  const parseInlineFormat = (text: string) => {
    // Basic parser for **text** and `code`
    const regex = /(\*\*.*?\*\*|`.*?`)/g;
    const parts = text.split(regex);
    if (parts.length === 1) return text;

    return parts.map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={pIdx} className="font-extrabold text-white">{part.replace(/\*\*/g, '')}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={pIdx} className="mx-0.5 px-1.5 py-0.5 bg-slate-950/80 rounded font-mono text-[11px] text-teal-300">{part.replace(/`/g, '')}</code>;
      }
      return part;
    });
  };

  return (
    <div className="flex flex-col h-full justify-between gap-5" id="translate-area-container">
      {/* Top title and languages bar */}
      <div className="flex flex-col gap-2 pb-3 border-b border-white/5 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-lg">
              <Languages className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-1.5">
                Dịch thuật Anh - Việt thông minh
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                Sử dụng Gemini 3.5 AI siêu tốc, chính xác cao và hỗ trợ trích xuất chữ từ hình ảnh (OCR)
              </p>
            </div>
          </div>
        </div>

        {/* Language select indicator */}
        <div className="flex items-center gap-2 mt-2 bg-slate-950/25 p-1 rounded-xl border border-white/5 self-start">
          <div className="px-3.5 py-1.5 text-xs font-bold text-teal-400 bg-teal-500/10 border border-teal-500/15 rounded-lg">
            Tiếng Anh (English)
          </div>
          <div className="text-slate-500 text-xs font-mono px-1">➔</div>
          <div className="px-3.5 py-1.5 text-xs font-bold text-violet-400 bg-violet-500/10 border border-violet-500/15 rounded-lg">
            Tiếng Việt (Vietnamese)
          </div>
        </div>
      </div>

      {/* Main Grid: Left (English Input) & Right (Vietnamese Output) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        {/* Left Side: English Panel */}
        <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 min-h-[300px]">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>NHẬP LIỆU (TIẾNG ANH)</span>
            <span>{inputText.length} ký tự</span>
          </div>

          <div className="flex-1 flex flex-col gap-3 relative">
            <textarea
              className="w-full flex-1 bg-transparent text-sm text-white placeholder-slate-500 resize-none outline-none focus:ring-0 border-0 p-0 leading-relaxed font-sans"
              placeholder="Nhập từ vựng đơn lẻ, câu hoặc toàn bộ đoạn văn bằng tiếng Anh cần dịch..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
            />

            {/* Image Preview & Upload Container */}
            {imagePreview ? (
              <div className="absolute inset-0 bg-slate-950/95 rounded-xl border border-teal-500/30 p-3 flex flex-col justify-between animate-fadeIn z-25">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-xs font-semibold text-teal-400 flex items-center gap-1.5">
                    <ImageIcon className="h-4 w-4" />
                    Đã chọn hình ảnh dịch thuật (OCR)
                  </span>
                  <button 
                    onClick={clearImage}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex-1 flex items-center justify-center overflow-hidden my-2 rounded border border-white/5">
                  <img 
                    src={imagePreview} 
                    alt="Translate Upload Preview" 
                    className="max-h-[140px] md:max-h-[180px] object-contain rounded"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-[10px] text-slate-400 text-center font-mono">
                  Bấm dịch bên dưới để Gemini quét chữ & chuyển ngữ.
                </div>
              </div>
            ) : (
              // Drag & Drop Area
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-3 py-4 rounded-xl border border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-2 ${
                  isDragging 
                    ? 'border-teal-400 bg-teal-500/10 text-teal-300 scale-[0.99]' 
                    : 'border-white/10 hover:border-teal-500/30 bg-slate-950/10 dark:bg-slate-950/20 text-slate-400 hover:text-slate-300'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={onFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
                <Upload className="h-5 w-5 stroke-[2] text-teal-400/80 animate-pulse" />
                <div className="text-xs font-semibold">Tải ảnh lên hoặc Thả ảnh vào đây</div>
                <div className="text-[10px] opacity-75">Hỗ trợ nhận diện chữ (OCR) trực tiếp từ ảnh chụp</div>
              </div>
            )}
          </div>

          {/* Input Panel Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-white/5 shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => speakText(inputText, 'en-US')}
                disabled={!inputText.trim()}
                className="p-2 rounded-xl bg-slate-900/40 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer disabled:opacity-40 disabled:pointer-events-none transition-all"
                title="Nghe phát âm Tiếng Anh"
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <button
                onClick={handlePaste}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/40 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer text-xs font-medium transition-all"
                title="Dán từ Clipboard"
              >
                <ClipboardCopy className="h-3.5 w-3.5" />
                <span>Dán</span>
              </button>
            </div>

            {inputText.trim() && (
              <button
                onClick={() => setInputText('')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/15 text-red-400 cursor-pointer text-xs font-semibold transition-all"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa sạch</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Vietnamese Output Panel */}
        <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-950/30 dark:bg-slate-950/50 border border-white/5 min-h-[300px]">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>BẢN DỊCH (TIẾNG VIỆT CHUYÊN SÂU)</span>
            <Sparkles className="h-4 w-4 text-teal-400 animate-pulse" />
          </div>

          <div className="flex-1 overflow-y-auto pr-1">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center gap-4 py-8">
                <div className="relative">
                  <RefreshCw className="h-8 w-8 text-teal-400 animate-spin" />
                  <Sparkles className="h-4 w-4 text-violet-400 absolute top-[-4px] right-[-4px] animate-bounce" />
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                  <p className="text-sm font-semibold text-slate-200">
                    {imagePreview ? "Đang quét chữ ảnh (OCR) & dịch thuật..." : "Đang tiến hành dịch thuật AI..."}
                  </p>
                  <p className="text-xs text-slate-500">Hệ thống phân tích cú pháp nâng cao của Gemini 3.5</p>
                </div>
              </div>
            ) : error ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center py-8">
                <AlertCircle className="h-8 w-8 text-red-400 animate-bounce" />
                <p className="text-sm font-semibold text-slate-200">Lỗi dịch thuật</p>
                <p className="text-xs text-red-300 max-w-[280px] leading-relaxed">{error}</p>
              </div>
            ) : translationResult ? (
              <div className="prose prose-invert max-w-none text-left p-1 animate-fadeIn">
                {renderTranslationResult()}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-12">
                <Languages className="h-10 w-10 opacity-30 stroke-[1.5] mb-2" />
                <p className="text-xs font-medium">Bản dịch sẽ hiển thị trực quan tại đây</p>
                <p className="text-[10px] opacity-70 mt-1 max-w-[240px]">Hỗ trợ dịch chuyên sâu từng từ loại và ví dụ song ngữ sinh động.</p>
              </div>
            )}
          </div>

          {/* Output Panel Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-white/5 shrink-0">
            <button
              onClick={() => speakText(translationResult, 'vi-VN')}
              disabled={!translationResult}
              className="p-2 rounded-xl bg-slate-900/40 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer disabled:opacity-40 disabled:pointer-events-none transition-all"
              title="Nghe phát âm tiếng Việt"
            >
              <Volume2 className="h-4 w-4" />
            </button>

            {translationResult && (
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-900/40 hover:bg-slate-800 text-slate-300 hover:text-teal-400 border border-slate-800 hover:border-teal-500/20 rounded-xl text-xs font-semibold transition-all cursor-pointer btn-depress"
              >
                {isCopied ? (
                  <>
                    <Check className="h-4 w-4 text-teal-400 animate-scaleIn" />
                    <span>Đã sao chép!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Sao chép bản dịch</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick sample prompt tiles */}
      <div className="flex flex-col gap-2 shrink-0 border-t border-white/5 pt-3">
        <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
          💡 Thử dịch nhanh mẫu từ vựng & câu
        </span>
        <div className="flex flex-wrap gap-2">
          {samplePhrases.map((phrase, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputText(phrase.text);
                clearImage();
              }}
              className="px-3 py-2 text-xs font-medium bg-slate-950/20 hover:bg-slate-950/50 border border-white/5 hover:border-teal-500/25 text-slate-300 hover:text-white rounded-xl transition-all text-left truncate max-w-[280px] cursor-pointer"
            >
              <span className="font-bold text-[10px] text-teal-400 uppercase tracking-wide mr-1.5">
                [{phrase.label}]
              </span>
              {phrase.text}
            </button>
          ))}
        </div>
      </div>

      {/* Main trigger button */}
      <div className="flex items-center justify-end shrink-0 pt-3 border-t border-white/5">
        <button
          onClick={handleTranslate}
          disabled={isLoading || (!inputText.trim() && !imagePreview)}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-violet-500 hover:from-teal-400 hover:to-violet-400 text-white font-bold text-sm tracking-wide shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 cursor-pointer disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-2 btn-depress"
        >
          {isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Đang xử lý dịch thuật...</span>
            </>
          ) : (
            <>
              <Languages className="h-4 w-4" />
              <span>Dịch sang Tiếng Việt</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
