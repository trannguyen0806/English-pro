import React, { useState, useEffect } from 'react';
import { Volume2, CheckCircle2, XCircle, ChevronRight, HelpCircle, Sparkles, RefreshCw } from 'lucide-react';
import { VocabItem } from '../types';
import { pronounceWord } from '../utils/speech';

interface QuizAreaProps {
  items: VocabItem[];
  currentIndex: number;
  onNext: (isMastered: boolean) => void;
  onResetCategory: () => void;
  masteredIds: string[];
  onCorrectAnswer?: () => void;
}

export const QuizArea: React.FC<QuizAreaProps> = ({
  items,
  currentIndex,
  onNext,
  onResetCategory,
  masteredIds,
  onCorrectAnswer
}) => {
  // Filter active unmastered items
  const activeItems = items.filter(item => !masteredIds.includes(item.id));
  const currentItem = activeItems[currentIndex];

  const [choices, setChoices] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // Trigger choice shuffling whenever active word changes
  useEffect(() => {
    if (currentItem) {
      // Correct translation
      const correctAnswer = currentItem.viet;
      
      // Distractors
      const currentDistractors = currentItem.distractors && currentItem.distractors.length >= 3
        ? currentItem.distractors
        : ["Bản dịch sai A", "Bản dịch sai B", "Bản dịch sai C"];

      // Mix them together and shuffle
      const allOptions = [correctAnswer, ...currentDistractors];
      const shuffled = [...allOptions].sort(() => Math.random() - 0.5);
      
      setChoices(shuffled);
      setSelectedOption(null);
      setIsAnswered(false);
      setIsCorrect(false);
    }
  }, [currentItem?.id]);

  const handlePronounce = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentItem) {
      pronounceWord(currentItem.eng);
    }
  };

  const handleOptionClick = (option: string) => {
    if (isAnswered) return; // Prevent multiple answers

    setSelectedOption(option);
    setIsAnswered(true);

    const correct = option === currentItem.viet;
    setIsCorrect(correct);

    if (correct && onCorrectAnswer) {
      onCorrectAnswer();
    }
  };

  const handleNext = (markAsMastered: boolean) => {
    onNext(markAsMastered);
  };

  // 1. All words mastered screen
  if (activeItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-2xl glass-panel min-h-[420px] transition-all duration-300">
        <div className="w-20 h-20 bg-gradient-to-tr from-teal-400 to-violet-500 text-white flex items-center justify-center rounded-full shadow-2xl shadow-teal-500/20 mb-6 animate-bounce">
          <Sparkles className="h-10 w-10" />
        </div>
        <h3 className="text-2xl font-display font-extrabold mb-3 text-slate-100">
          Quiz Complete! 🎉
        </h3>
        <p className="text-sm text-slate-400 max-w-sm mb-8 leading-relaxed">
          You have mastered all the cards! There are no words left to quiz. Reset the category or import a new file to start again.
        </p>
        <button
          onClick={onResetCategory}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-400 to-emerald-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:scale-102 transition-all duration-300 cursor-pointer btn-depress"
        >
          <RefreshCw className="h-5 w-5" />
          Restart Quiz Review
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full justify-between gap-5" id="quiz-area-container">
      {/* Quiz Progress Header */}
      <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-400/80">
        <span className="flex items-center gap-1.5 text-violet-400">
          <HelpCircle className="h-4 w-4 animate-pulse" />
          Challenge Active
        </span>
        <span>Question {currentIndex + 1} of {activeItems.length}</span>
      </div>

      {/* Interactive Quiz Question Box */}
      <div className="p-6 md:p-8 rounded-2xl bg-slate-900/30 dark:bg-slate-900/50 border border-white/5 flex flex-col items-center justify-center text-center min-h-[160px]">
        <span className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-2">Translate this word</span>
        <h2 className="text-3xl md:text-4xl font-display font-extrabold text-slate-100 mb-3 select-all">
          {currentItem.eng}
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-sm font-mono text-slate-400 bg-slate-950/40 px-2.5 py-0.5 rounded border border-white/5">
            {currentItem.ipa}
          </span>
          <button
            onClick={handlePronounce}
            className="p-2 rounded-full bg-slate-800/60 dark:bg-slate-800/80 text-teal-400 hover:text-white hover:bg-teal-500/20 border border-slate-700/50 transition-all cursor-pointer btn-depress"
            title="Pronounce word"
          >
            <Volume2 className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Multiple Choices Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {choices.map((option, index) => {
          const isSelected = selectedOption === option;
          const isCorrectAnswer = option === currentItem.viet;
          
          let optionStyle = "bg-slate-900/20 dark:bg-slate-900/40 border-white/5 text-slate-300 hover:bg-slate-800/30 hover:border-slate-700/50";
          let icon = null;

          if (isAnswered) {
            if (isCorrectAnswer) {
              // Highlight the correct answer in emerald
              optionStyle = "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-semibold shadow-sm shadow-emerald-500/5";
              icon = <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />;
            } else if (isSelected) {
              // Highlight user's wrong choice in red
              optionStyle = "bg-rose-500/10 border-rose-500/40 text-rose-400 font-semibold";
              icon = <XCircle className="h-4 w-4 text-rose-400 shrink-0" />;
            } else {
              // Dim the rest of options
              optionStyle = "bg-slate-950/20 dark:bg-slate-950/30 border-transparent text-slate-500 opacity-60";
            }
          }

          return (
            <button
              key={index}
              onClick={() => handleOptionClick(option)}
              disabled={isAnswered}
              className={`w-full flex items-center justify-between p-4 rounded-xl border text-left text-sm font-medium transition-all duration-300 ${optionStyle} ${!isAnswered ? 'cursor-pointer btn-depress' : 'cursor-default'}`}
            >
              <span>{option}</span>
              {icon}
            </button>
          );
        })}
      </div>

      {/* Answer Feedback / Next Buttons */}
      <div className="h-[76px] flex items-center justify-center">
        {isAnswered ? (
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-slate-950/30 dark:bg-slate-950/50 border border-white/5 rounded-xl animate-fadeIn">
            <div className="text-sm font-medium pl-2">
              {isCorrect ? (
                <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                  ✨ Correct translation!
                </span>
              ) : (
                <span className="text-rose-400 font-semibold flex items-center gap-1.5">
                  😢 Incorrect choice. Review this!
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* If correct, offer option to mark as mastered */}
              {isCorrect ? (
                <button
                  onClick={() => handleNext(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1 px-4 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-lg shadow-md transition-all duration-200 cursor-pointer btn-depress hover:opacity-90"
                >
                  Mastered (Add to list)
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : null}

              {/* Keep in loop / Continue button */}
              <button
                onClick={() => handleNext(false)}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 px-4 py-2.5 text-xs font-semibold rounded-lg border transition-all duration-200 cursor-pointer btn-depress ${
                  isCorrect 
                    ? 'bg-slate-800/40 border-slate-700/35 text-slate-300 hover:bg-slate-800/60' 
                    : 'bg-rose-500/15 border-rose-500/35 text-rose-300 hover:bg-rose-500/25'
                }`}
              >
                {isCorrect ? 'Keep reviewing' : 'Continue review'}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 font-mono italic animate-pulse flex items-center gap-2">
            💡 Tap an option above to test your vocabulary!
          </div>
        )}
      </div>
    </div>
  );
};
