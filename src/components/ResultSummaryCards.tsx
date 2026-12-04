import React from 'react';
import { SimulationResult, ScenarioId } from '../types';
import { formatCurrency, formatElapsedYears } from '../utils/formatters';
import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';

interface ResultSummaryCardsProps {
  result: SimulationResult;
}

export const ResultSummaryCards: React.FC<ResultSummaryCardsProps> = ({ result }) => {
  const {
    summary,
    effectiveParams,
    endYear,
    tier4Gap3Year,
    tier4Gap3Age,
    finalServiceYears,
    estimatedSeveranceDiff,
    timeline,
  } = result;

  const rate100 = summary.rate100;
  const rate50 = summary.rate50;
  const isPositive = rate50.totalCumDiff > 0;
  const isNegative = rate50.totalCumDiff < 0;
  const isDiscounted = effectiveParams.discountRatePct > 0;
  const valueBasisLabel = isDiscounted
    ? `현재가치 환산(연 ${effectiveParams.discountRatePct.toFixed(1)}% 할인)`
    : '명목 금액 합산';

  const firstYearDiff = timeline[0]?.annualDiff.rate50 ?? 0;
  const lastYearPoint = timeline[timeline.length - 1];
  const lastMonthlyDiff = lastYearPoint
    ? lastYearPoint.monthlyPay.rate50 - lastYearPoint.monthlyPay.rate100
    : 0;

  const getCrossoverDescription = (item: SimulationResult['summary'][ScenarioId]) => {
    if (item.id === 'rate100') {
      return `비교 기준선 (정률 ${effectiveParams.scenarioARatePct.toFixed(1)}%)`;
    }
    switch (item.crossoverStatus) {
      case 'always_loss':
        return '전 구간 시나리오 A 대비 음(-)의 차액';
      case 'always_gain':
        return '만 58세까지 전 구간 양(+)의 차액';
      case 'gain_then_loss':
        return item.crossoverAge && item.crossoverYear
          ? `만 ${item.crossoverAge}세 (${item.crossoverYear}년, ${formatElapsedYears(item.crossoverYear)}) 누적 차액 부호 전환`
          : '중반 이후 누적 차액 음(-) 전환';
      case 'loss_then_gain':
        return item.crossoverAge && item.crossoverYear
          ? `만 ${item.crossoverAge}세 (${item.crossoverYear}년, ${formatElapsedYears(item.crossoverYear)}) 이후 양(+) 전환`
          : '후반 양(+) 전환';
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          만 58세({endYear}년, {formatElapsedYears(endYear)}) 시점 가정 기반 산출 요약
        </h3>
        <span className="text-xs text-slate-500 font-medium">
          시나리오 A (정률 {effectiveParams.scenarioARatePct.toFixed(1)}%) vs 시나리오 B (정률 {effectiveParams.scenarioBRatePct.toFixed(1)}% + 정액) · {valueBasisLabel}
        </span>
      </div>

      {/* 2대 시나리오 비교 카드 (차분한 대조 색상: 슬레이트 / 블루 / 틸) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 시나리오 A: 정률 100% */}
        <div className="bg-white rounded-2xl p-5 border border-slate-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800">
              시나리오 A (정률 100% · {effectiveParams.scenarioARatePct.toFixed(1)}%)
            </span>
            <span className="text-xs font-medium text-slate-500">
              {getCrossoverDescription(rate100)}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-0.5">
              만 58세까지 가정 기반 누적 산출액 ({valueBasisLabel})
            </span>
            <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatCurrency(rate100.totalPay)}
            </span>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">비교 기준 시나리오</span>
            <span className="text-xs font-bold text-slate-600">기준선 (0원)</span>
          </div>
        </div>

        {/* 시나리오 B: 정률 + 차등정액 */}
        <div
          className={`bg-white rounded-2xl p-5 border-2 shadow-sm space-y-3 ${
            isPositive ? 'border-blue-300' : 'border-indigo-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200">
              시나리오 B (정률 {effectiveParams.scenarioBRatePct.toFixed(1)}% + 정액)
            </span>
            <span className={`text-xs font-bold ${isPositive ? 'text-blue-700' : 'text-indigo-700'}`}>
              {getCrossoverDescription(rate50)}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-0.5">
              만 58세까지 가정 기반 누적 산출액 ({valueBasisLabel})
            </span>
            <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatCurrency(rate50.totalPay)}
            </span>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              시나리오 간 {isDiscounted ? '할인' : '명목'} 누적 차액 (B − A)
            </span>
            <span
              className={`text-lg font-extrabold tabular-nums inline-flex items-center gap-1 ${
                isPositive ? 'text-blue-700' : isNegative ? 'text-indigo-700' : 'text-slate-600'
              }`}
            >
              {isNegative ? (
                <ArrowDownRight className="w-4 h-4" />
              ) : isPositive ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : null}
              {formatCurrency(rate50.totalCumDiff, { showSign: true })}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-1 text-[11px] text-slate-500 text-right leading-snug">
        {result.input.simulationMode === 'annual' && (
          <p className="text-slate-600 font-medium">
            ※ 선택한 배분 비율이 만 58세까지 매년 동일하게 반복된다는 가상 시나리오 기준 산출치입니다.
          </p>
        )}
        <p>
          ※ 원 단위로 연산 후 만 원 미만 반올림 표기하므로, 누적 산출액 간 단순 차감치와 1만 원 이내 반올림 차이가 있을 수 있습니다.
        </p>
      </div>

      {/* 입력 조건 기반 시나리오 간 수치 요약 박스 */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-600 shrink-0" />
          <h4 className="text-xs sm:text-sm font-bold text-slate-900">
            입력 조건 기준 시나리오 간 주요 수치 요약
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 block">
              1년차 차액 vs 만 58세 누적 차액
            </span>
            <div className="font-bold text-slate-800 tabular-nums">
              1년차{' '}
              <span className={firstYearDiff >= 0 ? 'text-blue-700' : 'text-indigo-700'}>
                {formatCurrency(firstYearDiff, { showSign: true })}
              </span>
              {' → '}누적{' '}
              <span className={rate50.totalCumDiff >= 0 ? 'text-blue-700' : 'text-indigo-700'}>
                {formatCurrency(rate50.totalCumDiff, { showSign: true })}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              {rate50.crossoverStatus === 'gain_then_loss' && rate50.crossoverYear
                ? `${rate50.crossoverYear}년(${formatElapsedYears(rate50.crossoverYear)}, 만 ${rate50.crossoverAge}세) 시점에 누적 차액의 부호가 음(-)으로 전환됩니다.`
                : rate50.crossoverStatus === 'always_loss'
                ? '기준임금 수준 대비 정률 비중이 커 1년차부터 시나리오 A 대비 음(-)의 차액이 산출됩니다.'
                : '만 58세 시점까지 전 구간에서 시나리오 A 대비 양(+)의 누적 차액이 유지됩니다.'}
            </p>
          </div>

          <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 block">
              4(갑) 3등급 구간 진입 예상 시점
            </span>
            <div className="font-bold text-slate-800 tabular-nums">
              {tier4Gap3Year
                ? `${tier4Gap3Year}년 (${formatElapsedYears(tier4Gap3Year)}, 만 ${tier4Gap3Age}세)`
                : '만 58세 이내 미도달'}
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              {tier4Gap3Year
                ? effectiveParams.flatMode === 'fixed'
                  ? '단일 정액 직접 입력 모드가 적용되어 등급별 정액 구간 변동은 적용되지 않습니다.'
                  : '모델 승급 가정상 4(갑) 3등급 진입 시 차등정액 구간이 7.5만→6.1만 원으로 변경됩니다.'
                : '설정된 기간 내 4(갑) 3등급 구간에 도달하지 않습니다.'}
            </p>
          </div>

          <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 block">
              만 58세 월봉 차액 기반 퇴직금 추정 차액
            </span>
            <div className="font-bold tabular-nums">
              <span className={estimatedSeveranceDiff >= 0 ? 'text-blue-700' : 'text-indigo-700'}>
                약 {formatCurrency(estimatedSeveranceDiff, { showSign: true })}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug tabular-nums">
              최종 연도 월 기준임금 차액({formatCurrency(lastMonthlyDiff, { showSign: true })}) × (17/12) × 추정 근속 {finalServiceYears}년 단순 환산치
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
