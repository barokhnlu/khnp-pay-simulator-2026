import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { CustomSimulationParams, YearlySimulationPoint, SimulationMode } from '../types';
import { formatCurrency, formatShortCurrency, buildNiceYAxisScale, formatElapsedYears } from '../utils/formatters';

interface ScenarioChartProps {
  timeline: YearlySimulationPoint[];
  simulationMode?: SimulationMode;
  effectiveParams?: CustomSimulationParams;
}

type ChartTab = 'cumDiff' | 'annualPay';

const CustomYearTick: React.FC<{ x?: number; y?: number; payload?: { value: number } }> = ({
  x = 0,
  y = 0,
  payload,
}) => {
  if (!payload) return null;
  const year = Number(payload.value);
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={12} textAnchor="middle" fill="#1E293B" fontSize={11} fontWeight={700}>
        {year}
      </text>
      <text x={0} y={0} dy={25} textAnchor="middle" fill="#1D4ED8" fontSize={10} fontWeight={700}>
        {formatElapsedYears(year)}
      </text>
    </g>
  );
};

export const ScenarioChart: React.FC<ScenarioChartProps> = ({
  timeline,
  simulationMode,
  effectiveParams,
}) => {
  const [activeTab, setActiveTab] = useState<ChartTab>('cumDiff');

  if (timeline.length === 0) {
    return null;
  }

  const scenarioARatePct = effectiveParams?.scenarioARatePct ?? 3.3;
  const scenarioBRatePct = effectiveParams?.scenarioBRatePct ?? 1.5;
  const discountRatePct = effectiveParams?.discountRatePct ?? 0;
  const isDiscounted = discountRatePct > 0;
  const watermarkFooterText = isDiscounted
    ? `※ 비공식 가정 기반 추정치 (연 ${discountRatePct.toFixed(1)}% 할인 적용 / 실제 지급액 및 노사 공식 산출과 무관)`
    : '※ 비공식 가정 기반 추정치 (화폐가치 미반영 / 실제 지급액 및 노사 공식 산출과 무관)';

  // 차트 데이터 변환 (시나리오 A 기준선 vs 시나리오 B 비교)
  const chartData = useMemo(() => {
    return timeline.map((pt) => ({
      year: pt.year,
      age: pt.age,
      step: pt.step,
      grade: pt.grade,
      skillGrade: pt.skillGrade,
      unionFlatAmount: pt.unionFlatAmount,
      discountFactor: pt.discountFactor,
      nominalCumDiff: pt.nominalCumDiff,
      annualDiff50: pt.annualDiff.rate50,
      diff100: 0,
      diff50: pt.cumDiff.rate50,
      pay100: pt.annualPay.rate100,
      pay50: pt.annualPay.rate50,
    }));
  }, [timeline]);

  // Y축 도메인 및 눈금 계산
  const yScale = useMemo(() => {
    if (chartData.length === 0) {
      return { domain: [0, 100] as [number, number], ticks: [0, 50, 100] };
    }

    if (activeTab === 'cumDiff') {
      const allValues = chartData.flatMap((d) => [d.diff100, d.diff50]);
      return buildNiceYAxisScale(Math.min(...allValues), Math.max(...allValues), true);
    } else {
      const allValues = chartData.flatMap((d) => [d.pay100, d.pay50]);
      return buildNiceYAxisScale(Math.min(...allValues), Math.max(...allValues), false);
    }
  }, [chartData, activeTab]);

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 transition-all">
      {/* 차트 상단 탭 및 타이틀 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            {activeTab === 'cumDiff'
              ? `시나리오 A(정률 ${scenarioARatePct.toFixed(1)}%) 대비 시나리오 B ${isDiscounted ? '할인' : '명목'} 누적 차액 추이`
              : `시나리오 A vs 시나리오 B 연간 추정 보수 비교`}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeTab === 'cumDiff'
              ? `시나리오 A(정률 ${scenarioARatePct.toFixed(1)}%)를 기준선(0원)으로 하여, 시나리오 B(정률 ${scenarioBRatePct.toFixed(1)}%+정액) 적용 시 연도별 누적 차액(B − A)을 표시합니다.`
              : `연도별 가정 기반 연간 추정 보수를 시나리오 A와 시나리오 B로 나란히 비교합니다.`}
          </p>
        </div>

        {/* 탭 전환 버튼 */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('cumDiff')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'cumDiff'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            시나리오 간 누적 차액
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('annualPay')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'annualPay'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            연간 추정 보수
          </button>
        </div>
      </div>

      {/* 2대 비교 범례 (차분한 대조 색상: 슬레이트 / 틸) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-4 h-0.5 border-t-2 border-dashed border-[#334155] shrink-0" />
          <span className="font-semibold text-slate-800">
            시나리오 A (정률 100% · {scenarioARatePct.toFixed(1)}% · 기준선)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-1 bg-[#0D9488] rounded-full shrink-0" />
          <span className="font-bold text-teal-800">
            시나리오 B (정률 {scenarioBRatePct.toFixed(1)}% + {effectiveParams?.flatMode === 'fixed' ? '직접입력 정액' : '등급별 차등정액'})
          </span>
        </div>
      </div>

      {/* 매년 동일 배분 가정 안내 */}
      {simulationMode === 'annual' && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-slate-100/90 border border-slate-200 text-[11px] sm:text-xs text-slate-700 font-medium leading-snug">
          ※ 선택한 배분 비율(정률/정액)이 만 58세까지 매년 동일하게 반복 적용된다는 가상 시나리오 기준 산출치입니다. (단일 연도 비교는 &lsquo;2026년 1회 후 정률&rsquo; 선택)
        </div>
      )}

      {/* Recharts 차트 본체 + 반투명 워터마크 오버레이 */}
      <div className="relative w-full h-[320px] sm:h-[420px]" style={{ minHeight: '320px' }}>
        {/* 캡처 시 문맥 보존을 위한 반투명 대각선 워터마크 */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
        >
          <span className="text-slate-900/[0.06] font-extrabold text-base sm:text-xl tracking-wider -rotate-12 whitespace-nowrap px-4 text-center">
            비공식 참고용 시뮬레이션 · 가정 기반 추정치
          </span>
        </div>

        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={320}>
          {activeTab === 'cumDiff' ? (
            <LineChart
              key="cumDiffChart"
              data={chartData}
              margin={{ top: 15, right: 8, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="year"
                tickLine={false}
                axisLine={{ stroke: '#94A3B8' }}
                tick={<CustomYearTick />}
                height={42}
                interval="preserveStartEnd"
              />
              <YAxis
                tickLine={false}
                axisLine={{ stroke: '#94A3B8' }}
                tick={{ fontSize: 11, fill: '#1E293B', fontWeight: 700 }}
                tickFormatter={(val: number) => formatShortCurrency(val)}
                domain={yScale.domain}
                ticks={yScale.ticks}
                width={64}
              />
              <ReferenceLine y={0} stroke="#334155" strokeWidth={1.5} strokeDasharray="4 4" />
              <Tooltip
                content={
                  <CustomTooltip
                    activeTab="cumDiff"
                    scenarioARatePct={scenarioARatePct}
                    scenarioBRatePct={scenarioBRatePct}
                    discountRatePct={discountRatePct}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="diff100"
                name={`시나리오 A (정률 ${scenarioARatePct.toFixed(1)}%)`}
                stroke="#334155"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="diff50"
                name="시나리오 B (정률+정액)"
                stroke="#0D9488"
                strokeWidth={3}
                dot={{ r: 3.5, fill: '#0D9488' }}
                activeDot={{ r: 6.5 }}
                isAnimationActive={false}
              />
            </LineChart>
          ) : (
            <LineChart
              key="annualPayChart"
              data={chartData}
              margin={{ top: 15, right: 8, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="year"
                tickLine={false}
                axisLine={{ stroke: '#94A3B8' }}
                tick={<CustomYearTick />}
                height={42}
                interval="preserveStartEnd"
              />
              <YAxis
                tickLine={false}
                axisLine={{ stroke: '#94A3B8' }}
                tick={{ fontSize: 11, fill: '#1E293B', fontWeight: 700 }}
                tickFormatter={(val: number) => formatShortCurrency(val, { showSign: false })}
                domain={yScale.domain}
                ticks={yScale.ticks}
                width={64}
              />
              <Tooltip
                content={
                  <CustomTooltip
                    activeTab="annualPay"
                    scenarioARatePct={scenarioARatePct}
                    scenarioBRatePct={scenarioBRatePct}
                    discountRatePct={discountRatePct}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="pay100"
                name={`시나리오 A (정률 ${scenarioARatePct.toFixed(1)}%)`}
                stroke="#334155"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 2.5, fill: '#334155' }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="pay50"
                name="시나리오 B (정률+정액)"
                stroke="#0D9488"
                strokeWidth={3}
                dot={{ r: 3, fill: '#0D9488' }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* 항목 5: 차트 영역 내 강제 면책 푸터 */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 text-center">
        <p className="text-[11px] font-semibold text-slate-500 leading-snug">
          {watermarkFooterText}
        </p>
      </div>
    </section>
  );
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: number;
  activeTab: ChartTab;
  scenarioARatePct: number;
  scenarioBRatePct: number;
  discountRatePct: number;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  activeTab,
  scenarioARatePct,
  scenarioBRatePct,
  discountRatePct,
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const pointData = payload[0]?.payload;
  if (!pointData) return null;

  return (
    <div className="bg-slate-900/95 text-white p-3.5 rounded-xl shadow-xl border border-slate-700 text-xs backdrop-blur-md max-w-xs z-50">
      <div className="flex items-center justify-between gap-3 pb-2 mb-2 border-b border-slate-700/80">
        <span className="font-bold text-slate-200 tabular-nums">
          {label}년 ({formatElapsedYears(Number(label))} · 만 {pointData.age}세)
        </span>
        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium tabular-nums">
          {pointData.grade === '4EUL' ? '4(을)' : '4(갑)'} {pointData.skillGrade}등급 · {pointData.step}호봉
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-4 text-[11px] text-slate-400 pb-1 border-b border-slate-800">
          <span>시나리오 B 적용 조건:</span>
          <span className="font-semibold text-teal-300 tabular-nums">
            정률 {scenarioBRatePct.toFixed(1)}% + 월 {(pointData.unionFlatAmount / 10000).toFixed(1)}만 원
          </span>
        </div>

        {discountRatePct > 0 && (
          <div className="flex items-center justify-between gap-4 text-[11px] text-amber-200 pb-1 border-b border-slate-800 tabular-nums">
            <span>현재가치 할인계수 (연 {discountRatePct.toFixed(1)}%):</span>
            <span className="font-bold">× {Number(pointData.discountFactor ?? 1).toFixed(4)}</span>
          </div>
        )}

        {activeTab === 'cumDiff' ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">시나리오 A (정률 {scenarioARatePct.toFixed(1)}%):</span>
              <span className="font-semibold text-slate-200">0원 (기준)</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-200">당해 연도 차액 (B − A):</span>
              <span className={`font-extrabold tabular-nums ${pointData.annualDiff50 >= 0 ? 'text-sky-300' : 'text-amber-300'}`}>
                {formatCurrency(pointData.annualDiff50, { showSign: true })}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-700">
              <span className="text-teal-300 font-bold">시나리오 간 누적 차액:</span>
              <span
                className={`font-extrabold tabular-nums text-sm ${
                  pointData.diff50 >= 0
                    ? 'text-sky-300'
                    : 'text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded'
                }`}
              >
                {formatCurrency(pointData.diff50, { showSign: true })}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-300">시나리오 A (정률 {scenarioARatePct.toFixed(1)}%):</span>
              <span className="font-bold text-white tabular-nums">
                {formatCurrency(pointData.pay100)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-teal-300 font-semibold">시나리오 B (정률+정액):</span>
              <span className="font-bold text-white tabular-nums">
                {formatCurrency(pointData.pay50)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-700">
              <span className="text-slate-200">당해 연도 차액 (B − A):</span>
              <span className={`font-extrabold tabular-nums ${pointData.annualDiff50 >= 0 ? 'text-sky-300' : 'text-amber-300'}`}>
                {formatCurrency(pointData.annualDiff50, { showSign: true })}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
