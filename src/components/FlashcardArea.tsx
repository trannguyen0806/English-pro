import React, { useState, useEffect } from 'react';
import { Volume2, RotateCcw, Check, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { VocabItem } from '../types';
import { pronounceWord } from '../utils/speech';

interface FlashcardAreaProps {
  items: VocabItem[];
  currentIndex: number;
  onNext: (isMastered: boolean) => void;
  onResetCategory: () => void;
  masteredIds: string[];
}

export const FlashcardArea: React.FC<FlashcardAreaProps> = ({
  items,
  currentIndex,
  onNext,
  onResetCategory,
  masteredIds
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  // Filter out already mastered words so they don't appear in the active learning loop
  const activeItems = items.filter(item => !masteredIds.includes(item.id));
  const currentItem = activeItems[currentIndex];

  // Auto-flip back when the word changes
  useEffect(() => {
    setIsFlipped(false);
  }, [currentIndex, currentItem?.id]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handlePronounce = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid flipping card when clicking speaker
    if (currentItem) {
      pronounceWord(currentItem.eng);
    }
  };

  // Safe sentence highlighter
  const HighlightKeyword: React.FC<{ sentence: string; keyword: string }> = ({ sentence, keyword }) => {
    if (!sentence || !keyword) return <span>{sentence}</span>;
    const regex = new RegExp(`(${keyword})`, 'gi');
    const parts = sentence.split(regex);
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === keyword.toLowerCase() ? (
            <span key={i} className="text-teal-400 font-bold bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/20">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  // 1. All words mastered screen
  if (activeItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-2xl glass-panel min-h-[420px] transition-all duration-300">
        <div className="w-20 h-20 bg-gradient-to-tr from-teal-400 to-violet-500 text-white flex items-center justify-center rounded-full shadow-2xl shadow-teal-500/20 mb-6 animate-bounce">
          <Sparkles className="h-10 w-10" />
        </div>
        <h3 className="text-2xl font-display font-extrabold mb-3 text-slate-100">
          Perfect Score! 🎉
        </h3>
        <p className="text-sm text-slate-400 max-w-sm mb-8 leading-relaxed">
          Amazing job! You have fully mastered all the vocabulary in this category. Why not import a new set or reset to review?
        </p>
        <button
          onClick={onResetCategory}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-400 to-emerald-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:scale-102 transition-all duration-300 cursor-pointer btn-depress"
        >
          <RefreshCw className="h-5 w-5 animate-spin-slow" />
          Restart Category Review
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full justify-between gap-5" id="flashcard-area-container">
      {/* Dynamic progress bar label */}
      <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-400/80">
        <span>Learning Active Queue</span>
        <span>Word {currentIndex + 1} of {activeItems.length}</span>
      </div>

      {/* 3D Flashcard Stage */}
      <div className="perspective-container h-[280px] sm:h-[320px] md:h-[340px] w-full">
        <div 
          onClick={handleFlip}
          className={`flip-card-inner cursor-pointer ${isFlipped ? 'is-flipped' : ''}`}
        >
          {/* FRONT FACE */}
          <div className="flip-card-front glass-panel bg-slate-900/40 dark:bg-slate-900/70 hover:border-teal-500/30 p-8 select-none flex flex-col justify-between">
            {/* Top bar indicator */}
            <div className="w-full flex justify-between items-center text-[11px] font-mono opacity-50">
              <span className="uppercase tracking-widest text-slate-400">Click Card to Flip</span>
              <span className="uppercase tracking-widest text-teal-400 font-bold">Front</span>
            </div>

            {/* Central Word and audio button */}
            <div className="flex flex-col items-center gap-4">
              <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight text-slate-100 bg-gradient-to-b from-white to-slate-200 bg-clip-text text-transparent">
                {currentItem.eng}
              </h1>
              
              <button
                onClick={handlePronounce}
                className="p-3.5 rounded-full bg-slate-800/60 dark:bg-slate-800/80 text-teal-400 hover:text-white hover:bg-teal-500/20 border border-slate-700/50 hover:border-teal-500/30 shadow-lg transition-all duration-300 hover:scale-110 cursor-pointer btn-depress"
                title="Pronounce Word"
              >
                <Volume2 className="h-5.5 w-5.5" />
              </button>
            </div>

            {/* Helper Hint */}
            <div className="text-xs text-slate-500 font-mono italic">
              Tap anywhere to reveal definition & examples
            </div>
          </div>

          {/* BACK FACE */}
          <div className="flip-card-back glass-panel bg-slate-900/50 dark:bg-slate-900/80 border-teal-500/20 p-6 md:p-8 select-none flex flex-col justify-between">
            {/* Top bar indicator */}
            <div className="w-full flex justify-between items-center text-[11px] font-mono opacity-50 mb-2">
              <span className="uppercase tracking-widest text-slate-400">Click to Flip Back</span>
              <span className="uppercase tracking-widest text-violet-400 font-bold">Back</span>
            </div>

            {/* Vocab details */}
            <div className="flex-1 flex flex-col justify-center gap-3.5 md:gap-4 max-w-xl text-center">
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <span className="text-xl md:text-2xl font-display font-bold text-slate-200">
                  {currentItem.eng}
                </span>
                <span className="text-sm font-mono text-slate-400 bg-slate-950/40 px-2.5 py-0.5 rounded border border-white/5">
                  {currentItem.ipa}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-violet-400 bg-violet-400/10 border border-violet-400/20 px-2 py-0.5 rounded-full">
                  {currentItem.type}
                </span>
              </div>

              {/* Translation */}
              <p className="text-lg font-medium text-teal-300 tracking-wide font-display px-2">
                {currentItem.viet}
              </p>

              {/* Example sentence with highlighting */}
              <div className="text-sm text-slate-300 bg-slate-950/20 dark:bg-slate-950/40 border border-white/5 p-3.5 rounded-xl text-left italic leading-relaxed">
                <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1 not-italic font-bold">Example Sentence:</span>
                <HighlightKeyword sentence={currentItem.example} keyword={currentItem.eng} />
              </div>
            </div>

            <div className="text-xs text-slate-500 font-mono italic mt-2">
              Tap anywhere to see front
            </div>
          </div>
        </div>
      </div>

      {/* Control Action Buttons */}
      <div className="flex items-center justify-between gap-3.5 md:gap-4">
        {/* Reset / Flip Back button */}
        <button
          onClick={handleFlip}
          className="p-3.5 rounded-xl bg-slate-900/40 hover:bg-slate-800/40 border border-slate-700/30 hover:border-slate-500/20 text-slate-400 hover:text-slate-200 transition-all duration-200 cursor-pointer btn-depress"
          title="Flip Card"
        >
          <RotateCcw className="h-5 w-5" />
        </button>

        {/* Keep/Review (Hard) button */}
        <button
          onClick={() => onNext(false)}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 hover:text-rose-300 font-semibold rounded-xl text-sm transition-all duration-300 cursor-pointer btn-depress"
        >
          <AlertCircle className="h-4.5 w-4.5" />
          Hard / Review
        </button>

        {/* Mastered (Easy) button */}
        <button
          onClick={() => onNext(true)}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 hover:from-teal-400 hover:to-emerald-400 font-extrabold rounded-xl text-sm shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 transition-all duration-300 cursor-pointer btn-depress"
        >
          <Check className="h-5 w-5 stroke-[2.5]" />
          Easy / Mastered
        </button>
      </div>
    </div>
  );
};
