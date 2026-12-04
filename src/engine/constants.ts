/**
 * 공공기관 경영정보 공개시스템(ALIO) 공시 평균 보수 수준 및
 * 공개 임금 배분 설명자료의 직능등급별 인상률·연간 인상액 분포를 참고해 구성한
 * 비공식 3구간 분할 선형·곡선 추정 수식 모델 (전 구간 1만 원 단위 반올림 근사치)
 *
 * ※ 사내 원본 급여표가 아닌 단순 수학적 근사 산식입니다.
 * ※ 본인 기준 정확한 금액 비교는 UI의 [고급 설정 / 직접 입력]에서 직접 입력할 수 있습니다.
 */

export const ESTIMATION_MODEL_PARAMS = {
  // 3구간 분할 선형 기본급 추정 계수 (초임 / 진입 / 본경력)
  earlyBandIntercept: 960_000,   // 1~8호봉 가상 절편 (원)
  earlyBandSlope: 55_000,        // 1~8호봉 호봉당 증가분 (원)
  midBandStart: 1_660_000,       // 9~11호봉 시작 기준액 (원)
  midBandSlope: 70_000,          // 9~11호봉 호봉당 증가분 (원)
  careerBandStart: 2_070_000,    // 12~40호봉 시작 기준액 (원)
  careerBandSlope: 91_000,       // 12~40호봉 호봉당 증가분 (원)

  // 직능등급별 추정 직능급 곡선 계수
  skill4EulLowStart: 250_000,    // 4(을) 1~3등급 시작 (원)
  skill4EulLowStep: 55_000,      // 4(을) 1~3등급 등급당 증가분 (원)
  skill4EulHighStart: 440_000,   // 4(을) 4~6등급 시작 (원)
  skill4EulHighStep: 70_000,     // 4(을) 4~6등급 등급당 증가분 (원)

  skill4GapStart: 690_000,       // 4(갑) 1등급 시작 (원)
  skill4GapLinear: 135_000,      // 4(갑) 1차 증가 계수 (원)
  skill4GapQuad: 3_500,          // 4(갑) 상단 체감 2차 계수 (원)

  fixedAllowanceBase: 1_030_000, // 공통 고정급 추정 기준액 (원, 1만 원 단위)
  roundingUnit: 10_000,          // 1만 원 단위 반올림 근사
} as const;

function roundToUnit(value: number, unit: number): number {
  return Math.round(value / unit) * unit;
}

/**
 * 호봉(1~40)에 따른 3구간 분할 선형 추정 기본급 산식 (1만 원 단위 근사치)
 */
export function estimateBasePay(step: number): number {
  const s = Math.min(40, Math.max(1, Math.round(step)));
  let raw: number;

  if (s <= 8) {
    raw = ESTIMATION_MODEL_PARAMS.earlyBandIntercept + s * ESTIMATION_MODEL_PARAMS.earlyBandSlope;
  } else if (s <= 11) {
    raw = ESTIMATION_MODEL_PARAMS.midBandStart + (s - 9) * ESTIMATION_MODEL_PARAMS.midBandSlope;
  } else {
    raw = ESTIMATION_MODEL_PARAMS.careerBandStart + (s - 12) * ESTIMATION_MODEL_PARAMS.careerBandSlope;
  }

  return roundToUnit(raw, ESTIMATION_MODEL_PARAMS.roundingUnit);
}

/**
 * 직급·직능등급에 따른 추정 직능급 산식 (1만 원 단위 근사치)
 */
export function estimateSkillPayByGrade(grade: '4EUL' | '4GAP', skillGrade: number): number {
  if (grade === '4EUL') {
    const g = Math.min(6, Math.max(1, Math.round(skillGrade)));
    const raw =
      g <= 3
        ? ESTIMATION_MODEL_PARAMS.skill4EulLowStart + (g - 1) * ESTIMATION_MODEL_PARAMS.skill4EulLowStep
        : ESTIMATION_MODEL_PARAMS.skill4EulHighStart + (g - 4) * ESTIMATION_MODEL_PARAMS.skill4EulHighStep;
    return roundToUnit(raw, ESTIMATION_MODEL_PARAMS.roundingUnit);
  }

  const g = Math.min(5, Math.max(1, Math.round(skillGrade)));
  const d = g - 1;
  const raw =
    ESTIMATION_MODEL_PARAMS.skill4GapStart +
    d * ESTIMATION_MODEL_PARAMS.skill4GapLinear -
    d * d * ESTIMATION_MODEL_PARAMS.skill4GapQuad;
  return roundToUnit(raw, ESTIMATION_MODEL_PARAMS.roundingUnit);
}

/**
 * 3구간 분할 선형 추정 산식으로 생성한 호봉별 추정 기본급 맵 (1~40호봉, 1만 원 단위 근사치)
 */
export const BASE_PAY_TABLE: Record<number, number> = Object.fromEntries(
  Array.from({ length: 40 }, (_, idx) => {
    const step = idx + 1;
    return [step, estimateBasePay(step)];
  })
);

/**
 * 추정 산식으로 생성한 4(을) 직능등급별 추정 직능급 맵 (1~6등급, 1만 원 단위 근사치)
 */
export const SKILL_PAY_4EUL: Record<number, number> = Object.fromEntries(
  Array.from({ length: 6 }, (_, idx) => {
    const sg = idx + 1;
    return [sg, estimateSkillPayByGrade('4EUL', sg)];
  })
);

/**
 * 추정 산식으로 생성한 4(갑) 직능등급별 추정 직능급 맵 (1~5등급, 1만 원 단위 근사치)
 */
export const SKILL_PAY_4GAP: Record<number, number> = Object.fromEntries(
  Array.from({ length: 5 }, (_, idx) => {
    const sg = idx + 1;
    return [sg, estimateSkillPayByGrade('4GAP', sg)];
  })
);

/** 공통 고정급 추정 기준액 (단위: 원, 1만 원 단위 근사치) */
export const CONVERSION_PAY_2025 = ESTIMATION_MODEL_PARAMS.fixedAllowanceBase;
