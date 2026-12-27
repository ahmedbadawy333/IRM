import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ClipboardCheck,
  FlaskConical,
  Search,
  Ban,
  AlertCircle,
  Eye,
  X,
} from 'lucide-react';
import { Chapter, LabId, StudyProgress } from '../types';

interface ReaderViewProps {
  chapters: Chapter[];
  activeChapterId: number;
  progress: StudyProgress;
  onSelectChapter: (id: number) => void;
  onToggleComplete: (id: number) => void;
  onOpenQuiz: (id: number) => void;
  onOpenLab: (labId: LabId) => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  chapters,
  activeChapterId,
  progress,
  onSelectChapter,
  onToggleComplete,
  onOpenQuiz,
  onOpenLab,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openExamples, setOpenExamples] = useState<Record<string, boolean>>({});

  const activeChapter = useMemo(
    () => chapters.find((c) => c.id === activeChapterId) || chapters[1],
    [chapters, activeChapterId]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    const results: { chapterId: number; chapterLabel: string; sectionTitle: string; snippet: string }[] = [];
    for (const ch of chapters) {
      if (ch.status === 'excluded') continue;
      for (const sec of ch.sections) {
        const haystacks: string[] = [
          sec.title,
          ...(sec.paragraphs || []),
          ...(sec.bullets || []).map((b) => `${b.heading || ''} ${b.text}`),
          ...(sec.formulas || []).map((f) => `${f.label} ${f.expression}`),
          ...(sec.table?.rows.flat() || []),
        ];
        const match = haystacks.find((h) => h.includes(q));
        if (match) {
          results.push({
            chapterId: ch.id,
            chapterLabel: ch.numberLabel,
            sectionTitle: sec.title,
            snippet: match.length > 140 ? match.slice(0, 140) + '...' : match,
          });
        }
      }
    }
    return results;
  }, [chapters, searchQuery]);

  const isDone = progress.completedChapters.includes(activeChapter.id);

  const toggleExample = (key: string) => {
    setOpenExamples((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Sidebar Chapter Index */}
      <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-24">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في التعريفات والقوانين..."
            className="w-full pr-9 pl-8 py-2.5 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/30 focus:border-[#0F5C6E]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="مسح البحث"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Instant Search Results */}
        {searchQuery.trim() && (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2 max-h-80 overflow-y-auto">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1 tabular-nums">
              {searchResults.length > 0 ? `نتائج البحث (${searchResults.length})` : 'لا توجد نتائج مطابقة في المقرر'}
            </p>
            {searchResults.map((res, idx) => (
              <button
                key={`${res.chapterId}-${idx}`}
                type="button"
                onClick={() => {
                  onSelectChapter(res.chapterId);
                  setSearchQuery('');
                }}
                className="w-full text-right p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-semibold text-[#0F5C6E] dark:text-[#38BDF8]">
                  {res.chapterLabel} · {res.sectionTitle}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">{res.snippet}</p>
              </button>
            ))}
          </div>
        )}

        {/* Chapters Nav List */}
        <nav
          aria-label="فهرس الفصول"
          className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-xl p-2 space-y-0.5"
        >
          {chapters.map((ch) => {
            const active = ch.id === activeChapter.id;
            const excluded = ch.status === 'excluded';
            const completed = progress.completedChapters.includes(ch.id);

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className={`w-full text-right px-3 py-2.5 rounded-lg flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F5C6E]/10 dark:bg-[#38BDF8]/12 text-[#0F5C6E] dark:text-[#38BDF8]'
                    : excluded
                    ? 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    <span>{ch.numberLabel}</span>
                    {ch.status === 'partial' && <span className="text-[#B45309] dark:text-[#FBBF24]">· جزئي</span>}
                    {ch.status === 'reading_only' && <span className="text-slate-500">· قراءة فقط</span>}
                    {ch.status === 'excluded' && <span className="text-[#B91C1C] dark:text-[#F87171]">· ملغي</span>}
                  </div>
                  <div className={`text-xs font-medium mt-0.5 truncate ${excluded ? 'line-through' : ''}`}>
                    {ch.title}
                  </div>
                </div>
                {completed && !excluded && (
                  <CheckCircle2 className="w-4 h-4 text-[#0F5C6E] dark:text-[#38BDF8] shrink-0 mt-1" />
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Reader */}
      <article className="lg:col-span-9 space-y-6">
        <header className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">{activeChapter.numberLabel}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  activeChapter.status === 'included'
                    ? 'text-[#0F5C6E] dark:text-[#38BDF8]'
                    : activeChapter.status === 'partial'
                    ? 'text-[#B45309] dark:text-[#FBBF24]'
                    : activeChapter.status === 'reading_only'
                    ? 'text-slate-600 dark:text-slate-400'
                    : 'text-[#B91C1C] dark:text-[#F87171]'
                }`}
              >
                {activeChapter.status === 'included' && <CheckCircle2 className="w-3.5 h-3.5" />}
                {activeChapter.status === 'partial' && <AlertCircle className="w-3.5 h-3.5" />}
                {activeChapter.status === 'reading_only' && <Eye className="w-3.5 h-3.5" />}
                {activeChapter.status === 'excluded' && <Ban className="w-3.5 h-3.5" />}
                <span>{activeChapter.statusLabel}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeChapter.pdfPages}</span>
              <span aria-hidden="true">·</span>
              <span>{activeChapter.author}</span>
            </div>

            {activeChapter.status !== 'excluded' && (
              <button
                type="button"
                onClick={() => onToggleComplete(activeChapter.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isDone
                    ? 'bg-[#0F5C6E] text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                <span>{isDone ? 'تمت المذاكرة' : 'تحديد كمكتمل'}</span>
              </button>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 mb-3">
            {activeChapter.title}
          </h1>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {activeChapter.includedSummary}
          </p>

          {activeChapter.excludedSummary && activeChapter.status === 'partial' && (
            <div className="mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              <span className="font-bold">تنبيه الملغي في هذا الفصل: </span>
              {activeChapter.excludedSummary}
            </div>
          )}

          {activeChapter.status !== 'excluded' && (
            <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/70">
              <button
                type="button"
                onClick={() => onOpenQuiz(activeChapter.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F5C6E] hover:bg-[#0B4A58] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>
                  {activeChapter.status === 'reading_only'
                    ? `أسئلة المراجعة الاختيارية (${activeChapter.quizCount})`
                    : `اختبر نفسك في هذا الفصل (${activeChapter.examQuizCount} سؤال)`}
                </span>
              </button>
            </div>
          )}
        </header>

        {/* Excluded Chapter View */}
        {activeChapter.status === 'excluded' ? (
          <div className="bg-white dark:bg-[#111827] border border-red-200/80 dark:border-red-900/50 rounded-2xl p-8 text-center space-y-3">
            <Ban className="w-10 h-10 text-[#B91C1C] dark:text-[#F87171] mx-auto" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">هذا الفصل ملغي بالكامل</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
              {activeChapter.excludedSummary}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onSelectChapter(2)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F5C6E] text-white text-xs font-semibold cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>العودة إلى الفصول المقررة</span>
              </button>
            </div>
          </div>
        ) : (
          /* Structured Chapter Sections */
          activeChapter.sections.map((sec) => (
            <section
              key={sec.id}
              className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <div>
                {sec.summary && (
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">{sec.summary}</p>
                )}
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">{sec.title}</h2>
              </div>

              {sec.paragraphs?.map((p, idx) => (
                <p key={idx} className="text-[15px] text-slate-700 dark:text-slate-300 leading-8 max-w-[72ch]">
                  {p}
                </p>
              ))}

              {/* Formulas Grid */}
              {sec.formulas && sec.formulas.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sec.formulas.map((f, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 p-4"
                    >
                      <div className="text-xs font-semibold text-[#0F5C6E] dark:text-[#38BDF8] mb-1.5">{f.label}</div>
                      <div className="formula-box text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-50 leading-relaxed">
                        {f.expression}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Structured Bullets */}
              {sec.bullets && sec.bullets.length > 0 && (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {sec.bullets.map((b, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0">
                      {b.heading && (
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">{b.heading}</h3>
                      )}
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-7">{b.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Clean Data / Comparison Table */}
              {sec.table && (
                <div className="space-y-2">
                  {sec.table.title && (
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">{sec.table.title}</h3>
                  )}
                  <div className="overflow-x-auto rounded-xl border border-slate-200/90 dark:border-slate-800">
                    <table className="w-full text-sm text-right">
                      <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 text-xs">
                        <tr>
                          {sec.table.headers.map((h, i) => (
                            <th key={i} className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-2.5 px-3.5 text-slate-700 dark:text-slate-300 leading-relaxed tabular-nums ${
                                  cIdx === 0 ? 'font-semibold text-slate-900 dark:text-slate-100' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {sec.table.note && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">{sec.table.note}</p>
                  )}
                </div>
              )}

              {/* Interactive Collapsible Solved Examples */}
              {sec.examples && sec.examples.length > 0 && (
                <div className="space-y-3">
                  {sec.examples.map((ex, idx) => {
                    const key = `${sec.id}-ex-${idx}`;
                    const expanded = openExamples[key] ?? true;
                    return (
                      <div
                        key={key}
                        className="rounded-xl border border-slate-200 dark:border-slate-700/80 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => toggleExample(key)}
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-4 text-right cursor-pointer"
                        >
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{ex.title}</span>
                          {expanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                        </button>
                        {expanded && (
                          <div className="p-4 space-y-3 text-sm">
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{ex.problem}</p>
                            <ol className="list-decimal list-inside space-y-1.5 text-slate-600 dark:text-slate-300 tabular-nums">
                              {ex.steps.map((step, sIdx) => (
                                <li key={sIdx} className="leading-relaxed">
                                  {step}
                                </li>
                              ))}
                            </ol>
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 font-bold text-[#0F5C6E] dark:text-[#38BDF8] tabular-nums">
                              النتيجة: {ex.result}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Direct Interactive Lab Shortcut */}
              {sec.labLink && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenLab(sec.labLink!.labId)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F5C6E]/10 hover:bg-[#0F5C6E]/15 dark:bg-[#38BDF8]/10 dark:hover:bg-[#38BDF8]/20 text-[#0F5C6E] dark:text-[#38BDF8] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <FlaskConical className="w-4 h-4" />
                    <span>{sec.labLink.label}</span>
                  </button>
                </div>
              )}
            </section>
          ))
        )}
      </article>
    </div>
  );
};
