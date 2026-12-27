import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { AppView, LabId, StudyProgress } from './types';
import { CHAPTERS, COURSE_META } from './data/syllabus';
import { QUIZ_QUESTIONS } from './data/quizzes';
import { TRUE_FALSE_QUESTIONS } from './data/trueFalse';
import { DEFINITIONS } from './data/definitions';
import { COMPARISONS } from './data/comparisons';
import { FLASHCARDS } from './data/flashcards';
import { BadawyLogo } from './components/BadawyLogo';
import { SyllabusView } from './components/SyllabusView';
import { ReaderView } from './components/ReaderView';
import { DefinitionsView } from './components/DefinitionsView';
import { ComparisonsView } from './components/ComparisonsView';
import { EconomicsLab } from './components/EconomicsLab';
import { QuizView } from './components/QuizView';
import { FlashcardsView } from './components/FlashcardsView';

const STORAGE_KEY = 'macroeconomics_study_progress_v1';

const DEFAULT_PROGRESS: StudyProgress = {
  completedChapters: [],
  quizBestScores: {},
  masteredFlashcards: [],
  reviewFlashcards: [],
  darkMode: false,
};

function loadProgress(): StudyProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
      quizBestScores: parsed.quizBestScores && typeof parsed.quizBestScores === 'object' ? parsed.quizBestScores : {},
      masteredFlashcards: Array.isArray(parsed.masteredFlashcards) ? parsed.masteredFlashcards : [],
      reviewFlashcards: Array.isArray(parsed.reviewFlashcards) ? parsed.reviewFlashcards : [],
      darkMode: Boolean(parsed.darkMode),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'syllabus', label: 'الخطة' },
  { id: 'reader', label: 'الشرح' },
  { id: 'definitions', label: 'التعريفات' },
  { id: 'comparisons', label: 'المقارنات' },
  { id: 'lab', label: 'المختبر' },
  { id: 'flashcards', label: 'البطاقات' },
];

export default function App() {
  const [view, setView] = useState<AppView>('syllabus');
  const [activeChapterId, setActiveChapterId] = useState<number>(2);
  const [activeLab, setActiveLab] = useState<LabId>('equilibrium');
  const [quizFilter, setQuizFilter] = useState<number | 'all'>('all');
  const [quizMode, setQuizMode] = useState<'practice' | 'exam'>('practice');
  const [quizType, setQuizType] = useState<'mcq' | 'tf'>('mcq');
  const [quizKey, setQuizKey] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.darkMode]);

  const navigate = (nextView: AppView) => {
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReader = (chapterId: number) => {
    setActiveChapterId(chapterId);
    navigate('reader');
  };

  const handleOpenLab = (labId: LabId) => {
    setActiveLab(labId);
    navigate('lab');
  };

  const handleOpenQuiz = (
    filter: number | 'all',
    mode: 'practice' | 'exam' = 'practice',
    type: 'mcq' | 'tf' = 'mcq'
  ) => {
    setQuizFilter(filter);
    setQuizMode(mode);
    setQuizType(type);
    setQuizKey((k) => k + 1);
    navigate('quiz');
  };

  const handleToggleChapterComplete = (chapterId: number) => {
    setProgress((prev) => {
      const exists = prev.completedChapters.includes(chapterId);
      return {
        ...prev,
        completedChapters: exists
          ? prev.completedChapters.filter((id) => id !== chapterId)
          : [...prev.completedChapters, chapterId],
      };
    });
  };

  const handleSaveQuizScore = (key: string, score: number, total: number) => {
    setProgress((prev) => {
      const current = prev.quizBestScores[key];
      const isBetter = !current || score / Math.max(total, 1) >= current.score / Math.max(current.total, 1);
      if (!isBetter) return prev;
      return {
        ...prev,
        quizBestScores: {
          ...prev.quizBestScores,
          [key]: { score, total, date: new Date().toISOString().slice(0, 10) },
        },
      };
    });
  };

  const handleMarkFlashcard = (cardId: string, status: 'mastered' | 'review') => {
    setProgress((prev) => {
      const mastered = prev.masteredFlashcards.filter((id) => id !== cardId);
      const review = prev.reviewFlashcards.filter((id) => id !== cardId);
      if (status === 'mastered') mastered.push(cardId);
      else review.push(cardId);
      return { ...prev, masteredFlashcards: mastered, reviewFlashcards: review };
    });
  };

  const handleToggleDarkMode = () => {
    setProgress((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const handleResetAllProgress = () => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      darkMode: prev.darkMode,
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
      {/* 3-Zone Top Bar featuring prominent badawy logo */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur border-b border-slate-200/90 dark:border-slate-800 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Prominent badawy logo */}
          <BadawyLogo onClick={() => navigate('syllabus')} />

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600 dark:text-slate-300">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                    active
                      ? 'text-[#0F5C6E] dark:text-[#38BDF8] border-[#0F5C6E] dark:border-[#38BDF8]'
                      : 'border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action button (Quiz Bank: MCQs & True/False) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenQuiz('all', 'practice', 'mcq')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0F5C6E] hover:bg-[#0B4A58] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              بنك الأسئلة (صح وغلط / اختيارات)
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="فتح القائمة"
              className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full text-right px-3 py-2.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  view === item.id
                    ? 'bg-[#0F5C6E]/10 text-[#0F5C6E] dark:text-[#38BDF8]'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleOpenQuiz('all', 'practice', 'mcq')}
                className="px-3 py-2.5 rounded-lg bg-[#0F5C6E] text-white text-xs font-bold cursor-pointer"
              >
                اختيار من متعدد
              </button>
              <button
                type="button"
                onClick={() => handleOpenQuiz('all', 'practice', 'tf')}
                className="px-3 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
              >
                صح وغلط
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {view === 'syllabus' && (
          <SyllabusView
            chapters={CHAPTERS}
            progress={progress}
            onToggleComplete={handleToggleChapterComplete}
            onOpenReader={handleOpenReader}
            onOpenQuiz={(id) => handleOpenQuiz(id, 'practice', 'mcq')}
            onOpenLab={handleOpenLab}
          />
        )}

        {view === 'reader' && (
          <ReaderView
            chapters={CHAPTERS}
            activeChapterId={activeChapterId}
            progress={progress}
            onSelectChapter={setActiveChapterId}
            onToggleComplete={handleToggleChapterComplete}
            onOpenQuiz={(id) => handleOpenQuiz(id, 'practice', 'mcq')}
            onOpenLab={handleOpenLab}
          />
        )}

        {view === 'definitions' && <DefinitionsView definitions={DEFINITIONS} />}

        {view === 'comparisons' && <ComparisonsView comparisons={COMPARISONS} />}

        {view === 'lab' && <EconomicsLab activeLab={activeLab} onSelectLab={setActiveLab} />}

        {view === 'quiz' && (
          <QuizView
            key={quizKey}
            questions={QUIZ_QUESTIONS}
            trueFalseQuestions={TRUE_FALSE_QUESTIONS}
            initialFilter={quizFilter}
            initialMode={quizMode}
            initialType={quizType}
            progress={progress}
            onSaveScore={handleSaveQuizScore}
          />
        )}

        {view === 'flashcards' && (
          <FlashcardsView
            cards={FLASHCARDS}
            progress={progress}
            onMarkCard={handleMarkFlashcard}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800 py-6 mt-8 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3 flex-wrap">
            <BadawyLogo size="sm" onClick={() => navigate('syllabus')} />
            <span aria-hidden="true">·</span>
            <span>
              {COURSE_META.bookTitle} · {COURSE_META.courseLabel}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleToggleDarkMode}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              {progress.darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{progress.darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={handleResetAllProgress}
              className="hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors cursor-pointer"
            >
              مسح التقدم المحفوظ
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
