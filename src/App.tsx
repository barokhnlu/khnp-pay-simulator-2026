import React, { useState, useRef } from 'react';
import { Header, MainNavTab } from './components/Header';
import { DisclaimerModal, DISCLAIMER_STORAGE_KEY } from './components/DisclaimerModal';
import { InputPanel } from './components/InputPanel';
import { ReferencePaySummary } from './components/ReferencePaySummary';
import { UnionProposalExplainer } from './components/UnionProposalExplainer';
import { ScenarioChart } from './components/ScenarioChart';
import { AssumptionsDisclosureBox } from './components/AssumptionsDisclosureBox';
import { ResultSummaryCards } from './components/ResultSummaryCards';
import { ComparisonTable } from './components/ComparisonTable';
import { PdfExportButton } from './components/PdfExportButton';
import { DisclaimerFooter } from './components/DisclaimerFooter';
import { BenchmarkSimulationView } from './components/BenchmarkSimulationView';
import { UserSimulationInput, SimulationResult } from './types';
import { runSimulation } from './engine/calculator';
import { DEFAULT_CUSTOM_PARAMS } from './engine/params';
import { runBenchmarkSimulation } from './engine/benchmarkCalculator';

const DEFAULT_INPUT: UserSimulationInput = {
  entryYear: 2020,
  grade: '4EUL',
  skillGrade: 5,
  step: 15,
  birthYear: 1993,
  simulationMode: 'once',
  payScope: 'base17',
  customParams: { ...DEFAULT_CUSTOM_PARAMS },
};

function readDisclaimerAcknowledged(): boolean {
  try {
    return window.localStorage.getItem(DISCLAIMER_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<MainNavTab>('personal');
  const [input, setInput] = useState<UserSimulationInput>(DEFAULT_INPUT);
  const [result, setResult] = useState<SimulationResult>(() => runSimulation(DEFAULT_INPUT));
  const [benchmarkData] = useState(() => runBenchmarkSimulation());
  const [showDisclaimerModal, setShowDisclaimerModal] = useState<boolean>(
    () => !readDisclaimerAcknowledged()
  );
  const resultRef = useRef<HTMLDivElement>(null);

  const handleConfirmDisclaimer = () => {
    try {
      window.localStorage.setItem(DISCLAIMER_STORAGE_KEY, 'true');
    } catch {
      // 스토리지 접근 불가 환경에서도 정상 이용 가능
    }
    setShowDisclaimerModal(false);
  };

  const handleInputChange = (newInput: UserSimulationInput) => {
    setInput(newInput);
    const endYear = newInput.birthYear + 58;
    const isValid = endYear >= 2026 && newInput.entryYear - newInput.birthYear >= 18;
    if (isValid) {
      setResult(runSimulation(newInput));
    }
  };

  const handleRunSimulation = () => {
    const newResult = runSimulation(input);
    setResult(newResult);

    setTimeout(() => {
      if (resultRef.current) {
        resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handleReset = () => {
    const resetInput: UserSimulationInput = {
      ...DEFAULT_INPUT,
      customParams: { ...DEFAULT_CUSTOM_PARAMS },
    };
    setInput(resetInput);
    setResult(runSimulation(resetInput));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* 항목 1: 최초 접속 시 1회 노출되는 비공식·면책 확인 모달 */}
      <DisclaimerModal isOpen={showDisclaimerModal} onConfirm={handleConfirmDisclaimer} />

      {/* 상단 고정 비공식 안내 배너 + 헤더 & 네비게이션 탭 */}
      <Header
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onOpenDisclaimer={() => setShowDisclaimerModal(true)}
      />

      {/* 메인 콘텐츠 컨테이너 */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-8">
        {currentTab === 'personal' ? (
          <>
            {/* 섹션 1: 개인 조건 입력 패널 (고급 설정 직접 입력 + 개인정보 미수집 안내 포함) */}
            <InputPanel
              input={input}
              onChange={handleInputChange}
              onSubmit={handleRunSimulation}
              onReset={handleReset}
            />

            {/* 결과 영역 (PDF 내보내기 캡처 대상: #pdf-export-area) */}
            {result.totalYears > 0 ? (
              <div ref={resultRef} id="pdf-export-area" className="space-y-6 sm:space-y-8 pt-2">
                {/* 결과 영역 상단 비공식 고지 스트립 (PDF 캡처에도 항상 포함) */}
                <div className="px-4 py-2.5 bg-slate-100 rounded-xl border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-600">
                  <span className="font-bold text-slate-800">
                    [비공식 참고용 계산 결과] 회사·노동조합 공식 자료가 아닌 가정 기반 추정치입니다.
                  </span>
                  <span className="tabular-nums text-slate-500">
                    시나리오 A 정률 {result.effectiveParams.scenarioARatePct.toFixed(1)}% vs 시나리오 B 정률 {result.effectiveParams.scenarioBRatePct.toFixed(1)}%+정액
                    {result.effectiveParams.discountRatePct > 0
                      ? ` · 할인율 ${result.effectiveParams.discountRatePct.toFixed(1)}%`
                      : ' · 명목 금액'}
                  </span>
                </div>

                {/* 섹션 2: 추정 기준 연봉 및 1년차 요약 */}
                <ReferencePaySummary result={result} />

                {/* 섹션 2-2: 시나리오 B 기본 구조 및 참고 예시 */}
                <UnionProposalExplainer result={result} />

                {/* 섹션 3: 시나리오 A vs 시나리오 B 그래프 (워터마크·면책 푸터 내장) */}
                <ScenarioChart
                  timeline={result.timeline}
                  simulationMode={result.input.simulationMode}
                  effectiveParams={result.effectiveParams}
                />

                {/* 항목 2: 결과 그래프 바로 아래 [계산 전제 및 유의사항] 기본 펼침 배치 */}
                <AssumptionsDisclosureBox
                  simulationMode={result.input.simulationMode}
                  payScope={result.input.payScope}
                  effectiveParams={result.effectiveParams}
                />

                {/* 섹션 4-1: 최종 결과 요약 카드 및 수치 요약 */}
                <ResultSummaryCards result={result} />

                {/* 섹션 4-2: 주요 구간별 상세 비교 테이블 */}
                <ComparisonTable
                  timeline={result.timeline}
                  endYear={result.endYear}
                  discountRatePct={result.effectiveParams.discountRatePct}
                />

                {/* PDF 다운로드 컨트롤 바 */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                  <div className="text-center sm:text-left">
                    <span className="text-xs sm:text-sm font-bold text-slate-800 block">
                      시뮬레이션 결과 PDF 보관
                    </span>
                    <span className="text-xs text-slate-500">
                      입력 조건, 그래프, 계산 전제 및 면책 워터마크·푸터가 포함된 A4 PDF 파일로 저장합니다.
                    </span>
                  </div>
                  <PdfExportButton elementId="pdf-export-area" result={result} />
                </div>

                {/* 섹션 5: 최하단 면책 배너, 정정 요청 창구 및 분리된 외부 링크 */}
                <DisclaimerFooter />
              </div>
            ) : (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500">
                만 58세를 초과하여 시뮬레이션 대상 기간이 없습니다. 출생연도를 확인해 주세요.
              </div>
            )}
          </>
        ) : (
          /* 메뉴 2: 참고용 시뮬레이션 결과 뷰 (4대 프로필) */
          <BenchmarkSimulationView data={benchmarkData} />
        )}
      </main>
    </div>
  );
};

export default App;
