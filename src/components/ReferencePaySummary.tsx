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
    <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-700/70 transition-all space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="p-1.5 rounded-md bg-blue-500/25 text-sky-300">
              <Calculator className="w-4 h-4" />
            </span>
            <span className="text-xs sm:text-sm font-bold tracking-wide text-slate-200">
              추정 기준 연봉 (가정 기반 참고치)
            </span>
            {isCustomized && (
              <span className="px-2 py-0.5 rounded bg-sky-500/25 text-sky-200 border border-sky-400/40 text-xs font-bold">
                사용자 설정 변수 반영
              </span>
            )}
            {effectiveParams.discountRatePct > 0 && (
              <span className="px-2 py-0.5 rounded bg-amber-500/25 text-amber-200 border border-amber-400/50 text-xs font-bold tabular-nums">
                연 {effectiveParams.discountRatePct.toFixed(1)}% 현재가치 할인 적용 중
              </span>
            )}
          </div>

          <div className="flex items-baseline flex-wrap gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white tabular-nums">
              약 {formattedAnnualPay}
            </span>
            <span className="text-xs sm:text-sm text-slate-300 font-medium">
              (추정 월 기준임금 {formatCurrency(initialBaseMonthly2025)} · 연{' '}
              {effectiveParams.customAnnualMonths ?? (input.payScope === 'eval19' ? 19 : 17)}개월 가정)
            </span>
          </div>
        </div>

        {/* 적용 기준 뱃지 */}
        <div className="flex flex-wrap gap-1.5 sm:justify-end">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-900/70 text-sky-100 border border-sky-700/60">
            간부:직원 35:65 가정
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-700/80 text-slate-100 border border-slate-600">
            {gradeLabel} {initialSkillGrade}등급
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-700/80 text-slate-100 border border-slate-600 tabular-nums">
            {input.step}호봉
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-700/80 text-slate-100 border border-slate-600 tabular-nums">
            {serviceYears}년차
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-900/70 text-teal-100 border border-teal-700/70 tabular-nums">
            만 58세 {endYear}년 (총 {totalYears}년)
          </span>
        </div>
      </div>

      {/* 1년차 적용 조건 요약 바 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-700/70">
        <div className="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700">
          <span className="text-xs font-medium text-slate-300 block mb-1">시나리오 B 1년차 적용 조건</span>
          <span className="text-base sm:text-lg font-extrabold text-teal-300 tabular-nums">
            정률 {scenarioBRatePct.toFixed(1)}% + 월 {(initialUnionFlat / 10000).toFixed(1)}만 원
          </span>
          <span className="text-xs text-slate-300 block mt-1">
            ({effectiveParams.flatMode === 'fixed' ? '사용자 직접 입력 월 정액' : `${gradeLabel} ${initialSkillGrade}등급 구간 적용`})
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700">
          <span className="text-xs font-medium text-slate-300 block mb-1">시나리오 B 1년차 환산 인상률 (추정)</span>
          <div className="flex items-baseline flex-wrap gap-1.5">
            <span className={`text-base sm:text-lg font-extrabold tabular-nums ${isFirstYearAbove ? 'text-sky-300' : 'text-amber-300'}`}>
              {initialUnionRatePct.toFixed(2)}%
            </span>
            <span className="text-xs text-slate-300 tabular-nums">
              (시나리오 A {scenarioARatePct.toFixed(2)}% 대비 {rateDiffPct >= 0 ? '+' : ''}{rateDiffPct.toFixed(2)}%p)
            </span>
          </div>
          <span className={`text-xs font-semibold block mt-1 ${isFirstYearAbove ? 'text-sky-200' : 'text-amber-200'}`}>
            {isFirstYearAbove ? '1년차 기준 시나리오 A 상회' : '1년차 기준 시나리오 A 하회'}
          </span>
        </div>

        <div
          className={`p-3.5 rounded-xl border ${
            firstYearDiff < 0
              ? 'bg-amber-950/50 border-amber-500/50'
              : 'bg-slate-800/90 border-slate-700'
          }`}
        >
          <span className="text-xs font-medium text-slate-300 block mb-1">1년차 시나리오 간 추정 차액</span>
          <span
            className={`text-lg sm:text-xl font-extrabold tabular-nums ${
              firstYearDiff >= 0 ? 'text-sky-300' : 'text-amber-300'
            }`}
          >
            {formatCurrency(firstYearDiff, { showSign: true })}
          </span>
          <span className="text-xs text-slate-300 block mt-1">
            {effectiveParams.discountRatePct > 0
              ? `2026년 기준가치(할인계수 1.000 · 2027년부터 연 ${effectiveParams.discountRatePct.toFixed(1)}% 할인)`
              : '(시나리오 A 대비 시나리오 B 1년차 차액)'}
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-700/70 flex items-center gap-2 text-xs text-slate-300">
        <Info className="w-4 h-4 shrink-0 text-slate-300" />
        <p className="leading-relaxed">
          공개된 보수체계 기준 추정 모델(기본급+직능급+고정급, 10원 미만 절사)로 산출한 참고치이며, 개인별 변동 수당·세금·4대 보험은 반영되지 않았습니다.
        </p>
      </div>
    </section>
  );
};
