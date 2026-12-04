import React from 'react';
import { Info, Calculator } from 'lucide-react';
import { SimulationResult } from '../types';
import { formatCurrency } from '../utils/formatters';

interface ReferencePaySummaryProps {
  result: SimulationResult;
}

export const ReferencePaySummary: React.FC<ReferencePaySummaryProps> = ({ result }) => {
  const {
    input,
    effectiveParams,
    isCustomized,
    refAnnual2025,
    serviceYears,
    endYear,
    totalYears,
    initialGrade,
    initialSkillGrade,
    initialBaseMonthly2025,
    initialUnionFlat,
    initialUnionRatePct,
  } = result;

  const gradeLabel = initialGrade === '4EUL' ? '4(을)' : '4(갑)';
  const formattedAnnualPay = formatCurrency(refAnnual2025);
  const scenarioARatePct = effectiveParams.scenarioARatePct;
  const scenarioBRatePct = effectiveParams.scenarioBRatePct;
  const rateDiffPct = Number((initialUnionRatePct - scenarioARatePct).toFixed(2));
  const isFirstYearAbove = rateDiffPct >= 0;
  const firstYearDiff = result.timeline[0]?.annualDiff.rate50 ?? 0;

  return (
    <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-700/60 transition-all space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="p-1 rounded-md bg-blue-500/20 text-blue-300">
              <Calculator className="w-4 h-4" />
            </span>
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-slate-300">
              추정 기준 연봉 (가정 기반 참고치)
            </span>
            {isCustomized && (
              <span className="px-2 py-0.5 rounded bg-blue-500/30 text-blue-200 border border-blue-400/40 text-[10px] font-bold">
                사용자 설정 변수 반영
              </span>
            )}
          </div>

          <div className="flex items-baseline flex-wrap gap-2">
            <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white tabular-nums">
              약 {formattedAnnualPay}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              (추정 월 기준임금 {formatCurrency(initialBaseMonthly2025)} · {input.payScope === 'eval19' ? '연 19개월 가정' : '연 17개월 가정'})
            </span>
          </div>
        </div>

        {/* 적용 기준 뱃지 */}
        <div className="flex flex-wrap gap-1.5 sm:justify-end">
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-900/60 text-blue-200 border border-blue-700/60">
            간부:직원 35:65 가정
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
            {gradeLabel} {initialSkillGrade}등급
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 tabular-nums">
            {input.step}호봉
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 tabular-nums">
            {serviceYears}년차
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-teal-950/70 text-teal-200 border border-teal-800/60 tabular-nums">
            만 58세 {endYear}년 (총 {totalYears}년)
          </span>
        </div>
      </div>

      {/* 1년차 적용 조건 요약 바 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-slate-700/60">
        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/70">
          <span className="text-[11px] text-slate-400 block">시나리오 B 1년차 적용 조건</span>
          <span className="text-sm sm:text-base font-extrabold text-teal-300 tabular-nums">
            정률 {scenarioBRatePct.toFixed(1)}% + 월 {(initialUnionFlat / 10000).toFixed(1)}만 원
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            ({effectiveParams.flatMode === 'fixed' ? '사용자 직접 입력 월 정액' : `${gradeLabel} ${initialSkillGrade}등급 구간 적용`})
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/70">
          <span className="text-[11px] text-slate-400 block">시나리오 B 1년차 환산 인상률 (추정)</span>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-sm sm:text-base font-extrabold tabular-nums ${isFirstYearAbove ? 'text-sky-300' : 'text-slate-200'}`}>
              {initialUnionRatePct.toFixed(2)}%
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              (시나리오 A {scenarioARatePct.toFixed(2)}% 대비 {rateDiffPct >= 0 ? '+' : ''}{rateDiffPct.toFixed(2)}%p)
            </span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            {isFirstYearAbove ? '1년차 기준 시나리오 A 상회' : '1년차 기준 시나리오 A 하회'}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/70">
          <span className="text-[11px] text-slate-400 block">1년차 시나리오 간 추정 차액</span>
          <span
            className={`text-sm sm:text-base font-extrabold tabular-nums ${
              firstYearDiff >= 0 ? 'text-sky-300' : 'text-slate-200'
            }`}
          >
            {formatCurrency(firstYearDiff, { showSign: true })}
          </span>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            (시나리오 A 대비 시나리오 B 1년차 차액)
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-700/60 flex items-center gap-2 text-xs text-slate-400">
        <Info className="w-3.5 h-3.5 shrink-0 text-slate-400" />
        <p className="leading-relaxed">
          공개된 보수체계 기준 추정 모델(기본급+직능급+전환급, 10원 미만 절사)로 산출한 참고치이며, 개인별 변동 수당·세금·4대 보험은 반영되지 않았습니다.
        </p>
      </div>
    </section>
  );
};
