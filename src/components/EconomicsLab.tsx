import React, { useMemo, useState } from 'react';
import { RotateCcw, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LabId } from '../types';

interface EconomicsLabProps {
  activeLab: LabId;
  onSelectLab: (labId: LabId) => void;
}

const LAB_TABS: { id: LabId; label: string; chapter: string }[] = [
  { id: 'equilibrium', label: 'التوازن والمضاعف والفجوات', chapter: 'ف4' },
  { id: 'income', label: 'سلاسل الدخل القومي', chapter: 'ف2' },
  { id: 'index', label: 'الرقم القياسي والقوة الشرائية', chapter: 'ف3' },
  { id: 'labor_inflation', label: 'البطالة ومنحنى فيليبس', chapter: 'ف6 و7' },
  { id: 'cycle', label: 'مراحل الدورة الاقتصادية', chapter: 'ف8 (المقرر)' },
];

export const EconomicsLab: React.FC<EconomicsLabProps> = ({ activeLab, onSelectLab }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            تطبيق عملي لقوانين ورسوم الكتاب المقررة
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50">
            المختبر الاقتصادي التفاعلي
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl">
          {LAB_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectLab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeLab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-[#0F5C6E] dark:text-[#38BDF8] shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeLab === 'equilibrium' && <EquilibriumLab />}
      {activeLab === 'income' && <IncomeLab />}
      {activeLab === 'index' && <PriceIndexLab />}
      {activeLab === 'labor_inflation' && <LaborInflationLab />}
      {activeLab === 'cycle' && <BusinessCycleLab />}
    </div>
  );
};

/* ===================== 1. EQUILIBRIUM & MULTIPLIER LAB (CH 4) ===================== */
const EquilibriumLab: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [a, setA] = useState(75); // Autonomous consumption
  const [mpc, setMpc] = useState(0.5); // Marginal propensity to consume
  const [I, setI] = useState(50); // Investment
  const [yFull, setYFull] = useState(250); // Full employment output
  const [xAuto, setXAuto] = useState(0);
  const [xSlope, setXSlope] = useState(0.1);
  const [mAuto, setMAuto] = useState(20);
  const [mSlope, setMSlope] = useState(0.1);

  const calc = useMemo(() => {
    const netAutoX = isOpen ? xAuto - mAuto : 0;
    const netSlopeX = isOpen ? xSlope - mSlope : 0;
    const slopeAD = mpc + netSlopeX;
    const denom = Math.max(0.05, 1 - slopeAD);
    const autoTotal = a + I + netAutoX;
    const yEq = autoTotal / denom;
    const multiplier = 1 / Math.max(0.05, 1 - mpc);
    const adAtFull = autoTotal + slopeAD * yFull;
    const gap = adAtFull - yFull; // >0 inflationary, <0 deflationary
    const exportsAtEq = isOpen ? xAuto + xSlope * yEq : 0;
    const importsAtEq = isOpen ? mAuto + mSlope * yEq : 0;
    const tradeBalance = exportsAtEq - importsAtEq;
    return {
      autoTotal,
      slopeAD,
      yEq,
      multiplier,
      mps: 1 - mpc,
      adAtFull,
      gap,
      exportsAtEq,
      importsAtEq,
      tradeBalance,
      cAtEq: a + mpc * yEq,
      sAtEq: yEq - (a + mpc * yEq),
    };
  }, [isOpen, a, mpc, I, yFull, xAuto, xSlope, mAuto, mSlope]);

  const applyPreset = (preset: 'closed_book' | 'multiplier_shift' | 'open_book') => {
    if (preset === 'closed_book') {
      setIsOpen(false);
      setA(75);
      setMpc(0.5);
      setI(50);
      setYFull(250);
    } else if (preset === 'multiplier_shift') {
      setIsOpen(false);
      setA(75);
      setMpc(0.75);
      setI(75);
      setYFull(500);
    } else {
      setIsOpen(true);
      setA(80);
      setMpc(0.8);
      setI(120);
      setXAuto(0);
      setXSlope(0.1);
      setMAuto(20);
      setMSlope(0.1);
      setYFull(900);
    }
  };

  // SVG Coordinate mapping
  const maxAxis = Math.max(400, Math.ceil((Math.max(calc.yEq, yFull) * 1.35) / 100) * 100);
  const W = 620;
  const H = 370;
  const pad = { top: 24, right: 28, bottom: 44, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const sx = (v: number) => pad.left + (v / maxAxis) * plotW;
  const sy = (v: number) => pad.top + plotH - (v / maxAxis) * plotH;

  const yMaxAD = calc.autoTotal + calc.slopeAD * maxAxis;
  const clampedYEq = Math.min(Math.max(calc.yEq, 0), maxAxis);
  const clampedYFull = Math.min(Math.max(yFull, 0), maxAxis);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(t * maxAxis));

  const gapStatus =
    Math.abs(calc.gap) < 2
      ? { label: 'توازن عند التوظف الكامل', color: 'text-[#059669] dark:text-[#34D399]', bg: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900' }
      : calc.gap > 0
      ? { label: 'فجوة تضخمية (فائض طلب)', color: 'text-[#B45309] dark:text-[#FBBF24]', bg: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900' }
      : { label: 'فجوة انكماشية (قصور طلب)', color: 'text-[#0284C7] dark:text-[#38BDF8]', bg: 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900' };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Interactive SVG Stage (8 cols) */}
      <div className="lg:col-span-8 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              تقاطع الطلب الكلي مع العرض الكلي (خط 45°)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isOpen ? 'نموذج الاقتصاد المفتوح: ل = س + ر + ص − و' : 'نموذج الاقتصاد المغلق: ل = س + ر'}
            </p>
          </div>
          <div className={`px-3 py-1 rounded-lg border text-xs font-bold ${gapStatus.bg} ${gapStatus.color}`}>
            {gapStatus.label}
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto max-h-[390px]" role="img" aria-label="رسم التوازن الكينزي">
            {/* Grid lines */}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} y1={sy(t)} x2={W - pad.right} y2={sy(t)} stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="1" />
                <line x1={sx(t)} y1={pad.top} x2={sx(t)} y2={H - pad.bottom} stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="1" />
                <text x={pad.left - 8} y={sy(t) + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                  {t}
                </text>
                <text x={sx(t)} y={H - pad.bottom + 18} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                  {t}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line x1={pad.left} y1={H - pad.bottom} x2={W - pad.right} y2={H - pad.bottom} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={H - pad.bottom} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />

            {/* 45-degree AS line */}
            <line
              x1={sx(0)}
              y1={sy(0)}
              x2={sx(maxAxis)}
              y2={sy(maxAxis)}
              stroke="#64748B"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <text x={sx(maxAxis * 0.86)} y={sy(maxAxis * 0.91)} className="fill-slate-500 text-[11px] font-semibold">
              العرض الكلي (45°)
            </text>

            {/* Full employment vertical dashed line */}
            <line
              x1={sx(clampedYFull)}
              y1={pad.top}
              x2={sx(clampedYFull)}
              y2={H - pad.bottom}
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Gap highlight segment at Full Employment */}
            {Math.abs(calc.gap) >= 2 && (
              <line
                x1={sx(clampedYFull)}
                y1={sy(clampedYFull)}
                x2={sx(clampedYFull)}
                y2={sy(Math.min(Math.max(calc.adAtFull, 0), maxAxis))}
                stroke={calc.gap > 0 ? '#D97706' : '#0284C7'}
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.85"
              />
            )}

            {/* AD Line */}
            <line
              x1={sx(0)}
              y1={sy(Math.max(0, calc.autoTotal))}
              x2={sx(maxAxis)}
              y2={sy(Math.min(maxAxis, Math.max(0, yMaxAD)))}
              stroke="#0F5C6E"
              strokeWidth="3"
            />
            <text
              x={sx(maxAxis * 0.72)}
              y={Math.max(pad.top + 14, sy(calc.autoTotal + calc.slopeAD * maxAxis * 0.72) - 10)}
              className="fill-[#0F5C6E] dark:fill-[#38BDF8] text-[11px] font-bold"
            >
              {isOpen ? 'الطلب الكلي (س+ر+ص−و)' : 'الطلب الكلي (س+ر)'}
            </text>

            {/* Equilibrium Drop Lines & Point */}
            {calc.yEq <= maxAxis && calc.yEq >= 0 && (
              <>
                <line
                  x1={sx(clampedYEq)}
                  y1={sy(clampedYEq)}
                  x2={sx(clampedYEq)}
                  y2={H - pad.bottom}
                  stroke="#0F5C6E"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.7"
                />
                <circle cx={sx(clampedYEq)} cy={sy(clampedYEq)} r="6" fill="#0F5C6E" stroke="#FFFFFF" strokeWidth="2.5" />
                <text x={sx(clampedYEq)} y={sy(clampedYEq) - 12} textAnchor="middle" className="fill-[#0F5C6E] dark:fill-[#38BDF8] text-[11px] font-bold font-mono">
                  ن ({Math.round(calc.yEq)})
                </text>
              </>
            )}

            {/* Axis Titles */}
            <text x={W / 2} y={H - 8} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[12px] font-semibold">
              الدخل القومي (ل) — مليون جنيه
            </text>
            <text
              x={16}
              y={H / 2}
              textAnchor="middle"
              transform={`rotate(-90, 16, ${H / 2})`}
              className="fill-slate-600 dark:fill-slate-400 text-[12px] font-semibold"
            >
              الطلب والعرض الكلي
            </text>
          </svg>
        </div>

        {/* Live Readout Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">الدخل التوازني (ل)</div>
            <div className="text-xl font-bold font-mono text-[#0F5C6E] dark:text-[#38BDF8] tabular-nums mt-0.5">
              {calc.yEq.toFixed(1)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">المضاعف (ك)</div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {calc.multiplier.toFixed(2)}×
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isOpen ? 'الميزان التجاري (ص−و)' : 'الادخار = الاستثمار'}
            </div>
            <div
              className={`text-xl font-bold font-mono tabular-nums mt-0.5 ${
                isOpen
                  ? calc.tradeBalance < 0
                    ? 'text-[#B91C1C] dark:text-[#F87171]'
                    : 'text-[#059669] dark:text-[#34D399]'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {isOpen ? calc.tradeBalance.toFixed(1) : calc.sAtEq.toFixed(1)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">حجم الفجوة عند التوظف</div>
            <div className={`text-xl font-bold font-mono tabular-nums mt-0.5 ${gapStatus.color}`}>
              {calc.gap > 0 ? '+' : ''}
              {calc.gap.toFixed(1)}
            </div>
          </div>
        </div>
      </div>

      {/* Control Deck (4 cols) */}
      <div className="lg:col-span-4 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">المتغيرات والأمثلة</h3>
          <button
            type="button"
            onClick={() => applyPreset('closed_book')}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط</span>
          </button>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('closed_book')}
            className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            مثال الكتاب (مغلق: 250)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('multiplier_shift')}
            className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            أثر المضاعف (م = 0.75)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('open_book')}
            className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            مثال الكتاب (مفتوح: 900)
          </button>
        </div>

        {/* Mode toggle */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              !isOpen ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm' : 'text-slate-500'
            }`}
          >
            اقتصاد مغلق
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              isOpen ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm' : 'text-slate-500'
            }`}
          >
            اقتصاد مفتوح
          </button>
        </div>

        <div className="space-y-4">
          <SliderControl label="الاستهلاك التلقائي (عند دخل صفر)" value={a} min={20} max={200} step={5} unit="م.ج" onChange={setA} />
          <SliderControl label="الميل الحدي للاستهلاك (م)" value={mpc} min={0.2} max={0.9} step={0.05} unit="" onChange={setMpc} />
          <SliderControl label="الاستثمار الثابت (ر)" value={I} min={10} max={250} step={5} unit="م.ج" onChange={setI} />
          <SliderControl label="دخل التوظف الكامل" value={yFull} min={150} max={1200} step={25} unit="م.ج" onChange={setYFull} />

          {isOpen && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <SliderControl label="الصادرات المستقلة (ص₀)" value={xAuto} min={0} max={120} step={5} unit="م.ج" onChange={setXAuto} />
              <SliderControl label="الميل للصادرات" value={xSlope} min={0} max={0.25} step={0.02} unit="" onChange={setXSlope} />
              <SliderControl label="الواردات المستقلة (و₀)" value={mAuto} min={0} max={100} step={5} unit="م.ج" onChange={setMAuto} />
              <SliderControl label="الميل للواردات" value={mSlope} min={0} max={0.25} step={0.02} unit="" onChange={setMSlope} />
            </div>
          )}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800 tabular-nums">
          الميل الحدي للادخار = <span className="font-mono font-semibold">{calc.mps.toFixed(2)}</span> · الاستهلاك التوازني ={' '}
          <span className="font-mono font-semibold">{calc.cAtEq.toFixed(1)}</span>
          {isOpen && (
            <>
              {' '}· الصادرات = <span className="font-mono font-semibold">{calc.exportsAtEq.toFixed(1)}</span> · الواردات ={' '}
              <span className="font-mono font-semibold">{calc.importsAtEq.toFixed(1)}</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
};

/* ===================== 2. NATIONAL INCOME WATERFALL LAB (CH 2) ===================== */
const IncomeLab: React.FC = () => {
  const [gdp, setGdp] = useState(5000);
  const [dep, setDep] = useState(300);
  const [indTax, setIndTax] = useState(400);
  const [subsidy, setSubsidy] = useState(150);
  const [undist, setUndist] = useState(250);
  const [corpTax, setCorpTax] = useState(200);
  const [socialIns, setSocialIns] = useState(180);
  const [transfers, setTransfers] = useState(320);
  const [dividends, setDividends] = useState(140);
  const [directTax, setDirectTax] = useState(350);

  const ndp = gdp - dep;
  const niFactor = ndp - indTax + subsidy;
  const pi = niFactor - undist - corpTax - socialIns + transfers + dividends;
  const di = pi - directTax;

  // Expenditure method mini calculator
  const [cExp, setCExp] = useState(5000);
  const [iExp, setIExp] = useState(1100);
  const [gExp, setGExp] = useState(1500);
  const [xExp, setXExp] = useState(80);
  const [mExp, setMExp] = useState(55);
  const [depExp, setDepExp] = useState(60);

  const grossExp = cExp + iExp + gExp + (xExp - mExp);
  const netExp = grossExp - depExp;
  const netInv = iExp - depExp;

  const waterfallRows = [
    { label: 'الدخل القومي الإجمالي (بأسعار السوق)', val: gdp, op: 'البداية' },
    { label: 'الدخل القومي الصافي (بأسعار السوق)', val: ndp, op: `− الإهلاك (${dep})` },
    { label: 'الدخل القومي بتكلفة عوامل الإنتاج', val: niFactor, op: `− ضرائب غير مباشرة (${indTax}) + إعانات (${subsidy})` },
    { label: 'الدخل الشخصي', val: pi, op: `− أرباح غير موزعة وضرائب شركات وتأمين + تحويلات وأرباح أسهم` },
    { label: 'الدخل المتاح (الممكن التصرف فيه)', val: di, op: `− الضرائب المباشرة (${directTax})` },
  ];

  const maxW = Math.max(gdp, niFactor, pi, di, 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              تسلسل مفاهيم الدخل القومي (الشكل رقم 2)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              عدّل أي بند على اليسار لترى أثره الفوري على الدخل الصافي والشخصي والمتاح
            </p>
          </div>

          <div className="space-y-4">
            {waterfallRows.map((row, idx) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {row.label}
                    </span>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.op}</div>
                  </div>
                  <span className="font-mono text-base font-bold text-[#0F5C6E] dark:text-[#38BDF8] tabular-nums whitespace-nowrap">
                    {row.val.toLocaleString('en-US')}
                  </span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      idx === waterfallRows.length - 1 ? 'bg-[#0284C7]' : 'bg-[#0F5C6E]'
                    }`}
                    style={{ width: `${Math.max(4, Math.min(100, (row.val / maxW) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">بنود الحساب (مليون جنيه)</h3>
          <div className="grid grid-cols-2 gap-3">
            <NumInput label="الدخل الإجمالي" value={gdp} onChange={setGdp} />
            <NumInput label="الإهلاك (−)" value={dep} onChange={setDep} />
            <NumInput label="ضرائب غير مباشرة (−)" value={indTax} onChange={setIndTax} />
            <NumInput label="إعانات حكومية (+)" value={subsidy} onChange={setSubsidy} />
            <NumInput label="أرباح غير موزعة (−)" value={undist} onChange={setUndist} />
            <NumInput label="ضرائب الشركات (−)" value={corpTax} onChange={setCorpTax} />
            <NumInput label="تأمين ومعاشات (−)" value={socialIns} onChange={setSocialIns} />
            <NumInput label="تحويلات للأفراد (+)" value={transfers} onChange={setTransfers} />
            <NumInput label="أرباح الأسهم (+)" value={dividends} onChange={setDividends} />
            <NumInput label="ضرائب مباشرة (−)" value={directTax} onChange={setDirectTax} />
          </div>
        </div>
      </div>

      {/* Expenditure Approach Calculator */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">حاسبة طريقة الإنفاق (ص 23 PDF)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">الدخل القومي الإجمالي = C + I + G + (X − M)</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setCExp(938); setIExp(147); setGExp(339); setXExp(35); setMExp(30); setDepExp(0);
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              مثال الكتاب (1): 1429
            </button>
            <button
              type="button"
              onClick={() => {
                setCExp(5000); setIExp(1100); setGExp(1500); setXExp(80); setMExp(55); setDepExp(60);
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              مثال الكتاب (2): 7625
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <NumInput label="استهلاك خاص (C)" value={cExp} onChange={setCExp} />
          <NumInput label="استثمار إجمالي (I)" value={iExp} onChange={setIExp} />
          <NumInput label="إنفاق حكومي (G)" value={gExp} onChange={setGExp} />
          <NumInput label="الصادرات (X)" value={xExp} onChange={setXExp} />
          <NumInput label="الواردات (M)" value={mExp} onChange={setMExp} />
          <NumInput label="الإهلاك" value={depExp} onChange={setDepExp} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div>
            <span className="text-xs text-slate-500">الدخل القومي الإجمالي</span>
            <div className="text-2xl font-bold font-mono text-[#0F5C6E] dark:text-[#38BDF8] tabular-nums">{grossExp.toLocaleString('en-US')}</div>
          </div>
          <div>
            <span className="text-xs text-slate-500">الدخل القومي الصافي</span>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">{netExp.toLocaleString('en-US')}</div>
          </div>
          <div>
            <span className="text-xs text-slate-500">الاستثمار الصافي (I − الإهلاك)</span>
            <div className={`text-2xl font-bold font-mono tabular-nums ${netInv > 0 ? 'text-[#059669]' : netInv < 0 ? 'text-[#B91C1C]' : 'text-slate-700'}`}>
              {netInv.toLocaleString('en-US')} · <span className="text-xs font-sans">{netInv > 0 ? 'يُتوقع نمو الدخل' : netInv < 0 ? 'يُتوقع تراجع' : 'ثبات'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ===================== 3. PRICE INDEX & PURCHASING POWER LAB (CH 3) ===================== */
const PriceIndexLab: React.FC = () => {
  const [priceIndex, setPriceIndex] = useState(125);
  const [baseIncome, setBaseIncome] = useState(500);
  const [newIncome, setNewIncome] = useState(600);

  const purchasingPower = 100 / Math.max(1, priceIndex);
  const ppChangePct = (purchasingPower - 1) * 100;
  const nominalChangePct = ((newIncome - baseIncome) / Math.max(1, baseIncome)) * 100;
  const realNewIncome = newIncome / (priceIndex / 100);
  const realChangePct = ((realNewIncome - baseIncome) / Math.max(1, baseIncome)) * 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            تحليل القوة الشرائية والدخل الحقيقي
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            القوة الشرائية للنقود = 100 ÷ الرقم القياسي للأسعار
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-xs text-slate-500 dark:text-slate-400">القوة الشرائية للجنيه</div>
            <div className="text-3xl font-bold font-mono text-[#0F5C6E] dark:text-[#38BDF8] tabular-nums mt-1">
              {purchasingPower.toFixed(2)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
              {ppChangePct >= 0 ? `ارتفعت بنسبة ${ppChangePct.toFixed(1)}%` : `انخفضت بنسبة ${Math.abs(ppChangePct).toFixed(1)}%`}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-xs text-slate-500 dark:text-slate-400">تغير الدخل النقدي</div>
            <div className="text-3xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums mt-1">
              {nominalChangePct >= 0 ? '+' : ''}
              {nominalChangePct.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
              الرقم القياسي للدخل: {((newIncome / Math.max(1, baseIncome)) * 100).toFixed(1)}%
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-xs text-slate-500 dark:text-slate-400">تغير الدخل الحقيقي الفعلي</div>
            <div
              className={`text-3xl font-bold font-mono tabular-nums mt-1 ${
                realChangePct > 0.2
                  ? 'text-[#059669] dark:text-[#34D399]'
                  : realChangePct < -0.2
                  ? 'text-[#B91C1C] dark:text-[#F87171]'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {realChangePct >= 0 ? '+' : ''}
              {realChangePct.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
              يعادل {realNewIncome.toFixed(0)} جنيه بأسعار الأساس
            </div>
          </div>
        </div>

        {/* Interpretation Banner */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start gap-3">
          {realChangePct > 0.2 ? (
            <TrendingUp className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
          ) : realChangePct < -0.2 ? (
            <TrendingDown className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
          ) : (
            <Minus className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
          )}
          <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {realChangePct > 0.2
              ? `تحسن مستوى المعيشة فعلياً لأن الدخل النقدي ارتفع بنسبة أكبر من ارتفاع الأسعار.`
              : realChangePct < -0.2
              ? `انخفض مستوى المعيشة فعلياً رغم تغير الدخل النقدي، لأن ارتفاع الأسعار التهم جزءاً من القوة الشرائية.`
              : `لم يتغير مستوى المعيشة لأن نسبة تغير الدخل النقدي تعادلت تقريباً مع نسبة تغير الأسعار.`}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">ضبط القيم</h3>
        <SliderControl label="الرقم القياسي للأسعار (الأساس = 100)" value={priceIndex} min={50} max={250} step={5} unit="%" onChange={setPriceIndex} />
        <SliderControl label="الدخل في سنة الأساس" value={baseIncome} min={200} max={2000} step={50} unit="جنيه" onChange={setBaseIncome} />
        <SliderControl label="الدخل في سنة المقارنة" value={newIncome} min={200} max={3000} step={50} unit="جنيه" onChange={setNewIncome} />

        <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => { setPriceIndex(125); setBaseIncome(500); setNewIncome(600); }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            مثال الكتاب (125% ⇒ 0.80)
          </button>
          <button
            type="button"
            onClick={() => { setPriceIndex(180); setBaseIncome(500); setNewIncome(900); }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            +80% دخل و+80% أسعار (ثابت)
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===================== 4. LABOR MARKET & PHILLIPS CURVE LAB (CH 6 & 7) ===================== */
const LaborInflationLab: React.FC = () => {
  const [employed, setEmployed] = useState(9);
  const [unemployed, setUnemployed] = useState(1);
  const [workingPop, setWorkingPop] = useState(18);
  const [phillipsU, setPhillipsU] = useState(6);

  const laborForce = employed + unemployed;
  const unempRate = (unemployed / Math.max(0.01, laborForce)) * 100;
  const participationRate = (laborForce / Math.max(0.01, workingPop)) * 100;
  const empRate = (employed / Math.max(0.01, workingPop)) * 100;

  // Simple textbook negative-slope convex Phillips Curve: Inflation = 60 / U - 1
  const infAtU = (u: number) => Math.max(0.5, 42 / u - 1.2);
  const W = 520;
  const H = 260;
  const pad = { top: 20, right: 24, bottom: 38, left: 48 };
  const pW = W - pad.left - pad.right;
  const pH = H - pad.top - pad.bottom;
  const sx = (u: number) => pad.left + ((u - 1) / 14) * pW;
  const sy = (inf: number) => pad.top + pH - (Math.min(20, inf) / 20) * pH;

  const curvePath = Array.from({ length: 40 }, (_, i) => {
    const u = 2 + (i / 39) * 12;
    const cmd = i === 0 ? 'M' : 'L';
    return `${cmd} ${sx(u).toFixed(1)} ${sy(infAtU(u)).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Labor Force Calculator */}
      <div className="lg:col-span-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">حاسبة سوق العمل والبطالة (ف7)</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">معدل البطالة = (العاطلون ÷ قوة العمل) × 100</p>
          </div>
          <button
            type="button"
            onClick={() => { setEmployed(9); setUnemployed(1); setWorkingPop(18); }}
            className="text-xs font-semibold text-[#0F5C6E] dark:text-[#38BDF8] cursor-pointer"
          >
            مثال الكتاب (10%)
          </button>
        </div>

        <div className="space-y-4">
          <SliderControl label="عدد المشتغلين" value={employed} min={1} max={30} step={0.5} unit="مليون" onChange={setEmployed} />
          <SliderControl label="عدد العاطلين الباحثين عن عمل" value={unemployed} min={0} max={10} step={0.25} unit="مليون" onChange={setUnemployed} />
          <SliderControl label="إجمالي السكان في سن العمل" value={workingPop} min={Math.ceil(laborForce)} max={50} step={1} unit="مليون" onChange={setWorkingPop} />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-xs text-slate-500">قوة العمل</div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">{laborForce.toFixed(2)} م</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-xs text-slate-500">معدل البطالة</div>
            <div className="text-2xl font-bold font-mono text-[#B91C1C] dark:text-[#F87171] tabular-nums">{unempRate.toFixed(1)}%</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-xs text-slate-500">معدل المشاركة</div>
            <div className="text-xl font-bold font-mono text-[#0F5C6E] dark:text-[#38BDF8] tabular-nums">{participationRate.toFixed(1)}%</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div className="text-xs text-slate-500">معدل التوظيف</div>
            <div className="text-xl font-bold font-mono text-[#059669] dark:text-[#34D399] tabular-nums">{empRate.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* Interactive Phillips Curve */}
      <div className="lg:col-span-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">منحنى فيليبس التفاعلي (المدى القصير)</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            علاقة عكسية: خفض البطالة يصاحبه ارتفاع التضخم والعكس
          </p>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="منحنى فيليبس">
          {[0, 5, 10, 15, 20].map((v) => (
            <g key={v}>
              <line x1={pad.left} y1={sy(v)} x2={W - pad.right} y2={sy(v)} stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
              <text x={pad.left - 8} y={sy(v) + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                {v}%
              </text>
            </g>
          ))}
          {[2, 5, 8, 11, 14].map((u) => (
            <text key={u} x={sx(u)} y={H - pad.bottom + 16} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
              {u}%
            </text>
          ))}
          <line x1={pad.left} y1={H - pad.bottom} x2={W - pad.right} y2={H - pad.bottom} stroke="currentColor" className="text-slate-400" strokeWidth="1.4" />
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={H - pad.bottom} stroke="currentColor" className="text-slate-400" strokeWidth="1.4" />

          <path d={curvePath} fill="none" stroke="#0F5C6E" strokeWidth="3" strokeLinecap="round" />

          {/* Active point */}
          <line x1={sx(phillipsU)} y1={sy(infAtU(phillipsU))} x2={sx(phillipsU)} y2={H - pad.bottom} stroke="#D97706" strokeDasharray="3 3" />
          <line x1={pad.left} y1={sy(infAtU(phillipsU))} x2={sx(phillipsU)} y2={sy(infAtU(phillipsU))} stroke="#D97706" strokeDasharray="3 3" />
          <circle cx={sx(phillipsU)} cy={sy(infAtU(phillipsU))} r="6.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />

          <text x={W / 2} y={H - 6} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-semibold">
            معدل البطالة (%)
          </text>
          <text x={14} y={H / 2} textAnchor="middle" transform={`rotate(-90, 14, ${H / 2})`} className="fill-slate-600 dark:fill-slate-400 text-[11px] font-semibold">
            معدل التضخم (%)
          </text>
        </svg>

        <SliderControl label="حرّك معدل البطالة على المنحنى" value={phillipsU} min={2.5} max={13.5} step={0.5} unit="%" onChange={setPhillipsU} />
        <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          عند بطالة <span className="font-mono font-bold">{phillipsU.toFixed(1)}%</span> يميل التضخم في المدى القصير نحو{' '}
          <span className="font-mono font-bold text-[#B45309] dark:text-[#FBBF24]">{infAtU(phillipsU).toFixed(1)}%</span>.
          (ملحوظة: عند اجتماع التضخم المرتفع مع البطالة المرتفعة تحدث ظاهرة <span className="font-semibold">التضخم الركودي</span>).
        </p>
      </div>
    </div>
  );
};

/* ===================== 5. BUSINESS CYCLE PHASES LAB (CH 8 — INCLUDED ONLY) ===================== */
const CYCLE_PHASES = [
  {
    id: 'trough',
    title: '1. مرحلة الكساد (القاع)',
    short: 'الكساد',
    x: 130,
    y: 230,
    points: [
      'أدنى مراحل الدورة الاقتصادية ويبتعد الناتج الفعلي عن المحتمل.',
      'تزايد البطالة وانخفاض الأجور النقدية للمستمرين في العمل.',
      'تنخفض أسعار الخامات والزراعية بنسبة أكبر من السلع الصناعية.',
      'ترتفع الأجور الحقيقية للمستخدمين (لهبوط الأسعار أكثر من الأجور النقدية).',
    ],
  },
  {
    id: 'expansion',
    title: '2. مرحلة الانتعاش والتوسع',
    short: 'الانتعاش والتوسع',
    x: 265,
    y: 145,
    points: [
      'انخفاض تكاليف الإنتاج (أجور، فائدة، مواد خام) يشجع الاستثمار.',
      'زيادة الاستثمار والإنتاج والتوظف وانخفاض معدل البطالة.',
      'زيادة الدخل والاستهلاك وارتفاع تدريجي في الأسعار والأرباح.',
      'توسع البنوك في منح القروض وسيادة التفاؤل لدى رجال الأعمال.',
    ],
  },
  {
    id: 'peak',
    title: '3. مرحلة القمة أو الرواج',
    short: 'القمة / الرواج',
    x: 400,
    y: 62,
    points: [
      'أعلى مراحل الدورة واقتراب عوامل الإنتاج من حالة التوظف الكامل.',
      'أدنى مستوى للبطالة وأعلى مستوى إنتاج سابق.',
      'تنخفض الأجور الحقيقية لأن الأسعار ترتفع أسرع من الأجور النقدية.',
      'تزيد الاستثمارات ويروج سوق الأوراق المالية ويتوسع الائتمان المصرفي.',
    ],
  },
  {
    id: 'contraction',
    title: '4. مرحلة التدهور أو الانكماش',
    short: 'التدهور / الانكماش',
    x: 535,
    y: 155,
    points: [
      'ارتفاع أسعار الفائدة والخامات يضغط على الأرباح والمبيعات.',
      'انخفاض كبير في الاستثمارات وتراجع الطلب على العمال وظهور البطالة.',
      'هبوط أسعار الأسهم وهروب نحو السيولة ومطالبة البنوك برد القروض.',
      'تحول التفاؤل إلى تشاؤم وانتشار الإفلاسات والعودة نحو الكساد.',
    ],
  },
] as const;

const BusinessCycleLab: React.FC = () => {
  const [selected, setSelected] = useState(0);
  const active = CYCLE_PHASES[selected];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] mb-1">
            الفصل الثامن · الجزء المقرر فقط (ثالثاً: مراحل الدورة الاقتصادية)
          </p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            اضغط على أي مرحلة لعرض خصائصها
          </h2>
        </div>

        <svg viewBox="0 0 640 290" className="w-full h-auto" role="img" aria-label="مراحل الدورة الاقتصادية">
          {/* Trend line */}
          <line x1="40" y1="185" x2="600" y2="115" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6 5" />
          <text x="530" y="106" className="fill-slate-500 text-[10px] font-semibold">
            الاتجاه طويل الأجل
          </text>

          {/* Axes */}
          <line x1="45" y1="260" x2="605" y2="260" stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />
          <line x1="45" y1="28" x2="45" y2="260" stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />

          {/* Smooth Business Cycle wave */}
          <path
            d="M 55 170 C 90 230, 110 235, 130 230 C 195 215, 225 180, 265 145 C 320 95, 360 62, 400 62 C 455 62, 490 110, 535 155 C 565 185, 585 205, 600 205"
            fill="none"
            stroke="#0F5C6E"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Interactive Phase Nodes */}
          {CYCLE_PHASES.map((phase, idx) => {
            const isActive = idx === selected;
            return (
              <g
                key={phase.id}
                onClick={() => setSelected(idx)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelected(idx);
                }}
              >
                <circle
                  cx={phase.x}
                  cy={phase.y}
                  r={isActive ? 11 : 7}
                  fill={isActive ? '#0F5C6E' : '#FFFFFF'}
                  stroke="#0F5C6E"
                  strokeWidth="3"
                />
                <text
                  x={phase.x}
                  y={phase.id === 'trough' ? phase.y + 26 : phase.y - 18}
                  textAnchor="middle"
                  className={`text-[12px] font-bold ${
                    isActive ? 'fill-[#0F5C6E] dark:fill-[#38BDF8]' : 'fill-slate-600 dark:fill-slate-400'
                  }`}
                >
                  {phase.short}
                </text>
              </g>
            );
          })}

          <text x="325" y="282" textAnchor="middle" className="fill-slate-500 text-[11px] font-semibold">
            الزمن
          </text>
          <text x="20" y="145" textAnchor="middle" transform="rotate(-90, 20, 145)" className="fill-slate-500 text-[11px] font-semibold">
            الناتج القومي الحقيقي
          </text>
        </svg>

        <div className="flex flex-wrap gap-2 pt-2">
          {CYCLE_PHASES.map((phase, idx) => (
            <button
              key={phase.id}
              type="button"
              onClick={() => setSelected(idx)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                idx === selected
                  ? 'bg-[#0F5C6E] text-white'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {phase.short}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xl font-bold text-[#0F5C6E] dark:text-[#38BDF8]">{active.title}</h3>
        <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {active.points.map((pt, i) => (
            <li key={i} className="pb-3 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 last:pb-0">
              {pt}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* ===================== REUSABLE CONTROLS ===================== */
interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({ label, value, min, max, step, unit, onChange }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <label className="font-semibold text-slate-700 dark:text-slate-300">{label}</label>
      <span className="font-mono font-bold text-[#0F5C6E] dark:text-[#38BDF8] tabular-nums">
        {value}
        {unit ? ` ${unit}` : ''}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
    />
  </div>
);

interface NumInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
}

const NumInput: React.FC<NumInputProps> = ({ label, value, onChange }) => (
  <label className="block space-y-1">
    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{label}</span>
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
      className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/30 focus:border-[#0F5C6E]"
    />
  </label>
);
