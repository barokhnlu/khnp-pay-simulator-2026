import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';
import { Header } from '../components/Header';
import { DisclaimerFooter } from '../components/DisclaimerFooter';
import { DISCLAIMER_STORAGE_KEY } from '../components/DisclaimerModal';
import { buildPdfDisclaimerText } from '../utils/pdfExport';
import { BASE_PAY_TABLE, SKILL_PAY_4EUL, SKILL_PAY_4GAP, CONVERSION_PAY_2025 } from '../engine/constants';

describe('법적 방어·보안 중립성 및 투명 고지 검증 (Legal Defense & Disclosure Test)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('기초 모델이 사내 원본 급여표가 아닌 1만 원 단위 근사 추정 모델이어야 한다', () => {
    for (const val of Object.values(BASE_PAY_TABLE)) {
      expect(val % 10000).toBe(0);
    }
    for (const val of Object.values(SKILL_PAY_4EUL)) {
      expect(val % 10000).toBe(0);
    }
    for (const val of Object.values(SKILL_PAY_4GAP)) {
      expect(val % 10000).toBe(0);
    }
    expect(CONVERSION_PAY_2025 % 10000).toBe(0);
  });

  it('필수 노출 항목 1: 간부:직원 배분 비율 35:65 가정 및 상단 고정 비공식 배너가 표기되어야 한다', () => {
    render(<Header currentTab="personal" onTabChange={() => {}} onOpenDisclaimer={() => {}} />);
    expect(screen.getAllByText(/35:65/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/비공식 참고용/i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/회사·노동조합의 공식 자료가 아닌 비공식 수학 계산 도구/i)
    ).toBeInTheDocument();
  });

  it('필수 노출 항목 2: 강조 면책 문구 원문, 유튜브 정정 요청 게시글 창구, 깃허브 미노출, 바로 회계 공식 유튜브 링크가 정확히 표기되어야 한다', () => {
    const { container } = render(<DisclaimerFooter />);
    expect(
      screen.getByText('해당 시뮬레이션 결과는 정확하지 않아 참조용으로만 사용할 수 있음.')
    ).toBeInTheDocument();

    // 항목 6: 오류 정정 요청 창구 (유튜브 커뮤니티 게시글 연동, GitHub 미노출)
    const correctionLink = screen.getByRole('link', { name: /오류 제보 · 정정 요청 게시글/i });
    expect(correctionLink).toBeInTheDocument();
    expect(correctionLink).toHaveAttribute(
      'href',
      'https://youtube.com/post/Ugkxuzc8rlNqFrKRkOxep0UZM_wgx6XwapvV?si=fMKSKotLX87dIEva'
    );
    expect(correctionLink).toHaveAttribute('target', '_blank');
    expect(correctionLink).toHaveAttribute('rel', 'noopener noreferrer');

    expect((container.textContent || '').toLowerCase()).not.toContain('github');

    // 항목 7: 최하단 중앙 바로 회계 공식 유튜브 링크
    const youtubeLink = screen.getByRole('link', { name: /바로 회계 공식 유튜브/i });
    expect(youtubeLink).toBeInTheDocument();
    expect(youtubeLink).toHaveAttribute(
      'href',
      'https://www.youtube.com/@%EB%B0%94%EB%A1%9C%ED%95%9C%EC%88%98%EC%9B%90'
    );
    expect(youtubeLink).toHaveAttribute('target', '_blank');
    expect(youtubeLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('항목 1: 최초 접속 시 비공식·면책 확인 모달이 표시되고 확인 클릭 후 닫히며 상태가 저장되어야 한다', () => {
    render(<App />);

    expect(screen.getByText('이용 전 필수 확인 사항')).toBeInTheDocument();
    const confirmBtn = screen.getByRole('button', { name: /확인하고 시뮬레이터 이용하기/i });
    expect(confirmBtn).toBeEnabled();

    fireEvent.click(confirmBtn);
    expect(screen.queryByText('이용 전 필수 확인 사항')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(DISCLAIMER_STORAGE_KEY)).toBe('true');

    const reopenBtn = screen.getByRole('button', { name: /면책 안내/i });
    fireEvent.click(reopenBtn);
    expect(screen.getByText('이용 전 필수 확인 사항')).toBeInTheDocument();
  });

  it('항목 2, 4, 5, 7: 계산 전제 박스 기본 펼침, ALIO 추정 모델 고지, 고급 설정 직접 입력, 워터마크, 개인정보 미수집 안내가 표시되어야 한다', () => {
    window.localStorage.setItem(DISCLAIMER_STORAGE_KEY, 'true');
    render(<App />);

    // 항목 2: 계산 전제 및 유의사항 박스 기본 펼침 및 ALIO 공개 자료 추정 모델 명시
    expect(screen.getByText(/\[계산 전제 및 유의사항\]/i)).toBeInTheDocument();
    expect(screen.getByText(/명목 금액 기준 \(화폐의 시간가치 미반영\)/i)).toBeInTheDocument();
    expect(screen.getByText(/계산 제외 항목/i)).toBeInTheDocument();
    expect(screen.getByText(/공공기관 경영정보 공개시스템\(ALIO\)/i)).toBeInTheDocument();

    // 항목 4: 고급 설정 / 직접 입력 토글 열기
    const advToggle = screen.getByRole('button', { name: /고급 설정 \/ 직접 입력/i });
    fireEvent.click(advToggle);
    expect(screen.getByLabelText(/시나리오 A 총 인상률/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/시나리오 B 정률 인상률/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/기준 기본급 직접 입력/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/연간 할인율 \/ 물가상승률/i)).toBeInTheDocument();

    // 항목 5: 차트 면책 푸터 및 PDF 면책 문구 검증
    expect(
      screen.getByText('※ 비공식 가정 기반 추정치 (화폐가치 미반영 / 실제 지급액 및 노사 공식 산출과 무관)')
    ).toBeInTheDocument();
    expect(buildPdfDisclaimerText(0)).toContain('화폐가치 미반영');
    expect(buildPdfDisclaimerText(2.5)).toContain('연 2.5% 할인 적용');

    // 항목 7: 정적 웹페이지·개인정보 미수집 안내
    expect(
      screen.getByText(/별도의 DB나 백엔드 서버가 없는 정적 웹페이지\(HTML\/JS\)입니다/i)
    ).toBeInTheDocument();
  });

  it('항목 3 및 보안 중립성 검증: 양쪽 탭 모두에서 내부 규정 인용·비공개 암시·감정적/비방성 표현이 0건이어야 한다', () => {
    window.localStorage.setItem(DISCLAIMER_STORAGE_KEY, 'true');
    const { container } = render(<App />);

    const disallowedUiTerms = [
      '별표 1', '별표 2', '별표 3', '보수규정', '사규', '급여명세서',
      '비공개', '대외비', '내부 자료', '보안상 숨김',
      '손해', '손실', '피해', '깎임', '개악',
      '집행부', '사측 안', '중앙노조', '노조 잠정안', '노조 자료',
      '실제 연봉', '확정 인상액', '확정분',
    ];

    const assertClean = (text: string) => {
      for (const term of disallowedUiTerms) {
        expect(text).not.toContain(term);
      }
    };

    assertClean(container.textContent || '');

    const benchmarkTabBtn = screen.getByRole('button', { name: /참고용 시뮬레이션 결과/i });
    fireEvent.click(benchmarkTabBtn);
    assertClean(container.textContent || '');
  });
});
