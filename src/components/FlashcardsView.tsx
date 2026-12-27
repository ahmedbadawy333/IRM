import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  RotateCw,
  Clock,
} from 'lucide-react';
import { Flashcard, StudyProgress } from '../types';

interface FlashcardsViewProps {
  cards: Flashcard[];
  progress: StudyProgress;
  onMarkCard: (cardId: string, status: 'mastered' | 'review') => void;
}

const FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'review', label: 'تحتاج مراجعة' },
  { id: '2', label: 'الثاني' },
  { id: '3', label: 'الثالث' },
  { id: '4', label: 'الرابع' },
  { id: '6', label: 'السادس' },
  { id: '7', label: 'السابع' },
  { id: '8', label: 'الثامن (المراحل)' },
];

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  cards,
  progress,
  onMarkCard,
}) => {
  const [filter, setFilter] = useState<string>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    if (filter === 'all') return cards;
    if (filter === 'review') {
      return cards.filter((c) => progress.reviewFlashcards.includes(c.id));
    }
    return cards.filter((c) => String(c.chapterId) === filter);
  }, [cards, filter, progress.reviewFlashcards]);

  const safeIdx = deck.length > 0 ? index % deck.length : 0;
  const activeCard = deck[safeIdx];

  const handleNext = () => {
    setFlipped(false);
    setIndex((prev) => (deck.length ? (prev + 1) % deck.length : 0));
  };

  const handlePrev = () => {
    setFlipped(false);
    setIndex((prev) => (deck.length ? (prev - 1 + deck.length) % deck.length : 0));
  };

  const handleRate = (status: 'mastered' | 'review') => {
    if (!activeCard) return;
    onMarkCard(activeCard.id, status);
    handleNext();
  };

  const isMastered = activeCard ? progress.masteredFlashcards.includes(activeCard.id) : false;
  const isReview = activeCard ? progress.reviewFlashcards.includes(activeCard.id) : false;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            تعريفات وقوانين ومقارنات المقرر فقط ({cards.length} بطاقة)
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50">
            البطاقات السريعة للمراجعة
          </h1>
        </div>
        <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          أتقنت <strong className="text-[#059669] dark:text-[#34D399]">{progress.masteredFlashcards.length}</strong> · للمراجعة{' '}
          <strong className="text-[#B45309] dark:text-[#FBBF24]">{progress.reviewFlashcards.length}</strong>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              setFilter(f.id);
              setIndex(0);
              setFlipped(false);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === f.id
                ? 'bg-[#0F5C6E] text-white'
                : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {deck.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-[#059669] mx-auto" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">لا توجد بطاقات في هذه القائمة حالياً</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            اختر "الكل" أو فصلاً آخر للمتابعة.
          </p>
        </div>
      ) : (
        <>
          {/* Interactive Flip Card */}
          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="w-full min-h-[280px] bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:border-[#0F5C6E]/60 rounded-2xl p-8 flex flex-col justify-between text-center transition-all duration-200 cursor-pointer shadow-sm"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 w-full">
              <span>
                {activeCard.chapterLabel} · {activeCard.category}
              </span>
              <span className="tabular-nums font-mono">
                {safeIdx + 1} / {deck.length}
              </span>
            </div>

            <div className="my-8 space-y-3">
              <div className="text-[11px] font-semibold text-[#0F5C6E] dark:text-[#38BDF8]">
                {flipped ? 'الإجابة' : 'السؤال'}
              </div>
              <div
                className={`whitespace-pre-line leading-relaxed ${
                  flipped
                    ? 'text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100'
                    : 'text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50'
                }`}
              >
                {flipped ? activeCard.back : activeCard.front}
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 w-full">
              <RotateCw className="w-3.5 h-3.5" />
              <span>{flipped ? 'اضغط لعرض السؤال' : 'اضغط لإظهار الإجابة'}</span>
              {isMastered && <span className="text-[#059669] font-semibold">· مُتقنة</span>}
              {isReview && <span className="text-[#B45309] font-semibold">· للمراجعة</span>}
            </div>
          </button>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>السابق</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRate('review')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-sm font-semibold cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                <span>أحتاج مراجعة</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('mastered')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F5C6E] hover:bg-[#0B4A58] text-white text-sm font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>أعرفها</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <span>التالي</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};
