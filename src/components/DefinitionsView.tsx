import React, { useMemo, useState } from 'react';
import { Printer, Search, X } from 'lucide-react';
import { DefinitionEntry } from '../types';

interface DefinitionsViewProps {
  definitions: DefinitionEntry[];
}

const CHAPTER_FILTERS: { id: number | 'all'; label: string }[] = [
  { id: 'all', label: 'المقرر (44)' },
  { id: 2, label: 'الثاني' },
  { id: 3, label: 'الثالث' },
  { id: 4, label: 'الرابع' },
  { id: 6, label: 'السادس' },
  { id: 7, label: 'السابع' },
  { id: 8, label: 'الثامن' },
  { id: 1, label: 'الأول (قراءة فقط)' },
];

export const DefinitionsView: React.FC<DefinitionsViewProps> = ({ definitions }) => {
  const [filter, setFilter] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim();
    return definitions.filter((d) => {
      const matchChapter = filter === 'all' ? d.isCoreExam : d.chapterId === filter;
      if (!matchChapter) return false;
      if (!q) return true;
      return (
        d.term.includes(q) ||
        d.definition.includes(q) ||
        (d.englishTerm && d.englishTerm.toLowerCase().includes(q.toLowerCase())) ||
        (d.formula && d.formula.includes(q))
      );
    });
  }, [definitions, filter, query]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              جميع المصطلحات الأساسية مستخرجة من المقرر · الفصول 5، 9، 10 مستبعدة تماماً
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50">
              بنك التعريفات والمصطلحات
            </h1>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer no-print"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة التعريفات</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 no-print">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مصطلح أو تعريف أو كلمة إنجليزية..."
              className="w-full pr-9 pl-8 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/30 focus:border-[#0F5C6E]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CHAPTER_FILTERS.map((tab) => (
              <button
                key={String(tab.id)}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#0F5C6E] text-white'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500">
          لا توجد تعريفات مطابقة لبحثك.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item, idx) => (
            <article
              key={item.id}
              className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#0F5C6E] dark:text-[#38BDF8]">
                  {item.chapterLabel}
                </span>
                <span className="font-mono tabular-nums">#{idx + 1}</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  {item.term}
                </h2>
                {item.englishTerm && (
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">
                    ({item.englishTerm})
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-7">
                {item.definition}
              </p>

              {item.formula && (
                <div className="pt-2.5 mt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">القانون: </span>
                  <span className="formula-box font-semibold text-slate-900 dark:text-slate-100">
                    {item.formula}
                  </span>
                </div>
              )}

              {item.note && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                  {item.note}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
