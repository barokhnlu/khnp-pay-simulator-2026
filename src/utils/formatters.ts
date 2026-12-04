/**
 * 2025년 현재 기준 경과 연수 표기 (2026년 = +1년, 2033년 = +8년, 2045년 = +20년)
 */
export function formatElapsedYears(year: number): string {
  const diff = year - 2025;
  return diff >= 0 ? `+${diff}년` : `${diff}년`;
}

/**
 * 숫자를 3자리마다 콤마를 찍는 문자열로 변환합니다.
 */
export function formatNumber(num: number): string {
  return Math.round(num).toLocaleString('ko-KR');
}

/**
 * 금액을 만 원 및 억 원 단위로 읽기 쉽게 포맷팅합니다.
 * 예: 78420000 -> 7,842만 원
 * 예: 125000000 -> 1억 2,500만 원
 */
export function formatCurrency(amount: number, options?: { showSign?: boolean }): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const abs = Math.abs(rounded);
  const sign = options?.showSign ? (isNegative ? '-' : '+') : (isNegative ? '-' : '');

  if (abs === 0) {
    return '0원';
  }

  if (abs < 10000) {
    return `${sign}${abs.toLocaleString('ko-KR')}원`;
  }

  const totalMan = Math.round(abs / 10000);
  const eok = Math.floor(totalMan / 10000);
  const man = totalMan % 10000;

  if (eok > 0) {
    if (man > 0) {
      return `${sign}${eok}억 ${man.toLocaleString('ko-KR')}만 원`;
    }
    return `${sign}${eok}억 원`;
  }

  return `${sign}${man.toLocaleString('ko-KR')}만 원`;
}

/**
 * 차트 Y축 및 컴팩트 배지용 축약 포맷팅
 * 예: 5000000 -> +500만 (showSign: false면 500만)
 * 예: -100000000 -> -1억, -120000000 -> -1.2억
 */
export function formatShortCurrency(
  amount: number,
  options?: { showSign?: boolean }
): string {
  const rounded = Math.round(amount);
  if (rounded === 0) return '0원';

  const showSign = options?.showSign ?? true;
  const sign = rounded < 0 ? '-' : showSign ? '+' : '';
  const abs = Math.abs(rounded);

  if (abs >= 100000000) {
    const eokVal = (abs / 100000000).toFixed(1).replace(/\.0$/, '');
    return `${sign}${eokVal}억`;
  }

  if (abs >= 10000) {
    const manVal = Math.round(abs / 10000);
    return `${sign}${manVal.toLocaleString('ko-KR')}만`;
  }

  return `${sign}${abs.toLocaleString('ko-KR')}원`;
}

/**
 * 한국 원화 단위(만/억)에 맞춰 깔끔한 Y축 도메인과 눈금(ticks)을 계산합니다.
 * 예: 0, -1억, -2억, -3억 ... / +500만, 0원, -500만, -1,000만 ...
 */
const NICE_KRW_STEPS = [
  500000,      // 50만
  1000000,     // 100만
  2000000,     // 200만
  5000000,     // 500만
  10000000,    // 1,000만
  20000000,    // 2,000만
  25000000,    // 2,500만
  50000000,    // 5,000만
  100000000,   // 1억
  200000000,   // 2억
  250000000,   // 2.5억
  500000000,   // 5억
  1000000000,  // 10억
];

export function buildNiceYAxisScale(
  rawMin: number,
  rawMax: number,
  includeZero = true
): { domain: [number, number]; ticks: number[] } {
  const minVal = includeZero ? Math.min(0, rawMin) : rawMin;
  const maxVal = includeZero ? Math.max(0, rawMax) : rawMax;
  const span = maxVal - minVal;

  if (span === 0) {
    const fallbackStep = includeZero ? 1000000 : 5000000;
    const base = Math.round(minVal / fallbackStep) * fallbackStep;
    const low = base - fallbackStep * 2;
    const high = base + fallbackStep * 2;
    return {
      domain: [low, high],
      ticks: [low, base - fallbackStep, base, base + fallbackStep, high],
    };
  }

  let chosenStep = NICE_KRW_STEPS[NICE_KRW_STEPS.length - 1];
  for (const step of NICE_KRW_STEPS) {
    const niceMin = Math.floor(minVal / step) * step;
    const niceMax = Math.ceil(maxVal / step) * step;
    const intervals = Math.round((niceMax - niceMin) / step);
    if (intervals <= 6) {
      chosenStep = step;
      break;
    }
  }

  const niceMin = Math.floor(minVal / chosenStep) * chosenStep;
  const niceMax = Math.ceil(maxVal / chosenStep) * chosenStep;
  const count = Math.round((niceMax - niceMin) / chosenStep);
  const ticks: number[] = [];
  for (let i = 0; i <= count; i++) {
    ticks.push(niceMin + i * chosenStep);
  }

  return {
    domain: [niceMin, niceMax],
    ticks,
  };
}
