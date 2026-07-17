import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { FlashcardArea } from './components/FlashcardArea';
import { QuizArea } from './components/QuizArea';
import { DocsArea } from './components/DocsArea';
import { LeaderboardArea } from './components/LeaderboardArea';
import { TranslateArea } from './components/TranslateArea';
import { MasteredList } from './components/MasteredList';
import { AuthSystem } from './components/AuthSystem';
import { PromoVideo3D } from './components/PromoVideo3D';
import { PvPArena } from './components/PvPArena';
import { AICameraTutor } from './components/AICameraTutor';
import { defaultDatabase, categoriesList } from './data';
import { VocabItem, VocabularyDatabase, AppMode, AppTheme } from './types';

export default function App() {
  // 0. Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPromoOpen, setIsPromoOpen] = useState(false);

  // 1. Theme Management ('dark' by default as requested: "Theme: Advanced Dark Mode")
  const [theme, setTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as AppTheme) || 'dark';
  });

  // 2. Vocabulary Database State
  const [database, setDatabase] = useState<VocabularyDatabase>(() => {
    const saved = localStorage.getItem('vocab_db');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.daily_comm || parsed.tech_dev || parsed.ielts_vocab) {
          localStorage.removeItem('vocab_db');
          localStorage.removeItem('vocab_categories');
          return defaultDatabase;
        }
        
        // Auto-merge new vocabulary items from defaultDatabase if they don't exist yet
        let changed = false;
        Object.keys(defaultDatabase).forEach((catKey) => {
          if (!parsed[catKey]) {
            parsed[catKey] = [...defaultDatabase[catKey]];
            changed = true;
          } else {
            const existingIds = new Set(parsed[catKey].map((item: any) => item.id));
            const missingItems = defaultDatabase[catKey].filter((item: any) => !existingIds.has(item.id));
            if (missingItems.length > 0) {
              parsed[catKey] = [...parsed[catKey], ...missingItems];
              changed = true;
            }
          }
        });
        if (changed) {
          localStorage.setItem('vocab_db', JSON.stringify(parsed));
        }
        
        return parsed;
      } catch (e) {
        console.error("Error reading saved database, reverting to defaults", e);
      }
    }
    return defaultDatabase;
  });

  // 3. Categories List
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('vocab_categories');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.some((c: any) => 
          c.key === 'daily_comm' || 
          c.key === 'tech_dev' || 
          c.key === 'ielts_vocab' || 
          c.label === 'Tiếng Anh công nghệ' || 
          c.label === 'Từ vựng Tiếng Anh'
        )) {
          localStorage.removeItem('vocab_categories');
          return categoriesList;
        }
        return parsed;
      } catch (e) {
        console.error("Error reading categories, reverting to defaults");
      }
    }
    return categoriesList;
  });

  const [activeCategory, setActiveCategory] = useState<string>(() => {
    return Object.keys(database)[0] || 'giao_tiep_hang_ngay';
  });

  // 4. Learning States
  const [mode, setMode] = useState<AppMode>('flashcard');
  const [currentIndex, setCurrentIndex] = useState(0);

  // 5. User Progress State
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('mastered_ids');
    return saved ? JSON.parse(saved) : [];
  });

  const [streak, setStreak] = useState<number>(() => {
    const saved = localStorage.getItem('user_streak');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [lastActiveDate, setLastActiveDate] = useState<string>(() => {
    return localStorage.getItem('last_active_date') || '';
  });

  // 6. Gamified Leaderboard & Auth Elevate
  const [currentUser, setCurrentUser] = useState<any>(() => {
    const saved = localStorage.getItem('sim_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [userTokens, setUserTokens] = useState<number>(() => {
    const saved = localStorage.getItem('sim_user_tokens');
    return saved ? parseInt(saved, 10) : 0;
  });

  // Client-side Active Use Tracker State
  const [clickCount, setClickCount] = useState(0);
  const [keypressCount, setKeypressCount] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(0);
  const [hasMasteredWord, setHasMasteredWord] = useState(false);

  // Compute if the current session qualifies as "Active Use" based on active criteria
  const isClientActiveUse = clickCount >= 3 || keypressCount >= 3 || hasScrolled || focusSeconds >= 15 || hasMasteredWord;

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('sim_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('sim_current_user');
      // If logging out, we can reset or maintain tokens. We maintain tokens as they are stored on the account backup.
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('sim_user_tokens', String(userTokens));
  }, [userTokens]);

  // Side Effect: Apply Theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'ocean', 'lavender');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Side Effect: Sync Database changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('vocab_db', JSON.stringify(database));
  }, [database]);

  // Side Effect: Sync Categories changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('vocab_categories', JSON.stringify(categories));
  }, [categories]);

  // Client-side interaction listeners to detect "Active Use"
  useEffect(() => {
    const handleGlobalClick = () => setClickCount(prev => prev + 1);
    const handleGlobalKey = () => setKeypressCount(prev => prev + 1);
    const handleGlobalScroll = () => {
      if (window.scrollY > 20) {
        setHasScrolled(true);
      }
    };

    window.addEventListener('click', handleGlobalClick);
    window.addEventListener('keydown', handleGlobalKey);
    window.addEventListener('scroll', handleGlobalScroll);

    // Active Focus Timer: counts seconds when tab is active and visible
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setFocusSeconds(prev => {
          if (prev >= 30) return prev; // cap at 30s
          return prev + 1;
        });
      }
    }, 1000);

    return () => {
      window.removeEventListener('click', handleGlobalClick);
      window.removeEventListener('keydown', handleGlobalKey);
      window.removeEventListener('scroll', handleGlobalScroll);
      clearInterval(interval);
    };
  }, []);

  // Sync initial passive check or automatic active check to server
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    
    const evaluateStreakOnServer = async (activeState: boolean) => {
      try {
        const res = await fetch('/api/streak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            current_time_local: today,
            last_activity_date_local: lastActiveDate || null,
            current_streak_count: streak,
            is_active_use: activeState
          })
        });
        if (res.ok) {
          const data = await res.json();
          // We only save to local state if either is_active_use is true OR if it's the very first evaluation
          if (activeState || !lastActiveDate) {
            setStreak(data.current_streak_count);
            setLastActiveDate(data.last_activity_date_local);
            localStorage.setItem('user_streak', String(data.current_streak_count));
            if (data.last_activity_date_local) {
              localStorage.setItem('last_active_date', data.last_activity_date_local);
            }
          }
        }
      } catch (err) {
        console.error("Error communicating with Streak Logic Engine API:", err);
      }
    };

    // Evaluate initially (passive check)
    evaluateStreakOnServer(false);
  }, []);

  // Auto-trigger streak elevation once user meets active criteria
  useEffect(() => {
    if (isClientActiveUse) {
      const today = new Date().toISOString().split('T')[0];
      const triggerActiveStreak = async () => {
        try {
          const res = await fetch('/api/streak', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              current_time_local: today,
              last_activity_date_local: lastActiveDate || null,
              current_streak_count: streak,
              is_active_use: true
            })
          });
          if (res.ok) {
            const data = await res.json();
            setStreak(data.current_streak_count);
            setLastActiveDate(data.last_activity_date_local);
            localStorage.setItem('user_streak', String(data.current_streak_count));
            if (data.last_activity_date_local) {
              localStorage.setItem('last_active_date', data.last_activity_date_local);
            }
          }
        } catch (err) {
          console.error("Error auto-syncing active streak:", err);
        }
      };
      triggerActiveStreak();
    }
  }, [isClientActiveUse]);

  // Side Effect: Sync Mastered list to LocalStorage
  useEffect(() => {
    localStorage.setItem('mastered_ids', JSON.stringify(masteredIds));
  }, [masteredIds]);

  // Reset active card index when changing categories or modes
  useEffect(() => {
    setCurrentIndex(0);
  }, [activeCategory, mode]);

  // Helper: Get active vocabulary items
  const activeCategoryItems = database[activeCategory] || [];
  
  // Filter out mastered items for learning progress calculations
  const unmasteredItems = activeCategoryItems.filter(item => !masteredIds.includes(item.id));
  const masteredInCategory = activeCategoryItems.filter(item => masteredIds.includes(item.id));

  // Toggle dark/light/ocean/lavender theme
  const toggleTheme = () => {
    const themes: AppTheme[] = ['dark', 'light', 'ocean', 'lavender'];
    setTheme(prev => {
      const idx = themes.indexOf(prev);
      return themes[(idx + 1) % themes.length];
    });
  };

  // Streak & Active Date calculation (Server API proxy)
  const updateStreakAndActivity = async () => {
    const today = new Date().toISOString().split('T')[0];
    try {
      const res = await fetch('/api/streak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_time_local: today,
          last_activity_date_local: lastActiveDate || null,
          current_streak_count: streak,
          is_active_use: true
        })
      });
      if (res.ok) {
        const data = await res.json();
        setStreak(data.current_streak_count);
        setLastActiveDate(data.last_activity_date_local);
        localStorage.setItem('user_streak', String(data.current_streak_count));
        if (data.last_activity_date_local) {
          localStorage.setItem('last_active_date', data.last_activity_date_local);
        }
      }
    } catch (err) {
      console.error("Error updating streak with API:", err);
    }
  };

  // Handle advancing in active list (Mastered or Review)
  const handleWordStatus = (isMastered: boolean) => {
    if (unmasteredItems.length === 0) return;

    const currentWord = unmasteredItems[currentIndex];

    if (isMastered) {
      // Add to mastered list
      const updatedMastered = [...masteredIds, currentWord.id];
      setMasteredIds(updatedMastered);
      setHasMasteredWord(true);

      // Trigger streak calculation
      updateStreakAndActivity();

      // Adjust index if we are on the last item of the queue
      if (currentIndex >= unmasteredItems.length - 1) {
        setCurrentIndex(0);
      }
    } else {
      // Kept in active loop -> Move index to next item in the filtered loop
      if (unmasteredItems.length > 1) {
        setCurrentIndex((currentIndex + 1) % unmasteredItems.length);
      }
    }
  };

  // Reset mastered status for the entire active category
  const handleResetCategory = () => {
    const activeItemIds = activeCategoryItems.map(item => item.id);
    const updatedMastered = masteredIds.filter(id => !activeItemIds.includes(id));
    setMasteredIds(updatedMastered);
    setCurrentIndex(0);
  };

  // Remove a single word from mastered list (Undo)
  const handleUnmasterWord = (wordId: string) => {
    const updatedMastered = masteredIds.filter(id => id !== wordId);
    setMasteredIds(updatedMastered);
    
    // Reset index safely to 0 to prevent bounds crash
    setCurrentIndex(0);
  };

  // Handle JSON vocabulary import
  const handleImportVocabulary = (importedDb: VocabularyDatabase) => {
    // 1. Merge imported categories into database
    setDatabase(prev => {
      const nextDb = { ...prev };
      for (const key in importedDb) {
        if (nextDb[key]) {
          // Merge items, avoiding identical IDs
          const existingIds = new Set(nextDb[key].map(item => item.id));
          const uniqueNewItems = importedDb[key].filter(item => !existingIds.has(item.id));
          nextDb[key] = [...nextDb[key], ...uniqueNewItems];
        } else {
          nextDb[key] = importedDb[key];
        }
      }
      return nextDb;
    });

    // 2. Add category to categories dropdown list if it doesn't exist
    const importedKeys = Object.keys(importedDb);
    if (importedKeys.length > 0) {
      const firstImportedKey = importedKeys[0];
      
      setCategories(prev => {
        const existingKeys = new Set(prev.map(c => c.key));
        const newCats = [...prev];
        
        importedKeys.forEach(key => {
          if (!existingKeys.has(key)) {
            // Capitalize key name for standard label
            const label = key
              .split('_')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ');

            newCats.push({
              key,
              label: label || 'Imported Vocab',
              icon: 'FileSpreadsheet'
            });
          }
        });
        return newCats;
      });

      // 3. Set newly imported category as active and reset counters
      setActiveCategory(firstImportedKey);
      setCurrentIndex(0);
    }
  };

  // Flat helper list of all vocabulary in the active category
  const allCategoryWords = activeCategoryItems;

  const themeClasses = {
    dark: 'bg-[#121824] text-slate-100',
    light: 'bg-[#f4f7f6] text-slate-800',
    ocean: 'bg-[#ebf3f7] text-[#1c2e3d]',
    lavender: 'bg-[#f4f0fa] text-[#2b1b4d]'
  };

  return (
    <div 
      className={`min-h-screen w-full transition-colors duration-500 overflow-y-auto ${
        themeClasses[theme] || themeClasses.dark
      }`}
    >
      {/* Background ambient mesh glow circles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-teal-500/5 dark:bg-teal-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-[120px]" />
      </div>

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto p-4 md:p-6 lg:p-8 flex flex-col justify-start min-h-screen">
        {/* Header (Top Bar) */}
        <Header 
          theme={theme} 
          toggleTheme={toggleTheme} 
          setTheme={setTheme}
          streak={streak} 
          onOpenAuth={() => setIsAuthOpen(true)} 
          currentUser={currentUser}
          setMode={setMode}
          currentMode={mode}
          onOpenPromo={() => setIsPromoOpen(true)}
        />

        {/* Bento Grid Layout */}
        <main className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch relative">
          {/* LEFT SECTION (Sidebar, Stats & Import) - Width: 33.3% on desktop (4 cols out of 12) */}
          <section className="col-span-1 md:col-span-4 flex flex-col gap-5">
            {/* Bento Card 1: Sidebar Controls & Selector */}
            <Sidebar
              categories={categories}
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              mode={mode}
              setMode={setMode}
              onImport={handleImportVocabulary}
              masteredCount={masteredInCategory.length}
              totalCount={activeCategoryItems.length}
              theme={theme}
            />

            {/* Bento Card 3: Mastered Words List (Below Sidebar) */}
            <MasteredList
              allWords={allCategoryWords}
              masteredIds={masteredIds}
              onUnmasterWord={handleUnmasterWord}
            />
          </section>

          {/* RIGHT SECTION (Main Learning Stage) - Width: 66.6% on desktop (8 cols out of 12) */}
          <section className="col-span-1 md:col-span-8 rounded-[2.5rem] glass-panel p-6 md:p-10 flex flex-col justify-between min-h-[500px] md:min-h-[580px] bg-[#1e293b]/30 dark:bg-[#1e293b]/50 relative overflow-hidden">
            {/* Ambient Bento glow spots as requested in styling guide */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#2DD4BF]/10 rounded-full blur-[80px] pointer-events-none"></div>
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#A855F7]/10 rounded-full blur-[80px] pointer-events-none"></div>

            <div className="relative z-10 flex flex-col h-full justify-between gap-5">
              {mode === 'docs' ? (
                <DocsArea />
              ) : mode === 'leaderboard' ? (
                <LeaderboardArea
                  currentUser={currentUser}
                  userTokens={userTokens}
                  onOpenAuth={() => setIsAuthOpen(true)}
                  streak={streak}
                  lastActiveDate={lastActiveDate}
                  onStreakUpdate={updateStreakAndActivity}
                  clickCount={clickCount}
                  keypressCount={keypressCount}
                  hasScrolled={hasScrolled}
                  focusSeconds={focusSeconds}
                  hasMasteredWord={hasMasteredWord}
                  isClientActiveUse={isClientActiveUse}
                />
              ) : mode === 'translate' ? (
                <TranslateArea />
              ) : mode === 'camera_tutor' ? (
                <AICameraTutor
                  userTokens={userTokens}
                  setUserTokens={setUserTokens}
                  streak={streak}
                  setStreak={setStreak}
                />
              ) : mode === 'pvp' ? (
                <PvPArena
                  userTokens={userTokens}
                  setUserTokens={setUserTokens}
                  streak={streak}
                  setStreak={setStreak}
                />
              ) : mode === 'flashcard' ? (
                <FlashcardArea
                  items={activeCategoryItems}
                  currentIndex={currentIndex}
                  onNext={handleWordStatus}
                  onResetCategory={handleResetCategory}
                  masteredIds={masteredIds}
                />
              ) : (
                <QuizArea
                  items={activeCategoryItems}
                  currentIndex={currentIndex}
                  onNext={handleWordStatus}
                  onResetCategory={handleResetCategory}
                  masteredIds={masteredIds}
                  onCorrectAnswer={() => {
                    if (currentUser) {
                      setUserTokens(prev => prev + 1);
                    }
                  }}
                />
              )}
            </div>
          </section>
        </main>

        {/* Footer Learning Tip */}
        <footer className="mt-8 text-center shrink-0">
          <p className="text-[11px] text-slate-500 font-mono tracking-wide">
            💡 Learning Tip: Consistency is more important than duration. Spend 10 minutes every single day.
          </p>
        </footer>
      </div>

      {/* Auth System Modal */}
      <AuthSystem
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        masteredIds={masteredIds}
        setMasteredIds={setMasteredIds}
        database={database}
        setDatabase={setDatabase}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
      />

      {/* Cinematic 3D Presentation Promo Video */}
      <PromoVideo3D
        isOpen={isPromoOpen}
        onClose={() => setIsPromoOpen(false)}
      />
    </div>
  );
}
