import React, { useState } from 'react';
import { BookOpen, Info, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { SimulationResult } from '../types';
import { UNION_GRADE_EXAMPLES } from '../engine/params';

interface UnionProposalExplainerProps {
  result: SimulationResult;
}

const TIER_CARDS = [
  {
    key: 'eul13',
    title: '4(을) 1~3등급',
    stepSpan: '표준 3~11호봉',
    flatText: '8.0만 원',
    flatNum: 80000,
    rateRange: '4.3% ~ 5.0%',
    note: '4(을) 저연차 표준 구간 (기본 월 정액 8.0만 원)',
    accentBg: 'bg-sky-50/70 border-sky-200',
    badgeClass: 'bg-sky-100 text-sky-800',
    match: (grade: string, sg: number) => grade === '4EUL' && sg <= 3,
  },
  {
    key: 'eul46',
    title: '4(을) 4~6등급',
    stepSpan: '표준 12~20호봉',
    flatText: '7.7만 원',
    flatNum: 77000,
    rateRange: '3.5% ~ 3.8%',
    note: '4(을) 중견 표준 구간 (기본 월 정액 7.7만 원)',
    accentBg: 'bg-teal-50/70 border-teal-200',
    badgeClass: 'bg-teal-100 text-teal-800',
    match: (grade: string, sg: number) => grade === '4EUL' && sg >= 4,
  },
  {
    key: 'gap12',
    title: '4(갑) 1~2등급',
    stepSpan: '표준 21~29호봉',
    flatText: '7.5만 원',
    flatNum: 75000,
    rateRange: '3.1% ~ 3.3%',
    note: '4(갑) 초·중반 구간 (기본 월 정액 7.5만 원)',
    accentBg: 'bg-indigo-50/70 border-indigo-200',
    badgeClass: 'bg-indigo-100 text-indigo-800',
    match: (grade: string, sg: number) => grade === '4GAP' && sg <= 2,
  },
  {
    key: 'gap35',
    title: '4(갑) 3~5등급',
    stepSpan: '표준 30~40호봉',
    flatText: '6.1만 원',
    flatNum: 61000,
    rateRange: '2.5% ~ 2.7%',
    note: '4(갑) 상위 등급 구간 (기본 월 정액 6.1만 원)',
    accentBg: 'bg-slate-100/80 border-slate-300',
    badgeClass: 'bg-slate-200 text-slate-800',
    match: (grade: string, sg: number) => grade === '4GAP' && sg >= 3,
  },
];

export const UnionProposalExplainer: React.FC<UnionProposalExplainerProps> = ({ result }) => {
  const [showFullTable, setShowFullTable] = useState(false);
  const { initialGrade, initialSkillGrade, effectiveParams, isCustomized } = result;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 transition-all space-y-5">
      {/* 섹션 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
              <BookOpen className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold text-slate-600 tracking-wide">
              비교 시나리오 기본 설정 구조 · 참고용 구간 예시
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            시나리오 B (정률 1.5% + 직능등급별 차등정액) 기본 모델 구조
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            본 계산기의 기본 비교 설정은 <strong>시나리오 A (정률 100% · 3.3%)</strong>와{' '}
            <strong>시나리오 B (정률 1.5% + 직능등급별 4단계 차등정액: 8.0만 · 7.7만 · 7.5만 · 6.1만 원)</strong>입니다.
            {isCustomized && (
              <span className="ml-1 font-semibold text-blue-700">
                (현재 상단 고급 설정의 사용자 입력값이 실제 차트·요약 계산에 적용되어 있습니다.)
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFullTable((prev) => !prev)}
          className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shrink-0"
        >
          {showFullTable ? (
            <>
              <span>구간별 예시표 접기</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>구간별 예시표 펼치기</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {/* 4단계 차등정액 구간 카드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TIER_CARDS.map((tier) => {
          const isMine = tier.match(initialGrade, initialSkillGrade);
          return (
            <div
              key={tier.key}
              className={`rounded-xl p-3.5 border transition-all space-y-1.5 ${tier.accentBg} ${
                isMine ? 'ring-2 ring-blue-600 shadow-sm' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${tier.badgeClass}`}>
                  {tier.title}
                </span>
                {isMine ? (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    선택 구간
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                    {tier.stepSpan}
                  </span>
                )}
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xs text-slate-600 font-medium">기본 정률 1.5% + 정액</span>
                <span className="text-base font-extrabold text-slate-900 tabular-nums">
                  {tier.flatText}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">참고 환산 인상률</span>
                <span className="font-bold text-slate-800 tabular-nums">{tier.rateRange}</span>
              </div>
              <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-200/70 leading-snug">
                {tier.note}
              </p>
            </div>
          );
        })}
      </div>

      {/* 구간별 참고 예시표 */}
      {showFullTable && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h4 className="text-xs sm:text-sm font-bold text-slate-800">
              4직급 직능등급별 호봉 매칭 및 기본 모델 환산 인상률 참고표
            </h4>
            <span className="text-[11px] text-slate-500">
              ※ 파란색 강조 행은 입력하신 현재 직급·직능등급입니다. (기본값 기준 참고치)
            </span>
          </div>

          {/* 모바일 전용 컴팩트 리스트 뷰 */}
          <div className="space-y-2 sm:hidden">
            {UNION_GRADE_EXAMPLES.map((row) => {
              const isMine = row.grade === initialGrade && row.skillGrade === initialSkillGrade;
              const isBelowRef = row.announcedRatePct < effectiveParams.scenarioARatePct;
              return (
                <div
                  key={row.gradeLabel}
                  className={`p-3 rounded-xl border text-xs ${
                    isMine
                      ? 'bg-blue-50/70 border-blue-400 ring-1 ring-blue-300'
                      : 'bg-slate-50/70 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-extrabold text-slate-900">{row.gradeLabel}</span>
                      <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                        ({row.standardStepRange})
                      </span>
                      {isMine && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                          선택 등급
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-extrabold tabular-nums text-sm ${
                        isBelowRef ? 'text-orange-700' : 'text-blue-700'
                      }`}
                    >
                      {row.announcedRatePct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
                    <span>정률 1.5% + 정액 {(row.flatAmount / 10000).toFixed(1)}만원 · {row.stepNote}</span>
                    <span className="font-bold text-slate-800 shrink-0 ml-2">
                      연 {row.announcedAnnualIncreaseMan}만(추정)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 태블릿·데스크톱 전용 상세 테이블 */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl hidden sm:block">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/90 text-slate-700 border-b border-slate-200 font-semibold">
                  <th className="py-2.5 px-3">직급 · 직능등급</th>
                  <th className="py-2.5 px-3">추정 표준 호봉</th>
                  <th className="py-2.5 px-3 text-center">기본 정률</th>
                  <th className="py-2.5 px-3 text-right">기본 월 정액</th>
                  <th className="py-2.5 px-3 text-right">참고 환산 인상률</th>
                  <th className="py-2.5 px-3 text-right">연간 추정 인상액</th>
                  <th className="py-2.5 px-3">기준선(3.3%) 대비 편차</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {UNION_GRADE_EXAMPLES.map((row) => {
                  const isMine = row.grade === initialGrade && row.skillGrade === initialSkillGrade;
                  const isBelowAvg = row.announcedRatePct < 3.3;
                  const diffFromAvg = (row.announcedRatePct - 3.3).toFixed(1);
                  return (
                    <tr
                      key={row.gradeLabel}
                      className={`transition-colors ${
                        isMine
                          ? 'bg-blue-50/80 font-semibold'
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                        <span>{row.gradeLabel}</span>
                        {isMine && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                            선택 등급
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-slate-800">{row.standardStepRange}</span>
                        <span className="ml-1.5 text-[11px] font-sans text-slate-500">({row.stepNote})</span>
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-700">1.5%</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                        {(row.flatAmount / 10000).toFixed(1)}만 원
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-extrabold ${
                          isBelowAvg ? 'text-orange-700' : 'text-blue-700'
                        }`}
                      >
                        {row.announcedRatePct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                        약 {row.announcedAnnualIncreaseMan}만 원
                      </td>
                      <td className="py-2.5 px-3 font-sans text-slate-700">
                        {isBelowAvg ? (
                          <span className="text-orange-800 font-semibold">
                            기준선(3.3%) 대비 {diffFromAvg}%p (정액 구간 반영)
                          </span>
                        ) : row.announcedRatePct === 3.3 ? (
                          <span className="text-slate-800 font-medium">기준선(3.3%)과 동일 (0.0%p)</span>
                        ) : (
                          <span className="text-blue-700 font-semibold">
                            기준선(3.3%) 대비 +{diffFromAvg}%p (정액 비중 반영)
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 매칭 기준 안내 */}
          <div className="p-3 bg-slate-50 border border-slate-200/90 rounded-xl flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <p>
              <strong>참고 매칭 안내:</strong> 위 표는 공개된 보수체계 기준의 표준 예시이며, 개인별 입사 경력·승진 시점에 따라 직급·직능등급·호봉 조합이 다를 수 있습니다.
              상단 입력란에서 본인의 직급·직능등급·호봉 및 <strong>[고급 설정 / 직접 입력]</strong> 변수를 직접 조정해 비교할 수 있습니다.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
