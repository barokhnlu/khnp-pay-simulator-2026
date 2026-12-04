import React, { useMemo } from 'react';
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
import { BenchmarkSimulationResult } from '../types';
import { formatCurrency, formatShortCurrency, buildNiceYAxisScale, formatElapsedYears } from '../utils/formatters';

interface BenchmarkChartProps {
  data: BenchmarkSimulationResult;
}

const CustomBenchmarkYearTick: React.FC<{ x?: number; y?: number; payload?: { value: number } }> = ({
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

export const BenchmarkChart: React.FC<BenchmarkChartProps> = ({ data }) => {
  const { timeline, profiles, discountRatePct } = data;
  const isDiscounted = discountRatePct > 0;
  const watermarkFooterText = isDiscounted
    ? `※ 비공식 가정 기반 추정치 (연 ${discountRatePct.toFixed(1)}% 할인 적용 / 실제 지급액 및 노사 공식 산출과 무관)`
    : '※ 비공식 가정 기반 추정치 (화폐가치 미반영 / 실제 지급액 및 노사 공식 산출과 무관)';

  const chartData = useMemo(() => {
    return timeline.map((pt) => ({
      year: pt.year,
      elapsed: `${pt.elapsedYears}년 경과`,
      freshman: pt.cumDiffs.freshman,
      assistant: pt.cumDiffs.assistant,
      manager12: pt.cumDiffs.manager12,
      manager20: pt.cumDiffs.manager20,
    }));
  }, [timeline]);

  const yScale = useMemo(() => {
    if (chartData.length === 0) {
      return { domain: [-5000000, 5000000] as [number, number], ticks: [-5000000, 0, 5000000] };
    }
    const allValues = chartData.flatMap((d) => [d.freshman, d.assistant, d.manager12, d.manager20]);
    return buildNiceYAxisScale(Math.min(...allValues), Math.max(...allValues), true);
  }, [chartData]);

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 transition-all space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            4대 프로필 20개년 시나리오 간 {isDiscounted ? '할인' : '명목'} 누적 차액 추이 (시나리오 B − 시나리오 A)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            시나리오 A(정률 100% · 3.3%)를 기준선(0원)으로 하여, 시나리오 B(정률 1.5% + 등급별 차등정액) 적용 시 연도별 누적 차액 추정치입니다.
            <span className="ml-1 font-semibold text-blue-700">
              [{data.simulationMode === 'once' ? '2026년 1회 후 정률' : '매년 동일배분 가정'} · {data.payScope === 'eval19' ? '경평 포함(연 19개월)' : '기본보수(연 17개월)'} · {isDiscounted ? `할인율 ${discountRatePct.toFixed(1)}%` : '명목 금액'}]
            </span>
          </p>
        </div>
      </div>

      {/* 범례 (차분한 대조 색상 계열) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
        {profiles.map((prof) => (
          <div key={prof.id} className="flex items-center gap-2">
            <span
              className="w-3.5 h-1 rounded-full shrink-0"
              style={{ backgroundColor: prof.color }}
            />
            <span className="font-bold text-slate-800">{prof.title}</span>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              ({prof.grade === '4EUL' ? '4을' : '4갑'}{prof.skillGrade} · {prof.step}호봉)
            </span>
          </div>
        ))}
      </div>

      {/* 매년 동일 배분 가정 안내 */}
      {data.simulationMode === 'annual' && (
        <div className="px-3 py-2 rounded-xl bg-slate-100/90 border border-slate-200 text-[11px] sm:text-xs text-slate-700 font-medium leading-snug">
          ※ 선택한 배분 비율이 20년간 매년 동일하게 반복 적용된다는 가상 시나리오 기준 산출치입니다. (단일 연도 비교는 &lsquo;1회 후 정률&rsquo; 선택)
        </div>
      )}

      {/* Recharts 본체 + 반투명 워터마크 오버레이 */}
      <div className="relative w-full h-[320px] sm:h-[420px]" style={{ minHeight: '320px' }}>
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
        >
          <span className="text-slate-900/[0.06] font-extrabold text-base sm:text-xl tracking-wider -rotate-12 whitespace-nowrap px-4 text-center">
            비공식 참고용 시뮬레이션 · 가정 기반 추정치
          </span>
        </div>

        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={320}>
          <LineChart
            data={chartData}
            margin={{ top: 15, right: 8, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={{ stroke: '#94A3B8' }}
              tick={<CustomBenchmarkYearTick />}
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

            {/* 0원 기준선 (시나리오 A 정률 100%) */}
            <ReferenceLine y={0} stroke="#334155" strokeWidth={1.5} strokeDasharray="4 4" />

            {/* 5년, 10년, 15년, 20년 마일스톤 수직 참조선 */}
            <ReferenceLine x={2030} stroke="#94A3B8" strokeDasharray="2 2" />
            <ReferenceLine x={2035} stroke="#94A3B8" strokeDasharray="2 2" />
            <ReferenceLine x={2040} stroke="#94A3B8" strokeDasharray="2 2" />
            <ReferenceLine x={2045} stroke="#94A3B8" strokeDasharray="2 2" />

            <Tooltip content={<BenchmarkCustomTooltip />} />

            <Line
              type="monotone"
              dataKey="freshman"
              name="신입직원"
              stroke="#0284C7"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#0284C7' }}
              activeDot={{ r: 6 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="assistant"
              name="대리"
              stroke="#0D9488"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#0D9488' }}
              activeDot={{ r: 6 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="manager12"
              name="과장 (12년차)"
              stroke="#6366F1"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#6366F1' }}
              activeDot={{ r: 6 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="manager20"
              name="과장 (20년차)"
              stroke="#C2410C"
              strokeWidth={2.75}
              dot={{ r: 3.5, fill: '#C2410C' }}
              activeDot={{ r: 6.5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 항목 5: 차트 영역 내 강제 면책 푸터 */}
      <div className="pt-2.5 border-t border-slate-100 text-center">
        <p className="text-[11px] font-semibold text-slate-500 leading-snug">
          {watermarkFooterText}
        </p>
      </div>
    </section>
  );
};

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

const BenchmarkCustomTooltip: React.FC<{ active?: boolean; payload?: any[]; label?: number }> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const pointData = payload[0]?.payload;
  if (!pointData) return null;

  return (
    <div className="bg-slate-900/95 text-white p-3.5 rounded-xl shadow-xl border border-slate-700 text-xs backdrop-blur-md max-w-xs z-50">
      <div className="flex items-center justify-between gap-3 pb-2 mb-2 border-b border-slate-700">
        <span className="font-bold text-slate-200 tabular-nums">
          {label}년 ({formatElapsedYears(Number(label))})
        </span>
        <span className="px-2 py-0.5 rounded bg-blue-900/60 text-blue-300 font-bold">
          {pointData.elapsed}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-400">시나리오 A (정률 100%):</span>
          <span className="font-semibold text-slate-300">0원 (기준선)</span>
        </div>
        {payload.map((item: TooltipPayloadItem) => {
          const isPos = item.value >= 0;
          return (
            <div key={item.name} className="flex items-center justify-between gap-4">
              <span className="font-semibold flex items-center gap-1.5 text-slate-200">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                {item.name}:
              </span>
              <span
                className={`font-extrabold tabular-nums ${
                  isPos ? 'text-sky-300' : 'text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded'
                }`}
              >
                {formatCurrency(item.value, { showSign: true })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
