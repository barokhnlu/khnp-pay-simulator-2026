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
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 transition-all space-y-3">
      <div>
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          경과 기간별 시나리오 간 누적 차액 요약표 (5년 / 10년 / 15년 / 20년)
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          시나리오 A(정률 100% · 3.3%) 대비 시나리오 B(정률 1.5% + 등급별 차등정액) 적용 시 4대 프로필별 누적 차액 추정치입니다.
          <span className="ml-1 font-semibold text-blue-700">
            [{data.simulationMode === 'once' ? '2026년 1회 후 정률' : '매년 동일배분 가정'} · {data.payScope === 'eval19' ? '경평 포함(연 19개월)' : '기본보수(연 17개월)'} · {basisLabel}]
          </span>
        </p>
      </div>

      {/* 모바일 전용 반응형 카드 뷰 */}
      <div className="space-y-3 sm:hidden">
        {milestones.map((m) => (
          <div key={m.elapsedYears} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
              <span className="font-extrabold text-slate-900 text-sm">
                {m.elapsedYears}년 경과
              </span>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {m.year}년 시점
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {profiles.map((prof) => {
                const val = m.cumDiffs[prof.id];
                const isPos = val >= 0;
                const retired = m.isRetired?.[prof.id];
                return (
                  <div key={prof.id} className="p-2.5 bg-white rounded-lg border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px]" style={{ color: prof.color }}>
                          {prof.title}
                        </span>
                        {retired && (
                          <span className="text-[9px] bg-slate-100 text-slate-600 px-1 py-0.5 rounded font-semibold border border-slate-200">
                            만 58세 도달
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {prof.grade === '4EUL' ? '4(을)' : '4(갑)'} {prof.skillGrade}등급 · {prof.step}호봉
                      </div>
                    </div>
                    <div className={`font-extrabold tabular-nums text-sm mt-1.5 ${isPos ? 'text-blue-700' : 'text-indigo-700'}`}>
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
        <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[650px] whitespace-nowrap">
          <thead>
            <tr className="bg-slate-100/90 text-slate-700 border-b border-slate-200 font-semibold">
              <th className="py-3 px-3 sm:px-4 sticky left-0 bg-slate-100 z-10 min-w-[130px] shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">
                경과 기간 (연도)
              </th>
              {profiles.map((prof) => (
                <th
                  key={prof.id}
                  className="py-3 px-3 sm:px-4 text-right min-w-[125px] font-bold"
                  style={{ color: prof.color }}
                >
                  {prof.title}
                  <div className="text-[11px] font-normal text-slate-500">
                    {prof.grade === '4EUL' ? '4(을)' : '4(갑)'} {prof.skillGrade}등급 · {prof.step}호봉
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {milestones.map((m) => (
              <tr key={m.elapsedYears} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-3 sm:px-4 sticky left-0 bg-white z-10 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">
                  <div className="font-bold text-slate-900 tabular-nums">
                    {m.elapsedYears}년 경과
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {m.year}년 시점
                  </div>
                </td>
                {profiles.map((prof) => {
                  const val = m.cumDiffs[prof.id];
                  const isPos = val >= 0;
                  const retired = m.isRetired?.[prof.id];
                  return (
                    <td
                      key={prof.id}
                      className={`py-3 px-3 sm:px-4 text-right tabular-nums font-extrabold ${
                        isPos ? 'text-blue-700' : 'text-indigo-700'
                      }`}
                    >
                      <div>{formatCurrency(val, { showSign: true })}</div>
                      {retired && (
                        <div className="text-[10px] font-medium text-slate-500 -mt-0.5">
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
