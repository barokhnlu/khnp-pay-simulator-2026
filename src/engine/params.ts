import { CustomSimulationParams, GradeType, ScenarioId } from '../types';

export interface InternalScenarioConfig {
  id: ScenarioId;
  label: string;
  rate: number;
  /** 비교 시나리오 B 차등정액 적용 배율 (0 또는 1) */
  flatScale: number;
}

export interface UnionGradeExampleRow {
  grade: GradeType;
  skillGrade: number;
  gradeLabel: string;
  tierLabel: string;
  /** 공개 보수체계 기준 표준 호봉 구간 */
  standardStepRange: string;
  /** 구간 참고 비고 */
  stepNote: string;
  flatAmount: number;
  /** 기준 모델 구간별 환산 인상률(%) */
  announcedRatePct: number;
  /** 기준 모델 1인당 연간 추정 인상액(만원) */
  announcedAnnualIncreaseMan: number;
  /** 구간 경계 차등정액 변동 여부 */
  isInverted?: boolean;
}

// ------------------------------------------------------------------
// 2026년 임금 배분 비교 시나리오 기본 연산 파라미터 (비공식 참고 모델)
// - 시나리오 A (정률 100% 기준선): 3.3%
// - 시나리오 B (정률 1.5% + 직능등급별 차등정액):
//   · 4(을) 1~3등급: 80,000원
//   · 4(을) 4~6등급: 77,000원
//   · 4(갑) 1~2등급: 75,000원
//   · 4(갑) 3~5등급: 61,000원
// ------------------------------------------------------------------

export const BENCHMARK_GROWTH = 0.0330;    // 시나리오 A 기준 정률 인상률 (3.3%)
export const FUTURE_FLAT_RATE = 0.0300;    // 1회 적용 모드 시 익년 이후 공통 정률 (3.0%)
export const UNION_PROPOSAL_RATE = 0.0150; // 시나리오 B 기본 정률 인상률 (1.5%)

export const DEFAULT_CUSTOM_PARAMS: CustomSimulationParams = {
  scenarioARatePct: 3.3,
  scenarioBRatePct: 1.5,
  flatMode: 'tiered',
  flatScalePct: 100,
  customMonthlyFlat: 75000,
  futureFlatRatePct: 3.0,
  customBasePay: null,
  customAnnualMonths: null,
  discountRatePct: 0,
};

export const INTERNAL_SCENARIOS: Record<ScenarioId, InternalScenarioConfig> = {
  rate100: {
    id: 'rate100',
    label: '시나리오 A (정률 100% · 기준선)',
    rate: BENCHMARK_GROWTH, // 3.30%
    flatScale: 0,
  },
  rate50: {
    id: 'rate50',
    label: '시나리오 B (정률 + 차등정액)',
    rate: UNION_PROPOSAL_RATE, // 1.50%
    flatScale: 1.0,
  },
} as const;

/**
 * 공개 보수체계 기준 4직급 직능등급별 호봉 매칭 및 구간 예시 데이터 (참고용 추정 모델)
 */
export const UNION_GRADE_EXAMPLES: UnionGradeExampleRow[] = [
  { grade: '4EUL', skillGrade: 1, gradeLabel: '4(을) 1등급', tierLabel: '4(을) 1~3등급', standardStepRange: '3~4호봉', stepNote: '초임 구간 (3호봉 기준)', flatAmount: 80000, announcedRatePct: 5.0, announcedAnnualIncreaseMan: 189 },
  { grade: '4EUL', skillGrade: 2, gradeLabel: '4(을) 2등급', tierLabel: '4(을) 1~3등급', standardStepRange: '5~6호봉', stepNote: '초임 구간 (5호봉 기준)', flatAmount: 80000, announcedRatePct: 4.5, announcedAnnualIncreaseMan: 199 },
  { grade: '4EUL', skillGrade: 3, gradeLabel: '4(을) 3등급', tierLabel: '4(을) 1~3등급', standardStepRange: '7~11호봉', stepNote: '대졸(7)·군필/대학원(9호봉)', flatAmount: 80000, announcedRatePct: 4.3, announcedAnnualIncreaseMan: 203 },
  { grade: '4EUL', skillGrade: 4, gradeLabel: '4(을) 4등급', tierLabel: '4(을) 4~6등급', standardStepRange: '12~14호봉', stepNote: '주임·대리 초입', flatAmount: 77000, announcedRatePct: 3.8, announcedAnnualIncreaseMan: 210 },
  { grade: '4EUL', skillGrade: 5, gradeLabel: '4(을) 5등급', tierLabel: '4(을) 4~6등급', standardStepRange: '15~17호봉', stepNote: '7년차 대리 표준', flatAmount: 77000, announcedRatePct: 3.6, announcedAnnualIncreaseMan: 219 },
  { grade: '4EUL', skillGrade: 6, gradeLabel: '4(을) 6등급', tierLabel: '4(을) 4~6등급', standardStepRange: '18~20호봉', stepNote: '대리 후반 (21호봉 승진 가정)', flatAmount: 77000, announcedRatePct: 3.5, announcedAnnualIncreaseMan: 222 },
  { grade: '4GAP', skillGrade: 1, gradeLabel: '4(갑) 1등급', tierLabel: '4(갑) 1~2등급', standardStepRange: '21~24호봉', stepNote: '4(갑) 초임 구간', flatAmount: 75000, announcedRatePct: 3.3, announcedAnnualIncreaseMan: 230 },
  { grade: '4GAP', skillGrade: 2, gradeLabel: '4(갑) 2등급', tierLabel: '4(갑) 1~2등급', standardStepRange: '25~29호봉', stepNote: '과장 중견 구간', flatAmount: 75000, announcedRatePct: 3.1, announcedAnnualIncreaseMan: 240 },
  { grade: '4GAP', skillGrade: 3, gradeLabel: '4(갑) 3등급', tierLabel: '4(갑) 3~5등급', standardStepRange: '30~34호봉', stepNote: '차등정액 6.1만 원 구간', flatAmount: 61000, announcedRatePct: 2.7, announcedAnnualIncreaseMan: 227, isInverted: true },
  { grade: '4GAP', skillGrade: 4, gradeLabel: '4(갑) 4등급', tierLabel: '4(갑) 3~5등급', standardStepRange: '35~38호봉', stepNote: '고연차 과장 구간', flatAmount: 61000, announcedRatePct: 2.6, announcedAnnualIncreaseMan: 241 },
  { grade: '4GAP', skillGrade: 5, gradeLabel: '4(갑) 5등급', tierLabel: '4(갑) 3~5등급', standardStepRange: '39~40호봉', stepNote: '상위 등급 구간', flatAmount: 61000, announcedRatePct: 2.5, announcedAnnualIncreaseMan: 258 },
];

/**
 * 시나리오 B 기본 설정의 직급·직능등급별 월 차등정액 반환 (단위: 원)
 * - 4(을) 1~3등급: 80,000원
 * - 4(을) 4~6등급: 77,000원
 * - 4(갑) 1~2등급: 75,000원
 * - 4(갑) 3~5등급: 61,000원
 */
export function getUnionProposalFlatAmount(grade: GradeType, skillGrade: number): number {
  if (grade === '4EUL') {
    return skillGrade <= 3 ? 80000 : 77000;
  }
  // 4GAP
  return skillGrade <= 2 ? 75000 : 61000;
}

/**
 * 시나리오별 직급·직능등급 월 정액 인상분 반환 (단위: 원)
 */
export function getScenarioFlatAmount(
  scenarioId: ScenarioId,
  grade: GradeType,
  skillGrade: number
): number {
  const sc = INTERNAL_SCENARIOS[scenarioId];
  if (!sc || sc.flatScale === 0) return 0;
  return getUnionProposalFlatAmount(grade, skillGrade) * sc.flatScale;
}
