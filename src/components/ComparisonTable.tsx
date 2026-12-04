import React from 'react';
import { YearlySimulationPoint } from '../types';
import { formatCurrency, formatElapsedYears } from '../utils/formatters';

interface ComparisonTableProps {
  timeline: YearlySimulationPoint[];
  endYear: number;
  discountRatePct?: number;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  timeline,
  endYear,
  discountRatePct = 0,
}) => {
  if (timeline.length === 0) return null;

  const basisText = discountRatePct > 0 ? `현재가치 환산(연 ${discountRatePct.toFixed(1)}% 할인)` : '명목 금액 기준';

  // 주요 구간 필터링: 첫해(1년차), 5년 단위 경과(5, 10, 15, 20, 25, 30...), 마지막 만 58세 연도
  const milestoneYears = timeline.filter((pt, idx) => {
    const isFirstYear = idx === 0;
    const isLastYear = pt.year === endYear;
    const isFiveYearStep = (idx + 1) % 5 === 0;
    return isFirstYear || isLastYear || isFiveYearStep;
  });

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 transition-all space-y-3">
      <div>
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          주요 구간별 시나리오 간 누적 차액 비교 ({basisText})
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          1년차, 5년 주기 및 만 58세 도달 시점의 적용 월 정액, 연도별 추정 차액, 시나리오 간 누적 차액(B − A)입니다.
        </p>
      </div>

      {/* 모바일 화면 전용: 반응형 카드 뷰 */}
      <div className="space-y-3 sm:hidden">
        {milestoneYears.map((pt) => {
          const isLast = pt.year === endYear;
          const gradeLabel = pt.grade === '4EUL' ? '4(을)' : '4(갑)';

          return (
            <div
              key={pt.year}
              className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                isLast
                  ? 'bg-blue-50/50 border-blue-300 ring-1 ring-blue-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900 text-sm tabular-nums">
                    {pt.year}년
                  </span>
                  <span className="text-xs font-bold text-blue-600 tabular-nums">
                    ({formatElapsedYears(pt.year)})
                  </span>
                  {isLast && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-600 text-white font-bold">
                      만 58세 종료
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  만 {pt.age}세 · {gradeLabel} {pt.skillGrade}등급 · {pt.step}호봉
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2 bg-white rounded-lg border border-slate-200/80 flex flex-col justify-between">
                  <span className="text-[11px] font-bold text-slate-500">적용 월 정액</span>
                  <span className="font-extrabold tabular-nums text-xs mt-1 text-teal-700">
                    월 {(pt.unionFlatAmount / 10000).toFixed(1)}만
                  </span>
                </div>

                <div className="p-2 bg-white rounded-lg border border-slate-200/80 flex flex-col justify-between">
                  <span className="text-[11px] font-bold text-slate-500">당해 차액</span>
                  <span
                    className={`font-extrabold tabular-nums text-xs mt-1 ${
                      pt.annualDiff.rate50 >= 0 ? 'text-blue-700' : 'text-indigo-700'
                    }`}
                  >
                    {formatCurrency(pt.annualDiff.rate50, { showSign: true })}
                  </span>
                </div>

                <div className="p-2 bg-white rounded-lg border border-slate-200/80 flex flex-col justify-between">
                  <span className="text-[11px] font-bold text-slate-700">누적 차액</span>
                  <span
                    className={`font-extrabold tabular-nums text-xs mt-1 ${
                      pt.cumDiff.rate50 >= 0 ? 'text-blue-700' : 'text-indigo-700'
                    }`}
                  >
                    {formatCurrency(pt.cumDiff.rate50, { showSign: true })}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 태블릿 및 데스크톱 전용 테이블 */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl hidden sm:block">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 font-semibold">
              <th className="py-3 px-3 sm:px-4 sticky left-0 bg-slate-100 z-10 min-w-[165px] shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">
                경과 연도 (만 나이 · 등급 · 호봉)
              </th>
              <th className="py-3 px-3 sm:px-4 text-right min-w-[125px] text-teal-900">
                시나리오 B 월 정액
              </th>
              <th className="py-3 px-3 sm:px-4 text-right min-w-[130px] text-slate-700">
                당해 연도 차액 (B − A)
              </th>
              <th className="py-3 px-3 sm:px-4 text-right min-w-[155px] text-blue-900">
                시나리오 간 누적 차액
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {milestoneYears.map((pt, idx) => {
              const isLast = pt.year === endYear;
              const gradeLabel = pt.grade === '4EUL' ? '4(을)' : '4(갑)';
              const isReducedTier = pt.grade === '4GAP' && pt.skillGrade >= 3;

              return (
                <tr
                  key={pt.year}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    isLast ? 'bg-blue-50/40 font-semibold' : idx % 2 === 1 ? 'bg-slate-50/30' : 'bg-white'
                  }`}
                >
                  <td className="py-3 px-3 sm:px-4 sticky left-0 bg-white z-10 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">
                    <div className="font-bold text-slate-900 tabular-nums">
                      {pt.year}년{' '}
                      <span className="text-blue-600 font-semibold">({formatElapsedYears(pt.year)})</span>
                      {isLast && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] bg-blue-100 text-blue-700 font-bold">
                          종료
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 font-normal tabular-nums">
                      만 {pt.age}세 · {gradeLabel} {pt.skillGrade}등급 · {pt.step}호봉
                    </div>
                  </td>

                  <td className="py-3 px-3 sm:px-4 text-right tabular-nums">
                    <span className="font-bold text-teal-800">
                      월 {(pt.unionFlatAmount / 10000).toFixed(1)}만 원
                    </span>
                    {isReducedTier && (
                      <span className="ml-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                        4갑3~5 구간
                      </span>
                    )}
                  </td>

                  <td
                    className={`py-3 px-3 sm:px-4 text-right tabular-nums font-bold ${
                      pt.annualDiff.rate50 >= 0 ? 'text-blue-700' : 'text-indigo-700'
                    }`}
                  >
                    {formatCurrency(pt.annualDiff.rate50, { showSign: true })}
                  </td>

                  <td
                    className={`py-3 px-3 sm:px-4 text-right tabular-nums font-extrabold ${
                      pt.cumDiff.rate50 >= 0 ? 'text-blue-700' : 'text-indigo-700'
                    }`}
                  >
                    {formatCurrency(pt.cumDiff.rate50, { showSign: true })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
