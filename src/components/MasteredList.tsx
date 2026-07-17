import React from 'react';
import { Volume2, CheckCircle, Undo, Sparkles, AlertCircle } from 'lucide-react';
import { VocabItem } from '../types';
import { pronounceWord } from '../utils/speech';

interface MasteredListProps {
  allWords: VocabItem[];
  masteredIds: string[];
  onUnmasterWord: (id: string) => void;
}

export const MasteredList: React.FC<MasteredListProps> = ({
  allWords,
  masteredIds,
  onUnmasterWord
}) => {
  // Filter vocabulary lists that correspond to mastered IDs
  const masteredWords = allWords.filter(item => masteredIds.includes(item.id));

  const handlePronounce = (eng: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering other click handlers if nested
    pronounceWord(eng);
  };

  return (
    <div className="flex flex-col h-full min-h-[220px] max-h-[300px] p-5 rounded-[2rem] glass-panel" id="mastered-list-container">
      {/* List Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-teal-400/10 text-teal-400">
            <CheckCircle className="h-4 w-4" />
          </div>
          <h4 className="font-display font-bold text-sm text-slate-200">
            Mastered This Session
          </h4>
        </div>
        <span className="font-mono text-xs text-teal-400 font-bold bg-teal-500/10 px-2 py-0.5 rounded-full border border-teal-500/20">
          {masteredWords.length} Words
        </span>
      </div>

      {/* Scrollable Word list */}
      <div className="flex-1 overflow-y-auto pr-1">
        {masteredWords.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div className="p-3 bg-slate-900/40 dark:bg-slate-900/60 rounded-full border border-white/5 text-slate-500 mb-2">
              <AlertCircle className="h-5 w-5" />
            </div>
            <p className="text-xs text-slate-400 font-medium max-w-[200px]">
              No words mastered yet. Tap "Easy" or pass quizzes to add items!
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {masteredWords.map((word) => (
              <div
                key={word.id}
                onClick={(e) => handlePronounce(word.eng, e)}
                className="group w-full flex items-center justify-between p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 hover:bg-slate-900/30 dark:hover:bg-slate-800/20 border border-transparent hover:border-teal-500/15 cursor-pointer transition-all duration-200"
                title="Click to pronounce"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Speakers/pronounce icon */}
                  <div className="p-1.5 rounded-lg bg-slate-850 dark:bg-slate-900 text-slate-400 group-hover:text-teal-400 group-hover:bg-teal-500/10 transition-colors">
                    <Volume2 className="h-3.5 w-3.5" />
                  </div>
                  
                  {/* Word definition info */}
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-display font-bold text-sm text-slate-200 group-hover:text-teal-300 transition-colors truncate">
                        {word.eng}
                      </span>
                      <span className="text-[9px] font-mono uppercase tracking-wider text-violet-400 bg-violet-400/10 px-1.5 py-0.5 rounded-full border border-violet-400/10 leading-none">
                        {word.type}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 truncate mt-0.5">
                      {word.viet}
                    </span>
                  </div>
                </div>

                {/* Unmaster / Undo button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // Avoid triggering pronunciation when clicking Undo
                    onUnmasterWord(word.id);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-orange-400 hover:bg-orange-500/10 transition-all cursor-pointer btn-depress opacity-40 group-hover:opacity-100"
                  title="Undo Mastered State"
                >
                  <Undo className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Motivation text */}
      {masteredWords.length > 0 && (
        <div className="pt-2 border-t border-white/5 mt-2 flex items-center gap-1.5 text-[10px] font-mono text-slate-500 shrink-0">
          <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
          <span>Keep pushing! Daily goal is 10 words.</span>
        </div>
      )}
    </div>
  );
};
