import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Printer,
  Ban,
  AlertCircle,
  Eye,
  FlaskConical,
} from 'lucide-react';
import { Chapter, ChapterStatus, LabId, StudyProgress } from '../types';
import { COURSE_META } from '../data/syllabus';

interface SyllabusViewProps {
  chapters: Chapter[];
  progress: StudyProgress;
  onToggleComplete: (chapterId: number) => void;
  onOpenReader: (chapterId: number) => void;
  onOpenQuiz: (chapterId: number | 'all') => void;
  onOpenLab: (labId: LabId) => void;
}

type FilterKey = 'all' | 'exam' | 'reading_only' | 'excluded';

const STATUS_STYLE: Record<ChapterStatus, { text: string; icon: React.ReactNode }> = {
  included: {
    text: 'text-[#0F5C6E] dark:text-[#38BDF8]',
    icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
  },
  partial: {
    text: 'text-[#B45309] dark:text-[#FBBF24]',
    icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
  },
  reading_only: {
    text: 'text-[#475569] dark:text-[#94A3B8]',
    icon: <Eye className="w-3.5 h-3.5 shrink-0" />,
  },
  excluded: {
    text: 'text-[#B91C1C] dark:text-[#F87171]',
    icon: <Ban className="w-3.5 h-3.5 shrink-0" />,
  },
};

export const SyllabusView: React.FC<SyllabusViewProps> = ({
  chapters,
  progress,
  onToggleComplete,
  onOpenReader,
  onOpenQuiz,
  onOpenLab,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');

  const examChapters = useMemo(
    () => chapters.filter((c) => c.status === 'included' || c.status === 'partial'),
    [chapters]
  );

  const completedCount = useMemo(
    () => examChapters.filter((c) => progress.completedChapters.includes(c.id)).length,
    [examChapters, progress.completedChapters]
  );

  const completionPct = Math.round((completedCount / Math.max(examChapters.length, 1)) * 100);

  const filteredChapters = useMemo(() => {
    if (filter === 'all') return chapters;
    if (filter === 'exam') return chapters.filter((c) => c.status === 'included' || c.status === 'partial');
    return chapters.filter((c) => c.status === filter);
  }, [chapters, filter]);

  return (
    <div className="space-y-10">
      {/* Editorial Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-8 flex flex-col justify-between bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide mb-3">
              {COURSE_META.courseLabel} · {COURSE_META.authors}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-50 leading-tight mb-4">
              خريطة المقرر والملغي في الاقتصاد الكلي
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              منصة مذاكرة تفاعلية مبنية مباشرة من كتابك الدراسي (120 صفحة PDF)، مفلترة بدقة لتشمل المقرر فقط وتستبعد الأجزاء الملغية، مع شرح مركز ورسوم بيانية تفاعلية وحاسبات وبنك أسئلة الكتاب.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-7 pt-6 border-t border-slate-100 dark:border-slate-800/80 no-print">
            <button
              type="button"
              onClick={() => onOpenReader(2)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F5C6E] hover:bg-[#0B4A58] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>ابدأ بالفصل الثاني (المقرر)</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLab('equilibrium')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FlaskConical className="w-4 h-4" />
              <span>محاكي التوازن والمضاعف</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة التوزيع</span>
            </button>
          </div>
        </div>

        {/* Study Progress Panel */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">تقدمك في المقرر</h2>
              <span className="font-mono text-sm font-semibold text-[#0F5C6E] dark:text-[#38BDF8] tabular-nums">
                {completionPct}%
              </span>
            </div>

            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-[#0F5C6E] dark:bg-[#38BDF8] rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mb-6">
              أنهيت مذاكرة {completedCount} من أصل {examChapters.length} فصول/أجزاء امتحانية مقررة.
            </p>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {COURSE_META.rulesSummary.map((rule) => (
              <div key={rule.label} className="py-2.5 flex items-center justify-between gap-4">
                <div>
                  <dt className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{rule.label}</dt>
                  <dd className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{rule.detail}</dd>
                </div>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    rule.tone === 'included'
                      ? 'text-[#0F5C6E] dark:text-[#38BDF8]'
                      : rule.tone === 'partial'
                      ? 'text-[#B45309] dark:text-[#FBBF24]'
                      : rule.tone === 'reading'
                      ? 'text-slate-600 dark:text-slate-400'
                      : 'text-[#B91C1C] dark:text-[#F87171]'
                  }`}
                >
                  {rule.count}
                </span>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Filter Bar & Chapter Directory */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">فهرس الفصول العشرة</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              54 سؤالاً امتحانياً معتمداً من الكتاب (دون الفصول الملغية)
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/60 dark:bg-slate-800/90 rounded-lg self-start sm:self-auto no-print">
            {(
              [
                { id: 'all', label: 'الكل (10)' },
                { id: 'exam', label: 'المقرر (6)' },
                { id: 'reading_only', label: 'قراءة فقط (1)' },
                { id: 'excluded', label: 'الملغي (3)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredChapters.map((ch) => {
            const isExcluded = ch.status === 'excluded';
            const isDone = progress.completedChapters.includes(ch.id);
            const best = progress.quizBestScores[`ch-${ch.id}`];
            const style = STATUS_STYLE[ch.status];

            return (
              <article
                key={ch.id}
                className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                  isExcluded
                    ? 'bg-slate-50/80 dark:bg-[#0F1623] border-slate-200/70 dark:border-slate-800/70 opacity-80'
                    : 'bg-white dark:bg-[#111827] border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{ch.numberLabel}</span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                      <span className={`inline-flex items-center gap-1 font-semibold ${style.text}`}>
                        {style.icon}
                        <span>{ch.statusLabel}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">{ch.pdfPages}</span>
                    </div>

                    {!isExcluded && (
                      <button
                        type="button"
                        onClick={() => onToggleComplete(ch.id)}
                        aria-label={isDone ? `إلغاء إتمام ${ch.numberLabel}` : `تحديد ${ch.numberLabel} كمكتمل`}
                        className="text-slate-400 hover:text-[#0F5C6E] dark:hover:text-[#38BDF8] transition-colors shrink-0 cursor-pointer"
                        title={isDone ? 'تمت المذاكرة' : 'ضع علامة تم'}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-[#0F5C6E] dark:text-[#38BDF8]" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                    )}
                  </div>

                  <h3
                    className={`text-lg font-bold mb-1.5 ${
                      isExcluded
                        ? 'text-slate-500 dark:text-slate-400 line-through decoration-slate-400/70'
                        : 'text-slate-900 dark:text-slate-50'
                    }`}
                  >
                    {ch.title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isExcluded ? ch.excludedSummary : ch.includedSummary}
                  </p>

                  {ch.status === 'partial' && ch.excludedSummary && (
                    <p className="mt-2 text-xs text-[#B91C1C] dark:text-[#F87171] leading-relaxed">
                      {ch.excludedSummary}
                    </p>
                  )}

                  {!isExcluded && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/70 flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{ch.formulaCount > 0 ? `${ch.formulaCount} قوانين أساسية` : 'نظري'}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {ch.status === 'reading_only'
                          ? `${ch.quizCount} أسئلة مراجعة اختيارية`
                          : `${ch.examQuizCount} أسئلة امتحانية`}
                      </span>
                      {best && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#0F5C6E] dark:text-[#38BDF8]">
                            أفضل درجة: {best.score}/{best.total}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {!isExcluded && (
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/70 no-print">
                    <button
                      type="button"
                      onClick={() => onOpenReader(ch.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F5C6E]/10 hover:bg-[#0F5C6E]/15 dark:bg-[#38BDF8]/10 dark:hover:bg-[#38BDF8]/20 text-[#0F5C6E] dark:text-[#38BDF8] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>قراءة الملخص</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenQuiz(ch.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>حل أسئلة الفصل</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenReader(ch.id)}
                      aria-label={`فتح ${ch.title}`}
                      className="mr-auto text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Printable Official Summary Table */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">ملخص سريع للمقرر والملغي</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs">
              <tr>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">الفصل</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">العنوان</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">الحالة</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">الصفحات (PDF)</th>
                <th className="py-3 px-4 font-semibold">التفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {chapters.map((ch) => {
                const st = STATUS_STYLE[ch.status];
                return (
                  <tr
                    key={ch.id}
                    className={ch.status === 'excluded' ? 'bg-slate-50/50 dark:bg-slate-900/40 text-slate-500' : ''}
                  >
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">{ch.numberLabel}</td>
                    <td className={`py-3 px-4 font-medium ${ch.status === 'excluded' ? 'line-through' : ''}`}>
                      {ch.title}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${st.text}`}>
                        {st.icon}
                        <span>{ch.statusLabel}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono tabular-nums whitespace-nowrap">{ch.pdfPages}</td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">
                      {ch.status === 'partial'
                        ? 'مراحل الدورة الاقتصادية الأربع فقط (الأسئلة 3–6)'
                        : ch.status === 'excluded'
                        ? 'ملغي بالكامل مع جميع أسئلته'
                        : ch.status === 'reading_only'
                        ? 'ص 1 – 13 قراءة فقط · تنبيه بخصوص ص 14–16'
                        : 'مقرر بالكامل مع التطبيقات الـ 10'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
