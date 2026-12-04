import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';
import { DISCLAIMER_STORAGE_KEY } from '../components/DisclaimerModal';
import { runSimulation } from '../engine/calculator';
import { DEFAULT_CUSTOM_PARAMS } from '../engine/params';
import { UserSimulationInput } from '../types';

describe('연간 할인율 / 물가상승률 (현재가치 환산) 정밀 검증 (discountRate.test.tsx)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(DISCLAIMER_STORAGE_KEY, 'true');
  });

  it('수학적 검증: 연 2.0% 할인율 적용 시 매년 할인계수 1/(1.02)^(t-1)과 퇴직금 현재가치가 정확히 일치해야 한다', () => {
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
    const pv2 = runSimulation({
      ...baseInput,
      customParams: { ...DEFAULT_CUSTOM_PARAMS, discountRatePct: 2 },
    });
    const pv3 = runSimulation({
      ...baseInput,
      customParams: { ...DEFAULT_CUSTOM_PARAMS, discountRatePct: 3 },
    });

    // 1) 1년차(2026년, t=1, offset=0): 할인계수 1.0000
    expect(pv2.timeline[0].discountFactor).toBe(1);
    expect(pv2.timeline[0].annualPay.rate100).toBe(nominal.timeline[0].annualPay.rate100);
    expect(pv2.timeline[0].annualDiff.rate50).toBe(nominal.timeline[0].annualDiff.rate50);

    // 2) 모든 연도(t=1..26)에서 1/(1.02)^(t-1) 정밀 확인
    pv2.timeline.forEach((pt, idx) => {
      const expectedFactor = 1 / Math.pow(1.02, idx);
      expect(pt.discountFactor).toBeCloseTo(expectedFactor, 10);
      expect(pt.annualPay.rate100).toBe(Math.round(nominal.timeline[idx].annualPay.rate100 * expectedFactor));
      expect(pt.annualPay.rate50).toBe(Math.round(nominal.timeline[idx].annualPay.rate50 * expectedFactor));
      expect(pt.annualDiff.rate50).toBe(Math.round(nominal.timeline[idx].annualDiff.rate50 * expectedFactor));
      expect(pt.nominalCumDiff).toBe(nominal.timeline[idx].cumDiff.rate50);
    });

    // 3) 명목 메타데이터 일치 및 할인율 상승(0% -> 2% -> 3%)에 따른 현재가치 단조 감소 검증
    expect(pv2.nominalTotalCumDiff).toBe(nominal.summary.rate50.totalCumDiff);
    expect(pv2.nominalTotalPay.rate100).toBe(nominal.summary.rate100.totalPay);
    expect(pv2.nominalSeveranceDiff).toBe(nominal.estimatedSeveranceDiff);

    expect(pv2.summary.rate100.totalPay).toBeLessThan(nominal.summary.rate100.totalPay);
    expect(pv3.summary.rate100.totalPay).toBeLessThan(pv2.summary.rate100.totalPay);
    expect(Math.abs(pv2.summary.rate50.totalCumDiff)).toBeLessThan(Math.abs(nominal.summary.rate50.totalCumDiff));
    expect(Math.abs(pv3.summary.rate50.totalCumDiff)).toBeLessThan(Math.abs(pv2.summary.rate50.totalCumDiff));

    // 4) 최종 퇴직금 현재가치 산식 정확성 검증 (26년차 offset=25 -> 1/1.02^25)
    const lastPt = pv2.timeline[pv2.timeline.length - 1];
    const lastMonthlyDiff = lastPt.monthlyPay.rate50 - lastPt.monthlyPay.rate100;
    const expectedFinalDf = 1 / Math.pow(1.02, pv2.totalYears - 1);
    expect(pv2.finalDiscountFactor).toBeCloseTo(expectedFinalDf, 10);
    expect(pv2.estimatedSeveranceDiff).toBe(
      Math.round(lastMonthlyDiff * (17 / 12) * pv2.finalServiceYears * expectedFinalDf)
    );
  });

  it('UI 통합 검증 (개인 조건별 탭): 0을 백스페이스로 지우고 2 입력 및 2% 버튼 클릭 시 모든 결과 영역이 즉시 현재가치로 갱신되어야 한다', () => {
    render(<App />);

    // 기본값(0% 명목): -1,994만 원 확인
    expect(screen.getAllByText('-1,994만 원').length).toBeGreaterThan(0);

    // 기본 상태에서 구간별 예시표는 접혀 있어야 함
    expect(screen.getByRole('button', { name: /구간별 예시표 펼치기/i })).toBeInTheDocument();

    // 고급 설정 열기
    fireEvent.click(screen.getByRole('button', { name: /고급 설정 \/ 직접 입력/i }));
    expect(screen.getByText('0% (비적용)')).toBeInTheDocument();

    // 1) 직접 타이핑 테스트: 0 -> ''(삭제) -> '2' 입력
    const discountInput = screen.getByLabelText(/연간 할인율 \/ 물가상승률/i) as HTMLInputElement;
    expect(discountInput.value).toBe('0');

    fireEvent.focus(discountInput);
    fireEvent.change(discountInput, { target: { value: '' } });
    expect(discountInput.value).toBe('');

    fireEvent.change(discountInput, { target: { value: '2' } });
    fireEvent.blur(discountInput);
    expect(discountInput.value).toBe('2');

    // 2% 할인 적용 후 결과 확인 (-1,994만 원 -> -1,361만 원 현재가치 환산!)
    expect(screen.getAllByText('-1,361만 원').length).toBeGreaterThan(0);
    expect(screen.getByText(/연 2\.0% 현재가치 할인 적용 중/i)).toBeInTheDocument();
    expect(screen.getByText(/할인 전 명목 누적 차액:/i)).toBeInTheDocument();
    expect(
      screen.getByText('※ 비공식 가정 기반 추정치 (연 2.0% 할인 적용 / 실제 지급액 및 노사 공식 산출과 무관)')
    ).toBeInTheDocument();

    // 2) 프리셋 버튼 클릭 테스트: 비적용(0%) 복귀 -> 3% 전환
    fireEvent.click(screen.getByRole('button', { name: '비적용' }));
    expect(discountInput.value).toBe('0');
    expect(screen.queryByText(/연 2\.0% 현재가치 할인 적용 중/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '3%' }));
    expect(discountInput.value).toBe('3');
    expect(screen.getAllByText('-1,130만 원').length).toBeGreaterThan(0);
  });

  it('UI 통합 검증 (4대 프로필 비교 탭): 할인율 설정이 기본 숨김 상태이고, 고급 설정 토글 후 비적용/2% 선택이 정상 반영되어야 한다', () => {
    render(<App />);

    // 4대 프로필 탭 이동
    fireEvent.click(screen.getByRole('button', { name: /참고용 시뮬레이션 결과/i }));

    // 기본 상태에서 연간 할인율 입력란은 숨김 처리되어 있어야 함
    expect(screen.queryByLabelText(/연간 할인율/i)).not.toBeInTheDocument();

    // 기본(0% 비적용)에서 과장(12년차) 20년 누적: -1,690만 원
    expect(screen.getAllByText('-1,690만 원').length).toBeGreaterThan(0);

    // 고급 설정 토글 열기
    fireEvent.click(screen.getByRole('button', { name: /고급 설정 \/ 직접 입력/i }));
    expect(screen.getByText('0% (비적용)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '비적용' })).toBeInTheDocument();

    // 2% 버튼 클릭
    fireEvent.click(screen.getByRole('button', { name: '2%' }));

    // 2% 할인 적용 확인: 차트 푸터 갱신 및 20년 누적 차액 절대값 축소 확인
    expect(
      screen.getByText('※ 비공식 가정 기반 추정치 (연 2.0% 할인 적용 / 실제 지급액 및 노사 공식 산출과 무관)')
    ).toBeInTheDocument();
    expect(screen.queryByText('-1,690만 원')).not.toBeInTheDocument();
  });
});
