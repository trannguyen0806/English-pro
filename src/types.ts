export interface VocabItem {
  id: string;
  eng: string;
  type: string; // e.g. "verb", "noun", "adjective", "adverb"
  ipa: string;
  viet: string;
  example: string;
  distractors: string[]; // 3 wrong answers for the quiz
}

export interface VocabularyDatabase {
  [categoryKey: string]: VocabItem[];
}

export interface UserProgress {
  masteredIds: string[]; // ids of mastered words
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
}

export type AppMode = 'flashcard' | 'quiz' | 'docs' | 'leaderboard' | 'translate' | 'pvp' | 'camera_tutor';
export type AppTheme = 'dark' | 'light' | 'ocean' | 'lavender';

export interface CategoryInfo {
  key: string;
  label: string;
  icon: string;
}
