/**
 * 공공기관 경영정보 공개시스템(ALIO) 공시 평균 보수 수준과
 * 일반적인 공기업 호봉·직능등급 상승 추세를 참고해 구성한
 * 비공식 선형 추정 수식 모델 (1만 원 단위 근사치)
 *
 * ※ 실제 사내 원본 급여표가 아니며, 단순 시뮬레이션용 근사 산식입니다.
 * ※ 정확한 본인 기준 비교는 UI의 [고급 설정 / 직접 입력]에서 직접 입력할 수 있습니다.
 */

export const ESTIMATION_MODEL_PARAMS = {
  baseIntercept: 930_000,   // 0호봉 가상 절편 (원)
  baseStepSlope: 93_000,    // 호봉당 추정 증가분 (원)
  skill4EulStart: 250_000,  // 4(을) 1등급 추정 기준액 (원)
  skill4EulStep: 65_000,    // 4(을) 등급당 추정 증가분 (원)
  skill4GapStart: 690_000,  // 4(갑) 1등급 추정 기준액 (원)
  skill4GapStep: 120_000,   // 4(갑) 등급당 추정 증가분 (원)
  fixedAllowanceBase: 1_000_000, // 공통 고정급 추정 기준액 (원)
  roundingUnit: 10_000,     // 1만 원 단위 반올림 근사
} as const;

function roundToUnit(value: number, unit: number): number {
  return Math.round(value / unit) * unit;
}

/**
 * 호봉(1~40)에 따른 추정 기본급 산식 (1만 원 단위 근사치)
 */
export function estimateBasePay(step: number): number {
  const clamped = Math.min(40, Math.max(1, Math.round(step)));
  const raw = ESTIMATION_MODEL_PARAMS.baseIntercept + clamped * ESTIMATION_MODEL_PARAMS.baseStepSlope;
  return roundToUnit(raw, ESTIMATION_MODEL_PARAMS.roundingUnit);
}

/**
 * 직급·직능등급에 따른 추정 직능급 산식 (1만 원 단위 근사치)
 */
export function estimateSkillPayByGrade(grade: '4EUL' | '4GAP', skillGrade: number): number {
  if (grade === '4EUL') {
    const clamped = Math.min(6, Math.max(1, Math.round(skillGrade)));
    const raw =
      ESTIMATION_MODEL_PARAMS.skill4EulStart +
      (clamped - 1) * ESTIMATION_MODEL_PARAMS.skill4EulStep;
    return roundToUnit(raw, ESTIMATION_MODEL_PARAMS.roundingUnit);
  }
  const clamped = Math.min(5, Math.max(1, Math.round(skillGrade)));
  const raw =
    ESTIMATION_MODEL_PARAMS.skill4GapStart +
    (clamped - 1) * ESTIMATION_MODEL_PARAMS.skill4GapStep;
  return roundToUnit(raw, ESTIMATION_MODEL_PARAMS.roundingUnit);
}

/**
 * 선형 추정 산식으로 생성한 호봉별 추정 기본급 맵 (1~40호봉, 1만 원 단위 근사치)
 */
export const BASE_PAY_TABLE: Record<number, number> = Object.fromEntries(
  Array.from({ length: 40 }, (_, idx) => {
    const step = idx + 1;
    return [step, estimateBasePay(step)];
  })
);

/**
 * 선형 추정 산식으로 생성한 4(을) 직능등급별 추정 직능급 맵 (1~6등급, 1만 원 단위 근사치)
 */
export const SKILL_PAY_4EUL: Record<number, number> = Object.fromEntries(
  Array.from({ length: 6 }, (_, idx) => {
    const sg = idx + 1;
    return [sg, estimateSkillPayByGrade('4EUL', sg)];
  })
);

/**
 * 선형 추정 산식으로 생성한 4(갑) 직능등급별 추정 직능급 맵 (1~5등급, 1만 원 단위 근사치)
 */
export const SKILL_PAY_4GAP: Record<number, number> = Object.fromEntries(
  Array.from({ length: 5 }, (_, idx) => {
    const sg = idx + 1;
    return [sg, estimateSkillPayByGrade('4GAP', sg)];
  })
);

/** 공통 고정급 추정 기준액 (단위: 원, 1만 원 단위 근사치) */
export const CONVERSION_PAY_2025 = ESTIMATION_MODEL_PARAMS.fixedAllowanceBase;
