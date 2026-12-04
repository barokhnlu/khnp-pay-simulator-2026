import { describe, it, expect } from 'vitest';
import { runBenchmarkSimulation, BENCHMARK_PROFILES } from '../engine/benchmarkCalculator';

describe('참고용 시뮬레이션 엔진 검증 (benchmarkCalculator.ts)', () => {
  it('4대 표준 프로필이 올바른 직급·직능등급·호봉 구조로 정의되어 있어야 한다', () => {
    expect(BENCHMARK_PROFILES.length).toBe(4);

    const freshman = BENCHMARK_PROFILES.find((p) => p.id === 'freshman')!;
    expect(freshman.title).toBe('신입직원');
    expect(freshman.grade).toBe('4EUL');
    expect(freshman.skillGrade).toBe(3);
    expect(freshman.step).toBe(9);
    expect(freshman.entryYear).toBe(2026);

    const assistant = BENCHMARK_PROFILES.find((p) => p.id === 'assistant')!;
    expect(assistant.title).toBe('대리');
    expect(assistant.grade).toBe('4EUL');
    expect(assistant.skillGrade).toBe(5);
    expect(assistant.step).toBe(15);
    expect(assistant.entryYear).toBe(2020);

    const manager12 = BENCHMARK_PROFILES.find((p) => p.id === 'manager12')!;
    expect(manager12.title).toBe('과장 (12년차)');
    expect(manager12.grade).toBe('4GAP');
    expect(manager12.skillGrade).toBe(1);
    expect(manager12.step).toBe(21);
    expect(manager12.entryYear).toBe(2015);

    const manager20 = BENCHMARK_PROFILES.find((p) => p.id === 'manager20')!;
    expect(manager20.title).toBe('과장 (20년차)');
    expect(manager20.grade).toBe('4GAP');
    expect(manager20.skillGrade).toBe(2);
    expect(manager20.step).toBe(29);
    expect(manager20.entryYear).toBe(2007);
  });

  it('20개년 시뮬레이션 및 5/10/15/20년 마일스톤이 정상 집계되어야 한다 (once 및 annual 모드)', () => {
    const dataOnce = runBenchmarkSimulation('once');
    expect(dataOnce.simulationMode).toBe('once');
    expect(dataOnce.payScope).toBe('base17');
    expect(dataOnce.discountRatePct).toBe(0);
    expect(dataOnce.timeline.length).toBe(20);
    expect(dataOnce.timeline[0].year).toBe(2026);
    expect(dataOnce.timeline[19].year).toBe(2045);
    expect(dataOnce.milestones.length).toBe(4);

    const m5Once = dataOnce.milestones.find((m) => m.elapsedYears === 5)!;
    expect(m5Once.cumDiffs.freshman).toBeGreaterThan(0);
    expect(m5Once.cumDiffs.assistant).toBeGreaterThan(0);
    expect(m5Once.cumDiffs.manager12).toBeLessThan(0);
    expect(m5Once.cumDiffs.manager20).toBeLessThan(0);

    const dataAnnual = runBenchmarkSimulation('annual');
    expect(dataAnnual.simulationMode).toBe('annual');
    expect(dataAnnual.timeline.length).toBe(20);
    expect(dataAnnual.milestones.map((m) => m.elapsedYears)).toEqual([5, 10, 15, 20]);
    expect(dataAnnual.milestones.map((m) => m.year)).toEqual([2030, 2035, 2040, 2045]);

    const m5Annual = dataAnnual.milestones.find((m) => m.elapsedYears === 5)!;
    const m20Annual = dataAnnual.milestones.find((m) => m.elapsedYears === 20)!;
    expect(m5Annual.cumDiffs.freshman).toBeGreaterThan(0);
    expect(m20Annual.cumDiffs.manager20).toBeLessThan(m5Annual.cumDiffs.manager20);
  });

  it('만 58세 도달 구간 동결, 연 19개월 환산 비율, 할인율 적용 정합성이 검증되어야 한다', () => {
    const data17 = runBenchmarkSimulation('once', 'base17', 0);
    const m5 = data17.milestones.find((m) => m.elapsedYears === 5)!;
    const m10 = data17.milestones.find((m) => m.elapsedYears === 10)!;
    const m15 = data17.milestones.find((m) => m.elapsedYears === 15)!;
    const m20 = data17.milestones.find((m) => m.elapsedYears === 20)!;

    // 1979년생 만 58세 = 2037년 → 15년(2040)·20년(2045) 구간은 종료 상태 및 누적액 동결
    expect(m5.isRetired?.manager20).toBe(false);
    expect(m10.isRetired?.manager20).toBe(false);
    expect(m15.isRetired?.manager20).toBe(true);
    expect(m20.isRetired?.manager20).toBe(true);
    expect(m15.cumDiffs.manager20).toBe(m20.cumDiffs.manager20);

    // 19개월 환산 모델은 17개월 환산 모델보다 절대 차액이 커야 함
    const data19 = runBenchmarkSimulation('once', 'eval19', 0);
    const m20_19 = data19.milestones.find((m) => m.elapsedYears === 20)!;
    expect(Math.abs(m20_19.cumDiffs.manager12)).toBeGreaterThan(Math.abs(m20.cumDiffs.manager12));
    expect(Math.abs(m20_19.cumDiffs.manager20)).toBeGreaterThan(Math.abs(m20.cumDiffs.manager20));

    // 할인율 3% 적용 시 20년 누적 차액의 현재가치 절대값이 명목 금액보다 작아야 함
    const dataDisc = runBenchmarkSimulation('once', 'base17', 3);
    const m20Disc = dataDisc.milestones.find((m) => m.elapsedYears === 20)!;
    expect(Math.abs(m20Disc.cumDiffs.manager12)).toBeLessThan(Math.abs(m20.cumDiffs.manager12));
  });
});
