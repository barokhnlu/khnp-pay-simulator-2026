import React, { useState, useMemo, useId } from 'react';
import { BenchmarkSimulationResult, SimulationMode, PayScope } from '../types';
import { runBenchmarkSimulation } from '../engine/benchmarkCalculator';
import { BenchmarkChart } from './BenchmarkChart';
import { AssumptionsDisclosureBox } from './AssumptionsDisclosureBox';
import { BenchmarkMilestoneTable } from './BenchmarkMilestoneTable';
import { BenchmarkReportText } from './BenchmarkReportText';
import { PdfExportButton } from './PdfExportButton';
import { DisclaimerFooter } from './DisclaimerFooter';
import { DecimalInput } from './DecimalInput';
import { Users, ShieldCheck, CheckCircle2, SlidersHorizontal, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface BenchmarkSimulationViewProps {
  data: BenchmarkSimulationResult;
}

export const BenchmarkSimulationView: React.FC<BenchmarkSimulationViewProps> = ({ data: initialData }) => {
  const [mode, setMode] = useState<SimulationMode>(initialData.simulationMode || 'once');
  const [payScope, setPayScope] = useState<PayScope>(initialData.payScope || 'base17');
  const [discountRatePct, setDiscountRatePct] = useState<number>(initialData.discountRatePct || 0);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const discountInputId = useId();

  // 선택한 인상 모드, 연간 보수 환산 배수, 할인율에 따라 동적 재연산
  const data = useMemo(() => {
    return runBenchmarkSimulation(mode, payScope, discountRatePct);
  }, [mode, payScope, discountRatePct]);

  const { profiles, summaries } = data;
  const annualMultiplier = payScope === 'eval19' ? 19 : 17;

  const exportResult: any = {
    input: {
      entryYear: 2026,
      grade: '4EUL',
      step: 9,
      birthYear: 1998,
      simulationMode: mode,
      payScope,
      customParams: {
        discountRatePct,
      },
    },
    effectiveParams: {
      discountRatePct,
    },
    refAnnual2025: 0,
    serviceYears: 1,
    endYear: 2045,
    totalYears: 20,
    timeline: [],
    summary: {},
  };

  return (
    <div id="pdf-benchmark-area" className="space-y-5 sm:space-y-7">
      {/* 뷰 상단 배너 */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-4 sm:p-6 shadow-md border border-slate-700/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-blue-500/20 text-blue-300">
                <Users className="w-4 h-4" />
              </span>
              <span className="text-xs sm:text-sm font-semibold tracking-wide text-slate-300">
                비공식 참고용 시뮬레이션 (4대 표준 프로필 비교)
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white">
              시나리오 B (정률 + 차등정액) vs 시나리오 A (정률 100%) 20개년 비교
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              시나리오 B(정률 1.5% + 등급별 차등정액 8.0 / 7.7 / 7.5 / 6.1만 원)와 시나리오 A(정률 100% · 3.3%) 적용 시 5·10·15·20년 시나리오 간 누적 차액을 비교합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-900/60 text-blue-200 border border-blue-700/60">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
              간부:직원 배분 비율 35:65 가정
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-teal-900/60 text-teal-200 border border-teal-700/60">
              {payScope === 'eval19' ? '경평 포함 가정 (연 19개월)' : '기본 보수 (연 17개월)'}
            </span>
          </div>
        </div>
      </section>

      {/* 시뮬레이션 적용 가정, 연간 보수 환산 배수 및 고급 설정(할인율 기본 숨김) 컨트롤 */}
      <section className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* 적용 가정 선택 */}
          <div className="flex flex-col justify-between gap-2.5">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700">시뮬레이션 적용 가정</span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-100 text-blue-700">
                  {mode === 'once' ? '2026년 1회 후 정률' : '매년 동일배분 가정'}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {mode === 'once'
                  ? '2026년 1회만 비교 배분을 적용하고, 2027년부터는 동일 정률 3.0%를 유지하는 가상 시나리오입니다.'
                  : '2026년부터 매년 동일한 배분 비율이 반복 누적된다는 가상 시나리오입니다.'}
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setMode('once')}
                className={`py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                  mode === 'once'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {mode === 'once' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>1회 후 정률</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('annual')}
                className={`py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                  mode === 'annual'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {mode === 'annual' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>매년 반복 가정</span>
              </button>
            </div>
          </div>

          {/* 연간 보수 환산 배수 선택 */}
          <div className="flex flex-col justify-between gap-2.5 lg:border-l lg:border-slate-100 lg:pl-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-700">연간 보수 환산 배수</span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-teal-100 text-teal-800">
                  {payScope === 'base17' ? '기본 17개월' : '경평 포함 19개월'}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {payScope === 'base17'
                  ? '월급 12 + 기본상여 3 + 내부평가급 2 = 연 17개월분 추정 모델입니다.'
                  : '기본 17개월분 + 경영평가 성과급 2(200% 가정) = 연 19개월분 추정 모델입니다.'}
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setPayScope('base17')}
                className={`py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                  payScope === 'base17'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {payScope === 'base17' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>기본 (17개월)</span>
              </button>
              <button
                type="button"
                onClick={() => setPayScope('eval19')}
                className={`py-2 px-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${
                  payScope === 'eval19'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {payScope === 'eval19' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>경평포함 (19개월)</span>
              </button>
            </div>
          </div>
        </div>

        {/* 고급 설정 / 할인율 직접 입력 (기본 숨김 토글) */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              aria-expanded={showAdvanced}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs sm:text-sm font-bold transition-colors self-start"
            >
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              <span>고급 설정 / 직접 입력 (연간 할인율)</span>
              {discountRatePct > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold tabular-nums">
                  연 {discountRatePct.toFixed(1)}% 적용
                </span>
              )}
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>

            <p className="text-[11px] text-slate-600">
              물가상승률·할인율 반영이 필요하면 고급 설정을 열어 직접 변경해 보세요.
            </p>
          </div>

          {showAdvanced && (
            <div className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <label htmlFor={discountInputId} className="text-xs sm:text-sm font-bold text-slate-800">
                      연간 할인율 / 물가상승률 (%, 선택)
                    </label>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full tabular-nums ${
                        discountRatePct > 0
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {discountRatePct === 0 ? '0% (비적용)' : `연 ${discountRatePct.toFixed(1)}% 적용`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    0%(비적용)는 단순 합산이며, 할인율(예: 2~3%)을 입력하면 2026년 기준 현재가치로 환산합니다.
                  </p>
                </div>

                {discountRatePct > 0 && (
                  <button
                    type="button"
                    onClick={() => setDiscountRatePct(0)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 self-start sm:self-auto shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>비적용 복원</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <DecimalInput
                    id={discountInputId}
                    value={discountRatePct}
                    min={0}
                    max={15}
                    step={0.5}
                    ariaLabel="연간 할인율 / 물가상승률"
                    onChange={(val) => setDiscountRatePct(val)}
                    className="w-24 h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-xs font-bold text-slate-600">%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[0, 2, 2.5, 3].map((presetRate) => (
                    <button
                      key={presetRate}
                      type="button"
                      onClick={() => setDiscountRatePct(presetRate)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
                        discountRatePct === presetRate
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {presetRate === 0 ? '비적용' : `${presetRate}%`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4대 대표 프로필 카드 그리드 */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {profiles.map((prof) => {
          const sum = summaries[prof.id];
          const retirementYear = sum.retirementYear ?? prof.birthYear + 58;
          return (
            <div
              key={prof.id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-2.5 hover:shadow-md transition-all"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-sm whitespace-nowrap shrink-0"
                    style={{ backgroundColor: prof.color }}
                  >
                    {prof.title}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums whitespace-nowrap">
                    {prof.birthYear}년생
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 text-xs">
                  <span className="font-bold text-slate-700 tabular-nums whitespace-nowrap">
                    {prof.grade === '4EUL' ? '4(을)' : '4(갑)'} {prof.skillGrade}등급 · {prof.step}호봉
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums whitespace-nowrap text-slate-500">
                    {retirementYear}년 종료
                  </span>
                </div>
              </div>

              <div>
                <span className="text-xs font-medium text-slate-600 block">추정 월 기준임금 (참고치)</span>
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  약 {formatCurrency(sum.refAnnual2025 / annualMultiplier)}
                </span>
                <span className="text-xs text-slate-600 block mt-0.5">
                  (추정 기준 연봉 약 {formatCurrency(sum.refAnnual2025)})
                </span>
              </div>

              <div className="pt-2.5 border-t border-slate-200 text-xs text-slate-700 leading-relaxed">
                {prof.description}
              </div>
            </div>
          );
        })}
      </section>

      {/* 20개년 다중 라인 차트 (워터마크·푸터 내장) */}
      <BenchmarkChart data={data} />

      {/* 항목 2: 결과 그래프 바로 아래 [계산 전제 및 유의사항] 기본 펼침 배치 */}
      <AssumptionsDisclosureBox
        simulationMode={mode}
        payScope={payScope}
        discountRatePct={discountRatePct}
      />

      {/* 5년, 10년, 15년, 20년 요약표 */}
      <BenchmarkMilestoneTable data={data} />

      {/* 객관적 수치 해설 보고서 */}
      <BenchmarkReportText data={data} />

      {/* PDF 다운로드 컨트롤 바 */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="text-center sm:text-left">
          <span className="text-xs sm:text-sm font-bold text-slate-800 block">
            참고용 시뮬레이션 결과 PDF 저장
          </span>
          <span className="text-xs text-slate-500">
            4대 프로필 20개년 차트, 요약표, 계산 전제 및 면책 워터마크를 A4 PDF로 저장합니다.
          </span>
        </div>
        <PdfExportButton
          elementId="pdf-benchmark-area"
          result={exportResult}
          customFileName={`khnp-pay-simulator-2026_참고용_시뮬레이션_${mode === 'once' ? '2026년1회후정률' : '매년동일배분'}_${payScope === 'eval19' ? '19개월' : '17개월'}.pdf`}
        />
      </div>

      {/* 최하단 면책 배너, 오류 정정 요청 창구 및 분리된 외부 링크 */}
      <DisclaimerFooter />
    </div>
  );
};
