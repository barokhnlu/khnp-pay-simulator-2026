import { runSimulation } from './calculator';
import { DEFAULT_CUSTOM_PARAMS } from './params';
import {
  BenchmarkProfile,
  BenchmarkProfileId,
  BenchmarkSimulationResult,
  BenchmarkYearlyPoint,
  BenchmarkMilestone,
  BenchmarkProfileSummary,
  SimulationMode,
  PayScope,
} from '../types';

/**
 * 공개 보수체계 호봉-직능등급 표준 매핑 및 승급 가정(4을 3년·4갑 5년) 기준 4대 대표 프로필
 * (색상은 경고성 적색을 배제하고 차분한 대조 색상 계열 사용)
 */
export const BENCHMARK_PROFILES: BenchmarkProfile[] = [
  {
    id: 'freshman',
    title: '신입직원',
    role: '1년차 · 9호봉 · 4(을) 3등급',
    description: '4(을) 3등급(9호봉) 기준 출발, 21호봉 4(갑) 승진 가정 시 장기 차액 추이',
    grade: '4EUL',
    skillGrade: 3,
    step: 9,
    entryYear: 2026,
    birthYear: 1998, // 2026년 기준 만 28세 (만 58세: 2056년)
    color: '#0284C7', // 스카이 블루
  },
  {
    id: 'assistant',
    title: '대리',
    role: '7년차 · 15호봉 · 4(을) 5등급',
    description: '4(을) 5등급(15호봉) 기준 출발, 4(갑) 승진 시점 전후 시나리오 간 차액 변화',
    grade: '4EUL',
    skillGrade: 5,
    step: 15,
    entryYear: 2020,
    birthYear: 1993, // 2026년 기준 만 33세 (만 58세: 2051년)
    color: '#0D9488', // 틸 그린
  },
  {
    id: 'manager12',
    title: '과장 (12년차)',
    role: '12년차 · 21호봉 · 4(갑) 1등급',
    description: '4(갑) 1등급(21호봉) 기준 출발, 31호봉 3등급(정액 6.1만원) 구간 통과 추이',
    grade: '4GAP',
    skillGrade: 1,
    step: 21,
    entryYear: 2015,
    birthYear: 1987, // 2026년 기준 만 39세 (만 58세: 2045년, 20년차 종료)
    color: '#6366F1', // 인디고
  },
  {
    id: 'manager20',
    title: '과장 (20년차)',
    role: '20년차 · 29호봉 · 4(갑) 2등급',
    description: '4(갑) 2등급(29호봉) 기준 출발, 3등급 구간 진입 후 2037년 만 58세까지 산출',
    grade: '4GAP',
    skillGrade: 2,
    step: 29,
    entryYear: 2007,
    birthYear: 1979, // 2026년 기준 만 47세 (2037년 만 58세 도달)
    color: '#C2410C', // 딥 오렌지 (기준선과 명확히 구분되는 고대비 대조색)
  },
];

/**
 * 4대 프로필에 대해 시나리오 B(정률 1.5%+차등정액)와 시나리오 A(정률 100%, 3.3%)를 비교하는 20개년 참고 시뮬레이션
 * @param simulationMode 'once' (2026년 1회 후 정률, 기본값) 또는 'annual' (매년 동일 배분 가정)
 * @param payScope 'base17' (기본 보수 연 17개월, 기본값) 또는 'eval19' (경영평가급 포함 연 19개월 가정)
 * @param discountRatePct 연간 할인율 (%, 기본 0 = 명목 금액 기준)
 */
export function runBenchmarkSimulation(
  simulationMode: SimulationMode = 'once',
  payScope: PayScope = 'base17',
  discountRatePct = 0
): BenchmarkSimulationResult {
  const customParams =
    discountRatePct > 0
      ? { ...DEFAULT_CUSTOM_PARAMS, discountRatePct }
      : undefined;

  const simulationResults: Record<BenchmarkProfileId, ReturnType<typeof runSimulation>> = {
    freshman: runSimulation({
      entryYear: 2026,
      grade: '4EUL',
      skillGrade: 3,
      step: 9,
      birthYear: 1998,
      simulationMode,
      payScope,
      customParams,
    }),
    assistant: runSimulation({
      entryYear: 2020,
      grade: '4EUL',
      skillGrade: 5,
      step: 15,
      birthYear: 1993,
      simulationMode,
      payScope,
      customParams,
    }),
    manager12: runSimulation({
      entryYear: 2015,
      grade: '4GAP',
      skillGrade: 1,
      step: 21,
      birthYear: 1987,
      simulationMode,
      payScope,
      customParams,
    }),
    manager20: runSimulation({
      entryYear: 2007,
      grade: '4GAP',
      skillGrade: 2,
      step: 29,
      birthYear: 1979,
      simulationMode,
      payScope,
      customParams,
    }),
  };

  const timeline: BenchmarkYearlyPoint[] = [];

  // 2026년부터 20년간 (2026 ~ 2045)
  for (let t = 1; t <= 20; t++) {
    const year = 2025 + t;
    const elapsedYears = t;
    const ptIdx = t - 1;

    const cumDiffs: Record<BenchmarkProfileId, number> = {} as any;
    const isRetired: Record<BenchmarkProfileId, boolean> = {} as any;

    for (const prof of BENCHMARK_PROFILES) {
      const sim = simulationResults[prof.id];
      const retirementYear = prof.birthYear + 58;
      const retired = year > retirementYear;
      isRetired[prof.id] = retired;

      if (!retired && ptIdx < sim.timeline.length) {
        cumDiffs[prof.id] = sim.timeline[ptIdx]?.cumDiff.rate50 ?? 0;
      } else {
        const lastIdx = sim.timeline.length - 1;
        cumDiffs[prof.id] = lastIdx >= 0 ? (sim.timeline[lastIdx]?.cumDiff.rate50 ?? 0) : 0;
      }
    }

    timeline.push({
      year,
      elapsedYears,
      cumDiffs,
      isRetired,
    });
  }

  // 5년(2030), 10년(2035), 15년(2040), 20년(2045) 마일스톤 추출
  const milestones: BenchmarkMilestone[] = [5, 10, 15, 20].map((elapsed) => {
    const pt = timeline.find((p) => p.elapsedYears === elapsed)!;
    return {
      elapsedYears: elapsed,
      year: pt.year,
      cumDiffs: { ...pt.cumDiffs },
      isRetired: { ...pt.isRetired },
    };
  });

  // 프로필별 요약 통계
  const summaries: Record<BenchmarkProfileId, BenchmarkProfileSummary> = {} as any;

  for (const prof of BENCHMARK_PROFILES) {
    const simRes = simulationResults[prof.id];
    const pt5 = timeline.find((p) => p.elapsedYears === 5)!;
    const pt10 = timeline.find((p) => p.elapsedYears === 10)!;
    const pt15 = timeline.find((p) => p.elapsedYears === 15)!;
    const pt20 = timeline.find((p) => p.elapsedYears === 20)!;

    summaries[prof.id] = {
      profile: prof,
      refAnnual2025: simRes.refAnnual2025,
      retirementYear: prof.birthYear + 58,
      cumDiff5: pt5.cumDiffs[prof.id],
      cumDiff10: pt10.cumDiffs[prof.id],
      cumDiff15: pt15.cumDiffs[prof.id],
      cumDiff20: pt20.cumDiffs[prof.id],
      crossoverAge: simRes.summary.rate50.crossoverAge,
      crossoverYear: simRes.summary.rate50.crossoverYear,
      crossoverStatus: simRes.summary.rate50.crossoverStatus,
    };
  }

  return {
    simulationMode,
    payScope,
    discountRatePct,
    profiles: BENCHMARK_PROFILES,
    timeline,
    milestones,
    summaries,
  };
}
