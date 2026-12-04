import React from 'react';
import { ShieldCheck, Calculator, UserCheck, BarChart3, Info } from 'lucide-react';

export type MainNavTab = 'personal' | 'benchmark';

interface HeaderProps {
  currentTab: MainNavTab;
  onTabChange: (tab: MainNavTab) => void;
  onOpenDisclaimer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  onOpenDisclaimer,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm backdrop-blur-md bg-white/95">
      {/* 최상단 고정 비공식 안내 배너 */}
      <div className="bg-slate-900 text-slate-100 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="px-1.5 py-0.5 rounded bg-slate-700 text-slate-100 font-bold shrink-0 text-[10px]">
              비공식 참고용
            </span>
            <p className="truncate sm:whitespace-normal text-slate-200 leading-tight">
              본 도구는 회사·노동조합의 공식 자료가 아닌 비공식 수학 계산 도구이며, 산출액은 가정 기반 추정치로 실제 지급액 및 공식 협상 결과와 다를 수 있습니다.
            </p>
          </div>
          {onOpenDisclaimer && (
            <button
              type="button"
              onClick={onOpenDisclaimer}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] sm:text-[11px] font-semibold shrink-0 transition-colors"
            >
              <Info className="w-3 h-3" />
              <span>면책 안내</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-3 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-600 text-white shadow-sm inline-flex">
                <Calculator className="w-5 h-5" />
              </span>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                2026년도 임금 배분 시뮬레이션 계산기
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                비공식 참고용
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-normal break-keep [text-wrap:balance]">
              간부:직원 35:65 배분 가정 하에, 시나리오 A(정률 100% · 3.3%)와 시나리오 B(정률 + 차등정액) 간 조건별 명목 누적 차액을 비교하는 계산 도구입니다.
            </p>
          </div>

          <div className="flex items-center self-start sm:self-center shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              간부:직원 배분 비율 35:65 가정
            </span>
          </div>
        </div>

        {/* 상단 탭 네비게이션 */}
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center sm:gap-2 mt-3 pt-2.5 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onTabChange('personal')}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-bold rounded-xl transition-all text-center leading-tight ${
              currentTab === 'personal'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>
              <span className="inline sm:hidden">개인 조건 계산</span>
              <span className="hidden sm:inline">개인 조건별 시뮬레이션</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('benchmark')}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-bold rounded-xl transition-all text-center leading-tight ${
              currentTab === 'benchmark'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>
              <span className="inline sm:hidden">4대 프로필 (참고용)</span>
              <span className="hidden sm:inline">참고용 시뮬레이션 결과 (4대 프로필 비교)</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
