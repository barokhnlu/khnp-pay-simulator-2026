import React from 'react';
import { BenchmarkSimulationResult } from '../types';
import { formatCurrency } from '../utils/formatters';

interface BenchmarkMilestoneTableProps {
  data: BenchmarkSimulationResult;
}

export const BenchmarkMilestoneTable: React.FC<BenchmarkMilestoneTableProps> = ({ data }) => {
  const { milestones, profiles, discountRatePct } = data;
  const basisLabel = discountRatePct > 0 ? `할인율 ${discountRatePct.toFixed(1)}% 적용` : '명목 금액 기준';

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 transition-all space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
            경과 기간별 시나리오 간 누적 차액 요약표 (5년 / 10년 / 15년 / 20년)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            시나리오 A(정률 100% · 3.3%) 대비 시나리오 B(정률 1.5% + 등급별 차등정액) 적용 시 4대 프로필별 누적 차액 추정치입니다.
            <span className="ml-1 font-bold text-blue-700">
              [{data.simulationMode === 'once' ? '2026년 1회 후 정률' : '매년 동일배분 가정'} · {data.payScope === 'eval19' ? '경평 포함(연 19개월)' : '기본보수(연 17개월)'} · {basisLabel}]
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold shrink-0">
          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">+ 양의 차액</span>
          <span className="px-2 py-0.5 rounded-md bg-orange-50 text-orange-800 border border-orange-200">− 음의 차액</span>
        </div>
      </div>

      {/* 모바일 전용 반응형 카드 뷰 */}
      <div className="space-y-3 sm:hidden">
        {milestones.map((m) => (
          <div key={m.elapsedYears} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
              <span className="font-extrabold text-slate-900 text-sm">
                {m.elapsedYears}년 경과
              </span>
              <span className="text-xs font-bold text-slate-600 tabular-nums">
                {m.year}년 시점
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {profiles.map((prof) => {
                const val = m.cumDiffs[prof.id];
                const isNeg = val < 0;
                const retired = m.isRetired?.[prof.id];
                return (
                  <div
                    key={prof.id}
                    className={`p-2.5 rounded-lg border flex flex-col justify-between ${
                      isNeg ? 'bg-orange-50/70 border-orange-200' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-extrabold text-xs" style={{ color: prof.color }}>
                          {prof.title}
                        </span>
                        {retired && (
                          <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">
                            만 58세
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-600 font-medium mt-0.5">
                        {prof.grade === '4EUL' ? '4(을)' : '4(갑)'} {prof.skillGrade}등급 · {prof.step}호봉
                      </div>
                    </div>
                    <div
                      className={`font-extrabold tabular-nums text-base mt-2 ${
                        isNeg ? 'text-orange-800' : 'text-blue-700'
                      }`}
                    >
                      {formatCurrency(val, { showSign: true })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 태블릿 및 데스크톱 전용 테이블 */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl hidden sm:block">
        <table className="w-full text-left border-collapse text-sm min-w-[650px] whitespace-nowrap">
          <thead>
            <tr className="bg-slate-100 text-slate-800 border-b border-slate-300 font-bold">
              <th className="py-3.5 px-4 sticky left-0 bg-slate-100 z-10 min-w-[135px] shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">
                경과 기간 (연도)
              </th>
              {profiles.map((prof) => (
                <th
                  key={prof.id}
                  className="py-3.5 px-4 text-right min-w-[135px] font-extrabold"
                  style={{ color: prof.color }}
                >
                  {prof.title}
                  <div className="text-xs font-medium text-slate-600 mt-0.5">
                    {prof.grade === '4EUL' ? '4(을)' : '4(갑)'} {prof.skillGrade}등급 · {prof.step}호봉
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80">
            {milestones.map((m) => (
              <tr key={m.elapsedYears} className="hover:bg-slate-50 transition-colors">
                <td className="py-3.5 px-4 sticky left-0 bg-white z-10 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">
                  <div className="font-extrabold text-slate-900 tabular-nums">
                    {m.elapsedYears}년 경과
                  </div>
                  <div className="text-xs text-slate-600 font-medium tabular-nums">
                    {m.year}년 시점
                  </div>
                </td>
                {profiles.map((prof) => {
                  const val = m.cumDiffs[prof.id];
                  const isNeg = val < 0;
                  const retired = m.isRetired?.[prof.id];
                  return (
                    <td key={prof.id} className="py-3.5 px-4 text-right tabular-nums">
                      <span
                        className={`inline-block font-extrabold text-[15px] px-2.5 py-1 rounded-lg ${
                          isNeg
                            ? 'bg-orange-100/80 text-orange-800 border border-orange-200'
                            : 'bg-blue-50 text-blue-800 border border-blue-200/70'
                        }`}
                      >
                        {formatCurrency(val, { showSign: true })}
                      </span>
                      {retired && (
                        <div className="text-[11px] font-semibold text-slate-600 mt-1">
                          (만 58세 도달)
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
