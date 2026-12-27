import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Shuffle,
  Award,
  AlertCircle,
  Check,
  X,
} from 'lucide-react';
import { QuizQuestion, StudyProgress, TrueFalseQuestion } from '../types';

interface QuizViewProps {
  questions: QuizQuestion[];
  trueFalseQuestions: TrueFalseQuestion[];
  initialFilter: number | 'all';
  initialMode: 'practice' | 'exam';
  initialType?: 'mcq' | 'tf';
  progress: StudyProgress;
  onSaveScore: (key: string, score: number, total: number) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  questions,
  trueFalseQuestions,
  initialFilter,
  initialMode,
  initialType = 'mcq',
  progress,
  onSaveScore,
}) => {
  const [questionType, setQuestionType] = useState<'mcq' | 'tf'>(initialType);
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>(initialFilter);
  const [mode, setMode] = useState<'practice' | 'exam'>(initialMode);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, 'أ' | 'ب' | 'ج' | 'د'>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [mistakesOnly, setMistakesOnly] = useState(false);
  const [seed, setSeed] = useState(0);

  const chapterFilters = useMemo(() => {
    const src = questionType === 'mcq' ? questions : trueFalseQuestions;
    const countFor = (id: number | 'all') =>
      id === 'all' ? src.filter((q) => q.isCoreExam).length : src.filter((q) => q.chapterId === id).length;

    return [
      { id: 'all' as const, label: `الشامل المقرر (${countFor('all')})` },
      { id: 2, label: `الثاني (${countFor(2)})` },
      { id: 3, label: `الثالث (${countFor(3)})` },
      { id: 4, label: `الرابع (${countFor(4)})` },
      { id: 6, label: `السادس (${countFor(6)})` },
      { id: 7, label: `السابع (${countFor(7)})` },
      { id: 8, label: `الثامن (${countFor(8)})` },
      { id: 1, label: `الأول قراءة (${countFor(1)})` },
    ];
  }, [questionType, questions, trueFalseQuestions]);

  function deterministicShuffle<T>(items: T[], sInit: number): T[] {
    if (sInit === 0) return items;
    const arr = [...items];
    let s = sInit;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const activeMcqs = useMemo(() => {
    const base =
      chapterFilter === 'all'
        ? questions.filter((q) => q.isCoreExam)
        : questions.filter((q) => q.chapterId === chapterFilter);
    return deterministicShuffle(base, seed);
  }, [questions, chapterFilter, seed]);

  const activeTfs = useMemo(() => {
    const base =
      chapterFilter === 'all'
        ? trueFalseQuestions.filter((q) => q.isCoreExam)
        : trueFalseQuestions.filter((q) => q.chapterId === chapterFilter);
    return deterministicShuffle(base, seed);
  }, [trueFalseQuestions, chapterFilter, seed]);

  const totalCount = questionType === 'mcq' ? activeMcqs.length : activeTfs.length;

  const answeredCount =
    questionType === 'mcq'
      ? activeMcqs.filter((q) => Boolean(mcqAnswers[q.id])).length
      : activeTfs.filter((q) => tfAnswers[q.id] !== undefined).length;

  const correctCount =
    questionType === 'mcq'
      ? activeMcqs.filter((q) => mcqAnswers[q.id] === q.correctKey).length
      : activeTfs.filter((q) => tfAnswers[q.id] === q.isTrue).length;

  const displayedMcqs = useMemo(() => {
    if (!mistakesOnly || (!submitted && mode === 'exam')) return activeMcqs;
    return activeMcqs.filter((q) => mcqAnswers[q.id] && mcqAnswers[q.id] !== q.correctKey);
  }, [activeMcqs, mistakesOnly, submitted, mode, mcqAnswers]);

  const displayedTfs = useMemo(() => {
    if (!mistakesOnly || (!submitted && mode === 'exam')) return activeTfs;
    return activeTfs.filter((q) => tfAnswers[q.id] !== undefined && tfAnswers[q.id] !== q.isTrue);
  }, [activeTfs, mistakesOnly, submitted, mode, tfAnswers]);

  const scoreKey =
    questionType === 'mcq'
      ? chapterFilter === 'all'
        ? 'all-core'
        : `ch-${chapterFilter}`
      : chapterFilter === 'all'
      ? 'tf-all-core'
      : `tf-ch-${chapterFilter}`;

  const bestRecord = progress.quizBestScores[scoreKey];

  const handleReset = () => {
    if (questionType === 'mcq') setMcqAnswers({});
    else setTfAnswers({});
    setSubmitted(false);
    setMistakesOnly(false);
  };

  const handleSwitchType = (next: 'mcq' | 'tf') => {
    setQuestionType(next);
    setSubmitted(false);
    setMistakesOnly(false);
  };

  const handleSelectFilter = (id: number | 'all') => {
    setChapterFilter(id);
    setMcqAnswers({});
    setTfAnswers({});
    setSubmitted(false);
    setMistakesOnly(false);
  };

  const handleSubmitExam = () => {
    setSubmitted(true);
    onSaveScore(scoreKey, correctCount, totalCount);
  };

  const handleShuffle = () => {
    setSeed((prev) => prev + 17);
    handleReset();
  };

  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
              {questions.filter((q) => q.isCoreExam).length} اختيار من متعدد +{' '}
              {trueFalseQuestions.filter((q) => q.isCoreExam).length} صح وغلط من المقرر · الفصول 5، 9، 10 مستبعدة تماماً
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50">
              بنك الأسئلة: اختيارات وصح وغلط
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode switch */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('practice');
                  setSubmitted(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  mode === 'practice'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                تدريب فوري
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('exam');
                  setSubmitted(false);
                  handleReset();
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  mode === 'exam'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                اختبار وتصحيح
              </button>
            </div>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>خلط</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة</span>
            </button>
          </div>
        </div>

        {/* Question Type Switcher (MCQs vs True/False) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => handleSwitchType('mcq')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                questionType === 'mcq'
                  ? 'bg-[#0F5C6E] text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              اختيار من متعدد ({questions.filter((q) => q.isCoreExam).length} أساسي)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchType('tf')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                questionType === 'tf'
                  ? 'bg-[#0F5C6E] text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              صح وغلط ({trueFalseQuestions.filter((q) => q.isCoreExam).length} أساسي)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {chapterFilters.map((f) => (
              <button
                key={String(f.id)}
                type="button"
                onClick={() => handleSelectFilter(f.id)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chapterFilter === f.id
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Progress / Status Line */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          <div className="flex items-center gap-3 flex-wrap">
            <span>
              أجبت على <strong className="text-slate-900 dark:text-slate-100">{answeredCount}</strong> من {totalCount}
            </span>
            {(mode === 'practice' || submitted) && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#059669] dark:text-[#34D399]">
                  الصحيح: {correctCount} ({pct}%)
                </span>
              </>
            )}
            {bestRecord && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0F5C6E] dark:text-[#38BDF8]">
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    أفضل درجة محفوظة: {bestRecord.score}/{bestRecord.total}
                  </span>
                </span>
              </>
            )}
          </div>

          {(mode === 'practice' || submitted) && answeredCount > correctCount && (
            <button
              type="button"
              onClick={() => setMistakesOnly((prev) => !prev)}
              className={`text-xs font-semibold cursor-pointer ${
                mistakesOnly ? 'text-[#B91C1C] underline' : 'text-slate-600 dark:text-slate-300 hover:text-[#B91C1C]'
              }`}
            >
              {mistakesOnly ? 'عرض كل الأسئلة' : 'مراجعة الأخطاء فقط'}
            </button>
          )}
        </div>
      </div>

      {/* Optional Ch 1 notice */}
      {chapterFilter === 1 && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            أسئلة الفصل الأول مخصصة للمراجعة الاختيارية فقط (نطاق ص 1–13 قراءة فقط) وغير مدرجة في الاختبار الشامل المقرر.
          </span>
        </div>
      )}

      {/* Exam Result Banner */}
      {mode === 'exam' && submitted && (
        <div className="bg-white dark:bg-[#111827] border border-[#0F5C6E]/30 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              نتيجة الاختبار: {correctCount} من {totalCount} ({pct}%)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {pct >= 85
                ? 'مستوى ممتاز! أنت جاهز تماماً للامتحان في هذا الجزء.'
                : pct >= 65
                ? 'مستوى جيد، راجع الأخطاء وتصحيحها أسفل كل عبارة لرفع درجتك.'
                : 'راجع الملخص والتعريفات والمقارنات ثم أعد المحاولة.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-lg bg-[#0F5C6E] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            إعادة الاختبار
          </button>
        </div>
      )}

      {/* MCQ List */}
      {questionType === 'mcq' && (
        <div className="space-y-4">
          {displayedMcqs.map((q, idx) => {
            const picked = mcqAnswers[q.id];
            const showResult = (mode === 'practice' && Boolean(picked)) || (mode === 'exam' && submitted);
            const isCorrect = picked === q.correctKey;

            return (
              <article
                key={q.id}
                className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      سؤال {idx + 1} · {q.chapterLabel} (س {q.originalNumber} بالكتاب)
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                      {q.question}
                    </h3>
                  </div>

                  {showResult && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 ${
                        isCorrect ? 'text-[#059669] dark:text-[#34D399]' : 'text-[#B91C1C] dark:text-[#F87171]'
                      }`}
                    >
                      {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      <span>{isCorrect ? 'صحيحة' : 'خاطئة'}</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const isSelected = picked === opt.key;
                    const isAnswer = opt.key === q.correctKey;

                    let cls =
                      'border-slate-200 dark:border-slate-700 hover:border-[#0F5C6E]/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200';
                    if (showResult) {
                      if (isAnswer) {
                        cls =
                          'border-[#059669] bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100';
                      } else if (isSelected && !isAnswer) {
                        cls =
                          'border-[#B91C1C] bg-red-50 dark:bg-red-950/35 text-red-950 dark:text-red-100';
                      } else {
                        cls = 'border-slate-200/70 dark:border-slate-800 opacity-70 text-slate-500';
                      }
                    } else if (isSelected) {
                      cls =
                        'border-[#0F5C6E] bg-[#0F5C6E]/10 dark:bg-[#38BDF8]/15 text-[#0F5C6E] dark:text-[#38BDF8] font-semibold';
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          if (mode === 'exam' && submitted) return;
                          setMcqAnswers((prev) => ({ ...prev, [q.id]: opt.key }));
                        }}
                        className={`text-right px-4 py-3 rounded-xl border text-sm transition-colors flex items-start gap-2.5 cursor-pointer ${cls}`}
                      >
                        <span className="font-mono font-bold shrink-0">{opt.key})</span>
                        <span className="leading-relaxed">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {showResult && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="font-bold text-[#0F5C6E] dark:text-[#38BDF8]">
                      الإجابة الصحيحة ({q.correctKey}):{' '}
                    </span>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* True / False List */}
      {questionType === 'tf' && (
        <div className="space-y-4">
          {displayedTfs.map((q, idx) => {
            const picked = tfAnswers[q.id];
            const hasPicked = picked !== undefined;
            const showResult = (mode === 'practice' && hasPicked) || (mode === 'exam' && submitted);
            const isCorrect = picked === q.isTrue;

            return (
              <article
                key={q.id}
                className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      عبارة {idx + 1} · {q.chapterLabel}
                      {q.sourceNote ? ` · ${q.sourceNote}` : ''}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                      {q.statement}
                    </h3>
                  </div>

                  {showResult && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 ${
                        isCorrect ? 'text-[#059669] dark:text-[#34D399]' : 'text-[#B91C1C] dark:text-[#F87171]'
                      }`}
                    >
                      {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      <span>{isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 max-w-md">
                  {([true, false] as const).map((val) => {
                    const isSelected = picked === val;
                    const isAnswer = val === q.isTrue;

                    let cls =
                      'border-slate-200 dark:border-slate-700 hover:border-[#0F5C6E]/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200';
                    if (showResult) {
                      if (isAnswer) {
                        cls =
                          'border-[#059669] bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100 font-bold';
                      } else if (isSelected && !isAnswer) {
                        cls =
                          'border-[#B91C1C] bg-red-50 dark:bg-red-950/35 text-red-950 dark:text-red-100 font-bold';
                      } else {
                        cls = 'border-slate-200/70 dark:border-slate-800 opacity-60 text-slate-500';
                      }
                    } else if (isSelected) {
                      cls =
                        'border-[#0F5C6E] bg-[#0F5C6E]/10 dark:bg-[#38BDF8]/15 text-[#0F5C6E] dark:text-[#38BDF8] font-bold';
                    }

                    return (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() => {
                          if (mode === 'exam' && submitted) return;
                          setTfAnswers((prev) => ({ ...prev, [q.id]: val }));
                        }}
                        className={`px-4 py-2.5 rounded-xl border text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${cls}`}
                      >
                        {val ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        <span>{val ? 'صح' : 'خطأ'}</span>
                      </button>
                    );
                  })}
                </div>

                {showResult && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="font-bold text-[#0F5C6E] dark:text-[#38BDF8]">التصحيح / التفسير: </span>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Exam Submit */}
      {mode === 'exam' && !submitted && totalCount > 0 && (
        <div className="sticky bottom-4 flex justify-center">
          <button
            type="button"
            onClick={handleSubmitExam}
            className="px-8 py-3 rounded-xl bg-[#0F5C6E] hover:bg-[#0B4A58] text-white text-sm font-bold shadow-lg transition-colors cursor-pointer"
          >
            تصحيح الاختبار ({answeredCount}/{totalCount})
          </button>
        </div>
      )}
    </div>
  );
};
