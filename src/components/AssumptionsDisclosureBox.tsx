import React, { useState } from 'react';
import { FileSpreadsheet, ChevronDown, ChevronUp, Calculator } from 'lucide-react';
import { CustomSimulationParams, PayScope, SimulationMode } from '../types';

interface AssumptionsDisclosureBoxProps {
  simulationMode: SimulationMode;
  payScope: PayScope;
  effectiveParams?: CustomSimulationParams;
  discountRatePct?: number;
}

/**
 * 결과 그래프 바로 아래에 기본 펼침 상태로 배치되는 [계산 전제 및 유의사항] 투명 공개 박스
 * - 명목 금액 기준(할인율), 반복 가정, 제외 항목, 기초 데이터, 적용 산식을 전면에 공개
 */
export const AssumptionsDisclosureBox: React.FC<AssumptionsDisclosureBoxProps> = ({
  simulationMode,
  payScope,
  effectiveParams,
  discountRatePct,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showFormula, setShowFormula] = useState(false);

  const activeDiscount = effectiveParams?.discountRatePct ?? discountRatePct ?? 0;
  const scenarioARate = effectiveParams?.scenarioARatePct ?? 3.3;
  const scenarioBRate = effectiveParams?.scenarioBRatePct ?? 1.5;
  const futureFlatRate = effectiveParams?.futureFlatRatePct ?? 3.0;
  const annualMonths =
    effectiveParams?.customAnnualMonths && effectiveParams.customAnnualMonths >= 12
      ? effectiveParams.customAnnualMonths
      : payScope === 'eval19'
      ? 19
      : 17;

  return (
    <section
      aria-label="계산 전제 및 유의사항"
      className="bg-slate-50 rounded-2xl border border-slate-200/90 shadow-sm p-4 sm:p-5 transition-all space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-slate-200/80 text-slate-700">
            <FileSpreadsheet className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              [계산 전제 및 유의사항] — 명시된 가정 하의 수학적 연산 안내
            </h3>
            <p className="text-xs text-slate-600 font-medium mt-0.5">
              아래 전제 조건에 따라 산출된 추정치이며, 조건 변경 시 결과값이 달라집니다.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
          aria-expanded={isExpanded}
        >
          {isExpanded ? (
            <>
              <span>접기</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>펼치기</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-extrabold text-slate-900">
                1. {activeDiscount > 0 ? `현재가치 환산 적용 (연 ${activeDiscount.toFixed(1)}% 할인)` : '명목 금액 기준 (화폐의 시간가치 미반영)'}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeDiscount > 0
                  ? `사용자 설정 할인율(연 ${activeDiscount.toFixed(1)}%)을 적용해 미래 연도 추정액을 현재가치로 할인 합산한 수치입니다. 할인율 0%로 변경 시 단순 명목 금액 합산으로 전환됩니다.`
                  : '물가상승률 및 화폐의 시간가치(할인율)가 반영되지 않은 단순 명목 금액 합산입니다. 현재가치 기준 비교가 필요하면 [고급 설정 / 직접 입력]에서 할인율을 설정할 수 있습니다.'}
              </p>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-extrabold text-slate-900">
                2. 적용 방식 및 반복 가정 ({simulationMode === 'annual' ? '매년 동일 배분 가정' : '2026년 1회 후 정률 유지 가정'})
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {simulationMode === 'annual'
                  ? '선택한 배분 비율(정률/정액)이 종료 시점(만 58세)까지 매년 동일하게 적용된다는 가상 시나리오를 전제합니다. 실제 임금 배분 방식은 매년 노사 합의에 따라 달라집니다.'
                  : `2026년 1회만 비교 배분 방식을 적용하고, 2027년 이후에는 두 시나리오 모두 매년 동일 정률(${futureFlatRate.toFixed(1)}%)이 유지된다는 가상 시나리오를 전제합니다.`}
              </p>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-extrabold text-slate-900">3. 계산 제외 항목</div>
              <p className="text-xs text-slate-700 leading-relaxed">
                개인별 실제 승진·승급 시점 차이(본 모델은 4을 3년·4갑 5년 균일 가정), 각종 변동 수당(직무급·초과근무·가족수당 등), 경영평가 성과급 변동률, 소득세·지방소득세 및 4대 보험료 변화 등은 반영되지 않았습니다.
              </p>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-extrabold text-slate-900">4. 기초 데이터 (공개 자료 기반 추정 수식 모델)</div>
              <p className="text-xs text-slate-700 leading-relaxed">
                기본급·직능급·고정급 초기값은 사내 원본 급여표가 아닌, 공공기관 경영정보 공개시스템(ALIO) 공시 평균 보수 수준을 참고해 구성한 단순 선형 추정 수식(1만 원 단위 근사치, 연 {annualMonths}개월 환산)입니다. 실제 본인 기준 금액은 [고급 설정 / 직접 입력]에서 직접 입력해 비교할 수 있습니다.
              </p>
            </div>
          </div>

          {/* 적용 수학 산식 투명 공개 토글 */}
          <div className="pt-1 border-t border-slate-200/80">
            <button
              type="button"
              onClick={() => setShowFormula((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <Calculator className="w-3.5 h-3.5 text-blue-600" />
              <span>{showFormula ? '적용 수학 산식 숨기기' : '적용 수학 산식 상세 보기'}</span>
              {showFormula ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {showFormula && (
              <div className="mt-2 p-3 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600 space-y-1 font-mono leading-relaxed">
                <div>• 추정 기본급(3구간 분할 선형, 1만 원 근사): 1~8호봉 96만+s×5.5만 / 9~11호봉 166만+(s-9)×7만 / 12~40호봉 207만+(s-12)×9.1만</div>
                <div>• 월 기준임금(추정) = 추정 기본급 + 추정 직능급(등급 곡선) + 공통 고정급 추정치(103만 원)</div>
                <div>• 시나리오 A (정률 {scenarioARate.toFixed(1)}%): 월 기준임금 × (1 + {(scenarioARate / 100).toFixed(4)})</div>
                <div>• 시나리오 B (정률 {scenarioBRate.toFixed(1)}% + 정액): 월 기준임금 × (1 + {(scenarioBRate / 100).toFixed(4)}) + 월 정액</div>
                <div>• 단수 처리: 월 산출액 10원 미만 절사 → 연간 추정 보수 = 월 산출액 × {annualMonths}개월</div>
                <div>• 시나리오 간 차액 = 시나리오 B 연간 추정 보수 − 시나리오 A 연간 추정 보수{activeDiscount > 0 ? ` (÷ (1 + ${(activeDiscount / 100).toFixed(4)})^(t-1) 할인)` : ' (명목 합산)'}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
