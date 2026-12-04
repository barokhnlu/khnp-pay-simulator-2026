import { describe, it, expect } from 'vitest';
import {
  runSimulation,
  getBaseMonthly2025,
  getSkillGrade,
  getSkillPay,
  progressGradeAndSkill,
} from '../engine/calculator';
import {
  BASE_PAY_TABLE,
  SKILL_PAY_4EUL,
  SKILL_PAY_4GAP,
  CONVERSION_PAY_2025,
  estimateBasePay,
  estimateSkillPayByGrade,
} from '../engine/constants';
import { UNION_GRADE_EXAMPLES, getUnionProposalFlatAmount } from '../engine/params';
import { UserSimulationInput } from '../types';

describe('공개 자료 기반 선형 추정 모델 및 시뮬레이션 엔진 검증 (calculator.ts)', () => {
  it('ALIO 기반 선형 추정 수식이 전 호봉(1~40) 및 전 직능등급에서 1만 원 단위 단조 증가해야 한다', () => {
    for (let step = 1; step <= 40; step++) {
      const pay = BASE_PAY_TABLE[step];
      expect(pay).toBe(estimateBasePay(step));
      expect(pay % 10000).toBe(0);
      if (step > 1) {
        expect(pay).toBeGreaterThan(BASE_PAY_TABLE[step - 1]);
      }
    }

    for (let sg = 1; sg <= 6; sg++) {
      expect(SKILL_PAY_4EUL[sg]).toBe(estimateSkillPayByGrade('4EUL', sg));
      expect(SKILL_PAY_4EUL[sg] % 10000).toBe(0);
    }

    for (let sg = 1; sg <= 5; sg++) {
      expect(SKILL_PAY_4GAP[sg]).toBe(estimateSkillPayByGrade('4GAP', sg));
      expect(SKILL_PAY_4GAP[sg] % 10000).toBe(0);
    }

    expect(CONVERSION_PAY_2025).toBe(1_000_000);
    expect(CONVERSION_PAY_2025 % 10000).toBe(0);
  });

  it('직급·호봉별 표준 직능등급 자동 매핑 및 월 추정 기준임금 산출 검증', () => {
    expect(getSkillGrade('4EUL', 3)).toBe(1);
    expect(getSkillGrade('4EUL', 5)).toBe(2);
    expect(getSkillGrade('4EUL', 7)).toBe(3);
    expect(getSkillGrade('4EUL', 9)).toBe(3);
    expect(getSkillGrade('4EUL', 12)).toBe(4);
    expect(getSkillGrade('4EUL', 15)).toBe(5);
    expect(getSkillGrade('4EUL', 18)).toBe(6);

    expect(getSkillGrade('4GAP', 21)).toBe(1);
    expect(getSkillGrade('4GAP', 24)).toBe(1);
    expect(getSkillGrade('4GAP', 25)).toBe(2);
    expect(getSkillGrade('4GAP', 29)).toBe(2);
    expect(getSkillGrade('4GAP', 30)).toBe(3);
    expect(getSkillGrade('4GAP', 35)).toBe(4);
    expect(getSkillGrade('4GAP', 39)).toBe(5);

    expect(getBaseMonthly2025('4EUL', 9)).toBe(
      estimateBasePay(9) + getSkillPay('4EUL', 3) + CONVERSION_PAY_2025
    );
    expect(getBaseMonthly2025('4EUL', 15)).toBe(
      estimateBasePay(15) + getSkillPay('4EUL', 5) + CONVERSION_PAY_2025
    );
    expect(getBaseMonthly2025('4GAP', 24)).toBe(
      estimateBasePay(24) + getSkillPay('4GAP', 1) + CONVERSION_PAY_2025
    );
  });

  it('모델 승급 주기 가정 검증 (4을 3년 주기 → 4갑 1등급, 4갑 5년 주기)', () => {
    expect(progressGradeAndSkill('4EUL', 3, 0)).toEqual({ grade: '4EUL', skillGrade: 3 });
    expect(progressGradeAndSkill('4EUL', 3, 3)).toEqual({ grade: '4EUL', skillGrade: 4 });
    expect(progressGradeAndSkill('4EUL', 3, 6)).toEqual({ grade: '4EUL', skillGrade: 5 });
    expect(progressGradeAndSkill('4EUL', 3, 9)).toEqual({ grade: '4EUL', skillGrade: 6 });
    expect(progressGradeAndSkill('4EUL', 3, 12)).toEqual({ grade: '4GAP', skillGrade: 1 });
    expect(progressGradeAndSkill('4EUL', 3, 17)).toEqual({ grade: '4GAP', skillGrade: 2 });
    expect(progressGradeAndSkill('4EUL', 3, 22)).toEqual({ grade: '4GAP', skillGrade: 3 });
  });

  it('시나리오 B 기본 설정 4단계 차등정액 및 11개 직능등급 구간 예시 검증', () => {
    expect(UNION_GRADE_EXAMPLES.length).toBe(11);
    expect(getUnionProposalFlatAmount('4EUL', 1)).toBe(80000);
    expect(getUnionProposalFlatAmount('4EUL', 3)).toBe(80000);
    expect(getUnionProposalFlatAmount('4EUL', 4)).toBe(77000);
    expect(getUnionProposalFlatAmount('4EUL', 6)).toBe(77000);
    expect(getUnionProposalFlatAmount('4GAP', 1)).toBe(75000);
    expect(getUnionProposalFlatAmount('4GAP', 2)).toBe(75000);
    expect(getUnionProposalFlatAmount('4GAP', 3)).toBe(61000);
    expect(getUnionProposalFlatAmount('4GAP', 5)).toBe(61000);
  });

  it('테스트 케이스 1: 2026년 입사, 4(을) 3등급, 9호봉, 1998년생 -> 만 58세(2056년)까지 31년 시뮬레이션 및 부호 전환 확인', () => {
    const input: UserSimulationInput = {
      entryYear: 2026,
      grade: '4EUL',
      skillGrade: 3,
      step: 9,
      birthYear: 1998,
      simulationMode: 'once',
      payScope: 'eval19',
    };

    const result = runSimulation(input);

    expect(result.endYear).toBe(2056);
    expect(result.totalYears).toBe(31);
    expect(result.serviceYears).toBe(1);
    expect(result.initialSkillGrade).toBe(3);
    expect(result.initialUnionFlat).toBe(80000);

    expect(result.timeline[0].year).toBe(2026);
    expect(result.timeline[0].grade).toBe('4EUL');
    expect(result.timeline[0].skillGrade).toBe(3);
    expect(result.timeline[0].cumDiff.rate50).toBeGreaterThan(0);

    expect(result.timeline[12].grade).toBe('4GAP');
    expect(result.timeline[12].skillGrade).toBe(1);
    expect(result.tier4Gap3Year).toBe(2048);

    expect(result.summary.rate50.crossoverStatus).toBe('gain_then_loss');
    expect(result.summary.rate50.crossoverYear).toBeGreaterThan(2035);
    expect(result.summary.rate50.crossoverYear).toBeLessThan(2056);
  });

  it('테스트 케이스 2: 2015년 입사, 4(갑) 1등급, 21호봉, 1986년생 -> 전 구간 음(-)의 차액 및 4(갑) 3등급 진입 시점 확인', () => {
    const input: UserSimulationInput = {
      entryYear: 2015,
      grade: '4GAP',
      skillGrade: 1,
      step: 21,
      birthYear: 1986,
      simulationMode: 'once',
      payScope: 'base17',
    };

    const result = runSimulation(input);

    expect(result.endYear).toBe(2044);
    expect(result.totalYears).toBe(19);
    expect(result.initialUnionFlat).toBe(75000);
    expect(result.tier4Gap3Year).toBe(2036);
    expect(result.timeline[0].cumDiff.rate50).toBeLessThan(0);
    expect(result.summary.rate50.crossoverStatus).toBe('always_loss');
  });

  it('테스트 케이스 3: 1967년생 입력 시 만 58세 초과 예외 처리 (기간 0년)', () => {
    const input: UserSimulationInput = {
      entryYear: 1995,
      grade: '4GAP',
      step: 30,
      birthYear: 1967,
      simulationMode: 'annual',
      payScope: 'base17',
    };

    const result = runSimulation(input);

    expect(result.endYear).toBe(2025);
    expect(result.totalYears).toBe(0);
    expect(result.timeline.length).toBe(0);
  });

  it('테스트 케이스 4: 기본 프로필(2020년 입사, 4(을) 5등급, 15호봉, 1993년생) 10원 미만 절사 및 승급 추이 검증', () => {
    const input: UserSimulationInput = {
      entryYear: 2020,
      grade: '4EUL',
      skillGrade: 5,
      step: 15,
      birthYear: 1993,
      simulationMode: 'once',
      payScope: 'base17',
    };

    const result = runSimulation(input);

    expect(result.endYear).toBe(2051);
    expect(result.totalYears).toBe(26);
    expect(result.serviceYears).toBe(7);
    expect(result.initialSkillGrade).toBe(5);
    expect(result.initialUnionFlat).toBe(77000);
    expect(result.timeline[0].monthlyPay.rate100 % 10).toBe(0);
    expect(result.timeline[0].monthlyPay.rate50 % 10).toBe(0);
    expect(result.timeline[0].grade).toBe('4EUL');
    expect(result.timeline[6].grade).toBe('4GAP');
    expect(result.tier4Gap3Year).toBe(2042);
    expect(result.estimatedSeveranceDiff).toBeLessThan(0);
  });

  it('테스트 케이스 5: 사용자 직접 수정 변수(인상률·단일 정액·기준 기본급·할인율) 연산 검증', () => {
    const baseInput: UserSimulationInput = {
      entryYear: 2020,
      grade: '4EUL',
      skillGrade: 5,
      step: 15,
      birthYear: 1993,
      simulationMode: 'once',
      payScope: 'base17',
    };

    const nominal = runSimulation(baseInput);
    expect(nominal.isCustomized).toBe(false);

    // 1) 할인율 3.0% 적용 시 미래 금액의 현재가치 절대값이 명목 금액보다 작아져야 함
    const discounted = runSimulation({
      ...baseInput,
      customParams: {
        scenarioARatePct: 3.3,
        scenarioBRatePct: 1.5,
        flatMode: 'tiered',
        flatScalePct: 100,
        customMonthlyFlat: 75000,
        futureFlatRatePct: 3.0,
        customBasePay: null,
        discountRatePct: 3.0,
      },
    });
    expect(discounted.isCustomized).toBe(true);
    expect(discounted.summary.rate100.totalPay).toBeLessThan(nominal.summary.rate100.totalPay);
    expect(Math.abs(discounted.summary.rate50.totalCumDiff)).toBeLessThan(
      Math.abs(nominal.summary.rate50.totalCumDiff)
    );

    // 2) 시나리오 A와 B를 동일한 정률(3.0%), 정액 0원으로 설정하면 누적 차액이 정확히 0원이어야 함
    const identical = runSimulation({
      ...baseInput,
      customParams: {
        scenarioARatePct: 3.0,
        scenarioBRatePct: 3.0,
        flatMode: 'fixed',
        flatScalePct: 100,
        customMonthlyFlat: 0,
        futureFlatRatePct: 3.0,
        customBasePay: 3000000,
        discountRatePct: 0,
      },
    });
    expect(identical.initialBaseMonthly2025).toBe(
      3000000 + getSkillPay('4EUL', 5) + CONVERSION_PAY_2025
    );
    expect(identical.summary.rate50.totalCumDiff).toBe(0);
    expect(identical.estimatedSeveranceDiff).toBe(0);
  });
});
