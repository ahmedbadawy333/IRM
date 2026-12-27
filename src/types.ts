export type ChapterStatus = 'included' | 'partial' | 'reading_only' | 'excluded';

export type AppView = 'syllabus' | 'reader' | 'definitions' | 'comparisons' | 'lab' | 'quiz' | 'flashcards';

export type LabId = 'income' | 'index' | 'equilibrium' | 'labor_inflation' | 'cycle';

export interface TableBlock {
  title?: string;
  headers: string[];
  rows: string[][];
  note?: string;
}

export interface SolvedExample {
  title: string;
  problem: string;
  steps: string[];
  result: string;
  note?: string;
}

export interface LessonItem {
  heading?: string;
  text: string;
  tag?: string;
}

export interface ChapterSection {
  id: string;
  title: string;
  statusTag?: 'included' | 'reading_only' | 'context' | 'note';
  summary?: string;
  paragraphs?: string[];
  formulas?: { label: string; expression: string; explanation?: string }[];
  bullets?: LessonItem[];
  table?: TableBlock;
  examples?: SolvedExample[];
  labLink?: { labId: LabId; label: string };
}

export interface Chapter {
  id: number;
  numberLabel: string;
  title: string;
  author: string;
  pdfPages: string;
  bookPageStart: number;
  status: ChapterStatus;
  statusLabel: string;
  shortNote: string;
  includedSummary: string;
  excludedSummary?: string;
  quizCount: number;
  examQuizCount: number;
  formulaCount: number;
  keyTopics: string[];
  sections: ChapterSection[];
}

export interface QuizQuestion {
  id: string;
  chapterId: number;
  chapterLabel: string;
  originalNumber: number;
  question: string;
  options: { key: 'أ' | 'ب' | 'ج' | 'د'; text: string }[];
  correctKey: 'أ' | 'ب' | 'ج' | 'د';
  explanation: string;
  isCoreExam: boolean;
  source?: 'book' | 'extracted';
  sourceNote?: string;
}

export interface TrueFalseQuestion {
  id: string;
  chapterId: number;
  chapterLabel: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
  isCoreExam: boolean;
  sourceNote?: string;
}

export interface DefinitionEntry {
  id: string;
  chapterId: number;
  chapterLabel: string;
  term: string;
  englishTerm?: string;
  definition: string;
  formula?: string;
  isCoreExam: boolean;
  note?: string;
}

export interface ComparisonEntry {
  id: string;
  chapterId: number;
  chapterLabel: string;
  title: string;
  subtitle?: string;
  headers: string[];
  rows: string[][];
  takeaway?: string;
  isCoreExam: boolean;
}

export interface Flashcard {
  id: string;
  chapterId: number;
  chapterLabel: string;
  category: 'تعريف' | 'قانون' | 'مقارنة' | 'أنواع' | 'مفهوم';
  front: string;
  back: string;
  hint?: string;
}

export interface StudyProgress {
  completedChapters: number[];
  quizBestScores: Record<string, { score: number; total: number; date: string }>;
  masteredFlashcards: string[];
  reviewFlashcards: string[];
  darkMode: boolean;
}
