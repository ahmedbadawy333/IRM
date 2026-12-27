import React, { useMemo, useState } from 'react';
import { Printer, Search, X } from 'lucide-react';
import { ComparisonEntry } from '../types';

interface ComparisonsViewProps {
  comparisons: ComparisonEntry[];
}

const CHAPTER_FILTERS: { id: number | 'all'; label: string }[] = [
  { id: 'all', label: 'المقرر (15)' },
  { id: 2, label: 'الثاني' },
  { id: 3, label: 'الثالث' },
  { id: 4, label: 'الرابع' },
  { id: 6, label: 'السادس' },
  { id: 7, label: 'السابع' },
  { id: 8, label: 'الثامن' },
  { id: 1, label: 'الأول (قراءة فقط)' },
];

export const ComparisonsView: React.FC<ComparisonsViewProps> = ({ comparisons }) => {
  const [filter, setFilter] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim();
    return comparisons.filter((c) => {
      const matchChapter = filter === 'all' ? c.isCoreExam : c.chapterId === filter;
      if (!matchChapter) return false;
      if (!q) return true;
      return (
        c.title.includes(q) ||
        c.rows.some((r) => r.some((cell) => cell.includes(q))) ||
        (c.takeaway && c.takeaway.includes(q))
      );
    });
  }, [comparisons, filter, query]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              جداول مقارنة منظمة من الفصول المقررة · الفصول 5، 9، 10 مستبعدة تماماً
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50">
              ملخص المقارنات الشامل
            </h1>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer no-print"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة المقارنات</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 no-print">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث داخل جداول المقارنات..."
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
          لا توجد مقارنات مطابقة لبحثك.
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((cmp) => (
            <section
              key={cmp.id}
              className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">{cmp.title}</h2>
                <span className="text-xs font-semibold text-[#0F5C6E] dark:text-[#38BDF8]">
                  {cmp.chapterLabel}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 text-xs">
                    <tr>
                      {cmp.headers.map((h, i) => (
                        <th key={i} className="py-3 px-4 font-bold whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {cmp.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-3 px-4 leading-relaxed tabular-nums ${
                              cIdx === 0
                                ? 'font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap'
                                : 'text-slate-700 dark:text-slate-300'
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

              {cmp.takeaway && (
                <div className="px-6 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-[#0F5C6E] dark:text-[#38BDF8]">خلاصة المقارنة: </span>
                  {cmp.takeaway}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
