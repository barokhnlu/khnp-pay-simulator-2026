export type GradeType = '4EUL' | '4GAP';
export type SimulationMode = 'annual' | 'once';
export type PayScope = 'base17' | 'eval19';
export type ScenarioId = 'rate100' | 'rate50';

export type FlatAmountMode = 'tiered' | 'fixed';

export interface CustomSimulationParams {
  /** 시나리오 A(정률 기준) 인상률 (%, 기본 3.3) */
  scenarioARatePct: number;
  /** 시나리오 B 정률 인상률 (%, 기본 1.5) */
  scenarioBRatePct: number;
  /** 시나리오 B 정액 적용 방식: 'tiered'(등급별 차등정액) | 'fixed'(단일 정액 직접 입력) */
  flatMode: FlatAmountMode;
  /** 등급별 차등정액 반영 비율 (%, 기본 100) */
  flatScalePct: number;
  /** 단일 월 정액 직접 입력값 (원, flatMode === 'fixed'일 때 적용, 기본 75000) */
  customMonthlyFlat: number;
  /** 1회 적용 모드 시 익년 이후 공통 정률 (%, 기본 3.0) */
  futureFlatRatePct: number;
  /** 기준 기본급 직접 입력값 (원, null/undefined면 추정 산식 적용) */
  customBasePay?: number | null;
  /** 연간 환산 개월수 직접 입력값 (null/undefined면 선택된 17 또는 19개월 적용) */
  customAnnualMonths?: number | null;
  /** 연간 할인율 / 물가상승률 (%, 기본 0 = 명목 금액 기준) */
  discountRatePct: number;
}

export interface UserSimulationInput {
  entryYear: number;
  grade: GradeType;
  /** 직능등급 (4(을): 1~6등급, 4(갑): 1~5등급). 미지정 시 호봉별 표준 매핑 자동 적용 */
  skillGrade?: number;
  step: number;
  birthYear: number;
  simulationMode: SimulationMode;
  payScope: PayScope;
  /** 사용자 직접 수정 파라미터 (선택) */
  customParams?: CustomSimulationParams;
}

export interface ScenarioPayMap {
  rate100: number;
  rate50: number;
}

export interface ScenarioDiffMap {
  rate50: number;
}

export interface YearlySimulationPoint {
  year: number;
  age: number;
  step: number;
  grade: GradeType;
  skillGrade: number;
  baseMonthly2025: number;
  /** 해당 연도 직급·직능등급에 적용되는 시나리오 B 월 정액 기준액 (단위: 원) */
  unionFlatAmount: number;
  /** 2026년 기준 현재가치 할인계수 (할인율 0%일 때 1.0) */
  discountFactor: number;
  monthlyPay: ScenarioPayMap;
  annualPay: ScenarioPayMap;
  annualDiff: ScenarioDiffMap;
  cumDiff: ScenarioDiffMap;
  /** 할인 적용 전 명목 누적 차액 (할인율 > 0%일 때 명목 대비 비교용) */
  nominalCumDiff: number;
}

export type CrossoverStatus = 'always_gain' | 'always_loss' | 'gain_then_loss' | 'loss_then_gain';

export interface ScenarioSummaryItem {
  id: ScenarioId;
  label: string;
  totalPay: number;
  totalCumDiff: number;
  crossoverAge?: number;
  crossoverYear?: number;
  crossoverStatus: CrossoverStatus;
}

export interface SimulationResult {
  input: UserSimulationInput;
  /** 실제로 계산에 반영된 파라미터(기본값 또는 사용자 수정값) */
  effectiveParams: CustomSimulationParams;
  /** 사용자가 기본 설정값을 1개 이상 수정했는지 여부 */
  isCustomized: boolean;
  refAnnual2025: number;
  serviceYears: number;
  endYear: number;
  totalYears: number;
  /** 2026년 시작 직급·직능등급·기준월봉·적용 차등정액·환산 인상률 */
  initialGrade: GradeType;
  initialSkillGrade: number;
  initialBaseMonthly2025: number;
  initialUnionFlat: number;
  initialUnionRatePct: number;
  /** 4(갑) 3등급(차등정액 6.1만원 구간) 최초 진입 시점 */
  tier4Gap3Year?: number;
  tier4Gap3Age?: number;
  /** 만 58세 시점 근속연수 및 퇴직금 추정 차액 (참고용) */
  finalServiceYears: number;
  finalDiscountFactor: number;
  estimatedSeveranceDiff: number;
  /** 할인 적용 전 명목 기준 총 누적 산출액·차액·퇴직금 (비교 참조용) */
  nominalTotalPay: ScenarioPayMap;
  nominalTotalCumDiff: number;
  nominalSeveranceDiff: number;
  timeline: YearlySimulationPoint[];
  summary: Record<ScenarioId, ScenarioSummaryItem>;
}

// ----------------------------------------------------
// 참고용 시뮬레이션 결과 (Benchmark) 관련 타입
// ----------------------------------------------------
export type BenchmarkProfileId = 'freshman' | 'assistant' | 'manager12' | 'manager20';

export interface BenchmarkProfile {
  id: BenchmarkProfileId;
  title: string;
  role: string;
  description: string;
  grade: GradeType;
  skillGrade: number;
  step: number;
  entryYear: number;
  birthYear: number;
  color: string;
}

export interface BenchmarkYearlyPoint {
  year: number;
  elapsedYears: number; // 1~20년
  cumDiffs: Record<BenchmarkProfileId, number>; // 시나리오 B vs 시나리오 A 누적 차액
  isRetired?: Partial<Record<BenchmarkProfileId, boolean>>;
}

export interface BenchmarkMilestone {
  elapsedYears: number; // 5, 10, 15, 20
  year: number; // 2030, 2035, 2040, 2045
  cumDiffs: Record<BenchmarkProfileId, number>;
  isRetired?: Partial<Record<BenchmarkProfileId, boolean>>;
}

export interface BenchmarkProfileSummary {
  profile: BenchmarkProfile;
  refAnnual2025: number;
  retirementYear?: number;
  cumDiff5: number;
  cumDiff10: number;
  cumDiff15: number;
  cumDiff20: number;
  crossoverAge?: number;
  crossoverYear?: number;
  crossoverStatus: CrossoverStatus;
}

export interface BenchmarkSimulationResult {
  simulationMode: SimulationMode;
  payScope: PayScope;
  discountRatePct: number;
  profiles: BenchmarkProfile[];
  timeline: BenchmarkYearlyPoint[];
  milestones: BenchmarkMilestone[];
  summaries: Record<BenchmarkProfileId, BenchmarkProfileSummary>;
}
