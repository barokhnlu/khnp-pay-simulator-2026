import {
  BASE_PAY_TABLE,
  SKILL_PAY_4EUL,
  SKILL_PAY_4GAP,
  CONVERSION_PAY_2025,
} from './constants';
import {
  INTERNAL_SCENARIOS,
  DEFAULT_CUSTOM_PARAMS,
  getUnionProposalFlatAmount,
} from './params';
import {
  CustomSimulationParams,
  GradeType,
  ScenarioId,
  SimulationResult,
  UserSimulationInput,
  YearlySimulationPoint,
  CrossoverStatus,
} from '../types';

/**
 * 공개된 공기업 보수체계 구조 및 일반적인 승진·승급 주기 가정(4을 3년·4갑 5년) 기반
 * 직급 및 호봉에 따른 참고용 직능등급 자동 매핑
 *
 * [4(을) 직급 추정 구간]
 * - 3~4호봉  : 1등급
 * - 5~6호봉  : 2등급
 * - 7~11호봉 : 3등급
 * - 12~14호봉: 4등급
 * - 15~17호봉: 5등급
 * - 18호봉~  : 6등급
 *
 * [4(갑) 직급 추정 구간]
 * - 6~24호봉 : 1등급
 * - 25~29호봉: 2등급
 * - 30~34호봉: 3등급
 * - 35~38호봉: 4등급
 * - 39~40호봉: 5등급
 */
export function getSkillGrade(grade: GradeType, step: number): number {
  if (grade === '4EUL') {
    if (step <= 4) return 1;
    if (step <= 6) return 2;
    if (step <= 11) return 3;
    if (step <= 14) return 4;
    if (step <= 17) return 5;
    return 6;
  } else {
    // 4GAP
    if (step <= 24) return 1;
    if (step <= 29) return 2;
    if (step <= 34) return 3;
    if (step <= 38) return 4;
    return 5;
  }
}

/**
 * 직급별 유효 직능등급 범위 보정 (4을: 1~6, 4갑: 1~5)
 */
export function clampSkillGrade(grade: GradeType, skillGrade: number): number {
  const maxSkill = grade === '4EUL' ? 6 : 5;
  return Math.min(maxSkill, Math.max(1, Math.round(skillGrade)));
}

/**
 * 출발 직급·직능등급으로부터 경과 연수(yearOffset)에 따른 보수적 직급·직능등급 승급 계산
 * - 4(을) 각 직능등급 체류 연수: 3년 (6등급 3년 경과 후 4(갑) 1등급 승진 — 대졸 군필 21호봉 승진 일치)
 * - 4(갑) 각 직능등급 체류 연수: 5년 (최대 5등급 유지 — 30~31호봉 전후 4(갑) 3등급 진입 일치)
 */
export function progressGradeAndSkill(
  initialGrade: GradeType,
  initialSkillGrade: number,
  yearOffset: number
): { grade: GradeType; skillGrade: number } {
  let grade: GradeType = initialGrade;
  let skillGrade = clampSkillGrade(initialGrade, initialSkillGrade);
  let remainingYears = Math.max(0, yearOffset);

  while (remainingYears > 0) {
    if (grade === '4EUL') {
      if (remainingYears >= 3) {
        remainingYears -= 3;
        if (skillGrade < 6) {
          skillGrade += 1;
        } else {
          grade = '4GAP';
          skillGrade = 1;
        }
      } else {
        break;
      }
    } else {
      if (remainingYears >= 5 && skillGrade < 5) {
        remainingYears -= 5;
        skillGrade += 1;
      } else {
        break;
      }
    }
  }

  return { grade, skillGrade };
}

/**
 * 직급 및 직능등급에 따른 직원직능급 반환
 */
export function getSkillPay(grade: GradeType, skillGrade: number): number {
  if (grade === '4EUL') {
    return SKILL_PAY_4EUL[skillGrade] ?? SKILL_PAY_4EUL[1];
  }
  return SKILL_PAY_4GAP[skillGrade] ?? SKILL_PAY_4GAP[1];
}

/**
 * 2025년 기준 월 기준임금 = 기본급 + 직능급 + 전환급
 * (skillGrade 미지정 시 getSkillGrade(grade, step) 표준 매핑 적용)
 * (참고: 2026 제도개선 직능급→전환급 월 20만원 전환은 합계 기준임금 불변)
 */
export function getBaseMonthly2025(
  grade: GradeType,
  step: number,
  explicitSkillGrade?: number
): number {
  const basePay = BASE_PAY_TABLE[step] ?? BASE_PAY_TABLE[1];
  const skillGrade = explicitSkillGrade !== undefined
    ? clampSkillGrade(grade, explicitSkillGrade)
    : getSkillGrade(grade, step);
  const skillPay = getSkillPay(grade, skillGrade);
  return basePay + skillPay + CONVERSION_PAY_2025;
}

export function resolveCustomParams(custom?: CustomSimulationParams): {
  effectiveParams: CustomSimulationParams;
  isCustomized: boolean;
} {
  const effectiveParams: CustomSimulationParams = {
    scenarioARatePct: custom?.scenarioARatePct ?? DEFAULT_CUSTOM_PARAMS.scenarioARatePct,
    scenarioBRatePct: custom?.scenarioBRatePct ?? DEFAULT_CUSTOM_PARAMS.scenarioBRatePct,
    flatMode: custom?.flatMode ?? DEFAULT_CUSTOM_PARAMS.flatMode,
    flatScalePct: custom?.flatScalePct ?? DEFAULT_CUSTOM_PARAMS.flatScalePct,
    customMonthlyFlat: custom?.customMonthlyFlat ?? DEFAULT_CUSTOM_PARAMS.customMonthlyFlat,
    futureFlatRatePct: custom?.futureFlatRatePct ?? DEFAULT_CUSTOM_PARAMS.futureFlatRatePct,
    customBasePay: custom?.customBasePay ?? null,
    customAnnualMonths: custom?.customAnnualMonths ?? null,
    discountRatePct: custom?.discountRatePct ?? DEFAULT_CUSTOM_PARAMS.discountRatePct,
  };

  const isCustomized =
    effectiveParams.scenarioARatePct !== DEFAULT_CUSTOM_PARAMS.scenarioARatePct ||
    effectiveParams.scenarioBRatePct !== DEFAULT_CUSTOM_PARAMS.scenarioBRatePct ||
    effectiveParams.flatMode !== DEFAULT_CUSTOM_PARAMS.flatMode ||
    effectiveParams.flatScalePct !== DEFAULT_CUSTOM_PARAMS.flatScalePct ||
    (effectiveParams.flatMode === 'fixed' &&
      effectiveParams.customMonthlyFlat !== DEFAULT_CUSTOM_PARAMS.customMonthlyFlat) ||
    effectiveParams.futureFlatRatePct !== DEFAULT_CUSTOM_PARAMS.futureFlatRatePct ||
    (effectiveParams.customBasePay !== null && effectiveParams.customBasePay !== undefined) ||
    (effectiveParams.customAnnualMonths !== null && effectiveParams.customAnnualMonths !== undefined) ||
    effectiveParams.discountRatePct !== DEFAULT_CUSTOM_PARAMS.discountRatePct;

  return { effectiveParams, isCustomized };
}

function getEffectiveFlatAmount(
  grade: GradeType,
  skillGrade: number,
  params: CustomSimulationParams
): number {
  if (params.flatMode === 'fixed') {
    return Math.max(0, Math.round(params.customMonthlyFlat));
  }
  const baseFlat = getUnionProposalFlatAmount(grade, skillGrade);
  if (params.flatScalePct === 100) {
    return baseFlat;
  }
  return Math.max(0, Math.round(baseFlat * (params.flatScalePct / 100)));
}

/**
 * 메인 시뮬레이션 계산 함수 (비공식 참고 모델 · 사용자 직접 변수 조정 지원)
 * - 시나리오 A (rate100): 정률 100% 기준선 (기본 3.3%)
 * - 시나리오 B (rate50): 정률 + 차등정액 (기본 정률 1.5% + 직능등급별 8.0 / 7.7 / 7.5 / 6.1만 원)
 * - 적용 방식:
 *   · once 모드: 2026년 1회 적용 후 2027년부터 매년 공통 정률(기본 3.0%) 적용
 *   · annual 모드: 매년 동일 배분 방식 누적 적용 가정
 * - 할인율(선택): 0%일 때 명목 금액 합산, 0% 초과 시 연 할인율 적용 현재가치 환산
 */
export function runSimulation(input: UserSimulationInput): SimulationResult {
  const { effectiveParams, isCustomized } = resolveCustomParams(input.customParams);
  const scenarioARate = effectiveParams.scenarioARatePct / 100;
  const scenarioBRate = effectiveParams.scenarioBRatePct / 100;
  const futureFlatRate = effectiveParams.futureFlatRatePct / 100;
  const discountRate = Math.max(0, effectiveParams.discountRatePct) / 100;

  const startYear = 2026;
  const endYear = input.birthYear + 58;
  const totalYears = endYear - startYear + 1;
  const baseMultiplier = input.payScope === 'eval19' ? 19 : 17;
  const annualMultiplier =
    effectiveParams.customAnnualMonths !== null &&
    effectiveParams.customAnnualMonths !== undefined &&
    effectiveParams.customAnnualMonths >= 12
      ? effectiveParams.customAnnualMonths
      : baseMultiplier;
  const serviceYears = startYear - input.entryYear + 1;
  const finalServiceYears = Math.max(1, endYear - input.entryYear + 1);

  // 2026년 출발 직급 및 직능등급 (명시적 선택값 우선, 미지정 시 호봉별 표준 매핑 적용)
  const initialGrade: GradeType = input.grade;
  const initialSkillGrade = input.skillGrade !== undefined
    ? clampSkillGrade(initialGrade, input.skillGrade)
    : getSkillGrade(initialGrade, input.step);

  // 사용자 직접 입력 기준 기본급이 있는 경우 표준 호봉표와의 차이를 전 기간에 평행 반영
  const standardInitialBasePay = BASE_PAY_TABLE[input.step] ?? BASE_PAY_TABLE[1];
  const basePayOffset =
    effectiveParams.customBasePay !== null &&
    effectiveParams.customBasePay !== undefined &&
    effectiveParams.customBasePay > 0
      ? effectiveParams.customBasePay - standardInitialBasePay
      : 0;

  const initialBaseMonthly2025 = Math.max(
    1,
    getBaseMonthly2025(initialGrade, input.step, initialSkillGrade) + basePayOffset
  );
  const initialUnionFlat = getEffectiveFlatAmount(initialGrade, initialSkillGrade, effectiveParams);
  const initialUnionRatePct = Number(
    (((initialBaseMonthly2025 * scenarioBRate + initialUnionFlat) / initialBaseMonthly2025) * 100).toFixed(2)
  );
  const refAnnual2025 = initialBaseMonthly2025 * annualMultiplier;

  if (totalYears <= 0) {
    return {
      input,
      effectiveParams,
      isCustomized,
      refAnnual2025,
      serviceYears,
      endYear,
      totalYears: 0,
      initialGrade,
      initialSkillGrade,
      initialBaseMonthly2025,
      initialUnionFlat,
      initialUnionRatePct,
      finalServiceYears,
      finalDiscountFactor: 1,
      estimatedSeveranceDiff: 0,
      nominalTotalPay: { rate100: 0, rate50: 0 },
      nominalTotalCumDiff: 0,
      nominalSeveranceDiff: 0,
      timeline: [],
      summary: {
        rate100: { id: 'rate100', label: INTERNAL_SCENARIOS.rate100.label, totalPay: 0, totalCumDiff: 0, crossoverStatus: 'always_gain' },
        rate50:  { id: 'rate50',  label: INTERNAL_SCENARIOS.rate50.label,  totalPay: 0, totalCumDiff: 0, crossoverStatus: 'always_gain' },
      },
    };
  }

  const timeline: YearlySimulationPoint[] = [];

  // annual 모드(매년 동일 배분 가정) 누적 계수 추적 변수
  let factor50 = 1;
  let flatMult50 = 0;

  let cumDiff50 = 0;
  let totalPay100 = 0;
  let totalPay50 = 0;
  let nominalCumDiff50 = 0;
  let nominalTotalPay100 = 0;
  let nominalTotalPay50 = 0;

  let tier4Gap3Year: number | undefined;
  let tier4Gap3Age: number | undefined;

  for (let t = 1; t <= totalYears; t++) {
    const yearOffset = t - 1;
    const year = startYear + yearOffset;
    const age = year - input.birthYear;

    // 호봉 승호 (최대 40호봉)
    const step = Math.min(40, input.step + yearOffset);

    // 출발 직급·직능등급 기반 승급 주기 반영 (4을: 3년, 4갑: 5년)
    const { grade, skillGrade } = progressGradeAndSkill(initialGrade, initialSkillGrade, yearOffset);
    const baseMonthly2025 = Math.max(1, getBaseMonthly2025(grade, step, skillGrade) + basePayOffset);
    const unionFlatAmount = getEffectiveFlatAmount(grade, skillGrade, effectiveParams);

    if (tier4Gap3Year === undefined && grade === '4GAP' && skillGrade >= 3) {
      tier4Gap3Year = year;
      tier4Gap3Age = age;
    }

    let monthly100 = 0;
    let monthly50 = 0;

    if (input.simulationMode === 'annual') {
      // 모드 1 — 매년 동일 배분 적용 가정
      const prevGrowthFactor = Math.pow(1 + scenarioARate, t - 1);
      const factor100 = Math.pow(1 + scenarioARate, t);
      monthly100 = baseMonthly2025 * factor100;

      factor50 = factor50 * (1 + scenarioBRate);
      flatMult50 = flatMult50 * (1 + scenarioBRate) + prevGrowthFactor;
      monthly50 = baseMonthly2025 * factor50 + unionFlatAmount * flatMult50;
    } else {
      // 모드 2 — 2026년 1회 적용 후 2027년부터 매년 공통 정률 유지 가정
      const futureFactor = Math.pow(1 + futureFlatRate, t - 1);
      monthly100 = baseMonthly2025 * (1 + scenarioARate) * futureFactor;
      monthly50 = (baseMonthly2025 * (1 + scenarioBRate) + unionFlatAmount) * futureFactor;
    }

    // 10원 미만 단수 절사
    const truncMonthly100 = Math.floor(monthly100 / 10) * 10;
    const truncMonthly50 = Math.floor(monthly50 / 10) * 10;

    const rawAnnualPay100 = truncMonthly100 * annualMultiplier;
    const rawAnnualPay50 = truncMonthly50 * annualMultiplier;
    const rawAnnualDiff50 = (truncMonthly50 - truncMonthly100) * annualMultiplier;

    // 할인율 적용 (2026년 기준 현재가치 환산: 0%일 때는 명목 금액 원값 그대로 사용)
    const discountFactor = discountRate > 0 ? 1 / Math.pow(1 + discountRate, yearOffset) : 1;
    const annualPay100 = discountRate > 0 ? Math.round(rawAnnualPay100 * discountFactor) : rawAnnualPay100;
    const annualPay50 = discountRate > 0 ? Math.round(rawAnnualPay50 * discountFactor) : rawAnnualPay50;
    const annualDiff50 = discountRate > 0 ? Math.round(rawAnnualDiff50 * discountFactor) : rawAnnualDiff50;

    cumDiff50 += annualDiff50;
    totalPay100 += annualPay100;
    totalPay50 += annualPay50;
    nominalCumDiff50 += rawAnnualDiff50;
    nominalTotalPay100 += rawAnnualPay100;
    nominalTotalPay50 += rawAnnualPay50;

    timeline.push({
      year,
      age,
      step,
      grade,
      skillGrade,
      baseMonthly2025,
      unionFlatAmount,
      discountFactor,
      monthlyPay: {
        rate100: truncMonthly100,
        rate50: truncMonthly50,
      },
      annualPay: {
        rate100: annualPay100,
        rate50: annualPay50,
      },
      annualDiff: {
        rate50: annualDiff50,
      },
      cumDiff: {
        rate50: cumDiff50,
      },
      nominalCumDiff: nominalCumDiff50,
    });
  }

  // 만 58세 최종 연도 월 기준임금 차액 × 평균임금 환산(17/12) × 예상 근속연수 = 퇴직금 추정 차액
  const lastPoint = timeline[timeline.length - 1];
  const lastMonthlyDiff = lastPoint ? lastPoint.monthlyPay.rate50 - lastPoint.monthlyPay.rate100 : 0;
  const finalDiscountFactor = discountRate > 0 ? 1 / Math.pow(1 + discountRate, Math.max(0, totalYears - 1)) : 1;
  const nominalSeveranceDiff = Math.round(lastMonthlyDiff * (17 / 12) * finalServiceYears);
  const estimatedSeveranceDiff =
    discountRate > 0
      ? Math.round(lastMonthlyDiff * (17 / 12) * finalServiceYears * finalDiscountFactor)
      : nominalSeveranceDiff;

  // 부호 전환 시점(Crossover) 및 요약 계산
  const summary: Record<ScenarioId, SimulationResult['summary'][ScenarioId]> = {
    rate100: {
      id: 'rate100',
      label: INTERNAL_SCENARIOS.rate100.label,
      totalPay: totalPay100,
      totalCumDiff: 0,
      crossoverStatus: 'always_gain',
    },
    rate50: calculateScenarioSummary(INTERNAL_SCENARIOS.rate50.label, totalPay50, cumDiff50, timeline),
  };

  return {
    input,
    effectiveParams,
    isCustomized,
    refAnnual2025,
    serviceYears,
    endYear,
    totalYears,
    initialGrade,
    initialSkillGrade,
    initialBaseMonthly2025,
    initialUnionFlat,
    initialUnionRatePct,
    tier4Gap3Year,
    tier4Gap3Age,
    finalServiceYears,
    finalDiscountFactor,
    estimatedSeveranceDiff,
    nominalTotalPay: {
      rate100: nominalTotalPay100,
      rate50: nominalTotalPay50,
    },
    nominalTotalCumDiff: nominalCumDiff50,
    nominalSeveranceDiff,
    timeline,
    summary,
  };
}

function calculateScenarioSummary(
  label: string,
  totalPay: number,
  totalCumDiff: number,
  timeline: YearlySimulationPoint[]
): SimulationResult['summary']['rate50'] {
  if (timeline.length === 0) {
    return {
      id: 'rate50',
      label,
      totalPay: 0,
      totalCumDiff: 0,
      crossoverStatus: 'always_gain',
    };
  }

  const firstDiff = timeline[0].cumDiff.rate50;
  let crossoverAge: number | undefined;
  let crossoverYear: number | undefined;
  let crossoverStatus: CrossoverStatus = 'always_gain';

  if (firstDiff < 0) {
    let becamePositive = false;
    for (const pt of timeline) {
      if (pt.cumDiff.rate50 > 0) {
        crossoverAge = pt.age;
        crossoverYear = pt.year;
        becamePositive = true;
        break;
      }
    }
    crossoverStatus = becamePositive ? 'loss_then_gain' : 'always_loss';
  } else {
    let becameNegative = false;
    for (const pt of timeline) {
      if (pt.cumDiff.rate50 < 0) {
        crossoverAge = pt.age;
        crossoverYear = pt.year;
        becameNegative = true;
        break;
      }
    }
    crossoverStatus = becameNegative ? 'gain_then_loss' : 'always_gain';
  }

  return {
    id: 'rate50',
    label,
    totalPay,
    totalCumDiff,
    crossoverAge,
    crossoverYear,
    crossoverStatus,
  };
}
