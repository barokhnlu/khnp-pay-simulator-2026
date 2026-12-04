import React from 'react';
import { ShieldAlert, ExternalLink, MessageSquarePlus, Lock, Youtube } from 'lucide-react';

export const CORRECTION_REQUEST_URL =
  'https://youtube.com/post/Ugkxuzc8rlNqFrKRkOxep0UZM_wgx6XwapvV?si=fMKSKotLX87dIEva';
export const YOUTUBE_CHANNEL_URL =
  'https://www.youtube.com/@%EB%B0%94%EB%A1%9C%ED%95%9C%EC%88%98%EC%9B%90';

export const DisclaimerFooter: React.FC = () => {
  return (
    <footer className="space-y-4 pt-6 pb-12">
      {/* 최하단 고정 비공식·면책 배너 */}
      <div className="bg-slate-100 border border-slate-300 rounded-2xl p-4 sm:p-5 text-center shadow-sm space-y-2">
        <div className="flex items-center justify-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-slate-700 shrink-0" />
          <span className="text-xs font-bold text-slate-700 tracking-wide">
            [비공식 참고용 시뮬레이션 안내 및 면책 고지]
          </span>
        </div>
        <p className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
          해당 시뮬레이션 결과는 정확하지 않아 참조용으로만 사용할 수 있음.
        </p>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl mx-auto">
          본 페이지는 회사 또는 노동조합의 공식 자료가 아니며, 조합원의 이해를 돕기 위해 제작된 비공식 수학 계산 도구입니다.
          산출된 금액은 특정 가정에 기반한 단순 추정치로 실제 지급액 및 공식 협상 결과와 다를 수 있습니다.
        </p>
      </div>

      {/* 공식 수치 반영 및 오류 정정 요청 창구 (유튜브 커뮤니티 게시글 연동) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 text-left">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900">
            <MessageSquarePlus className="w-4 h-4 text-blue-700 shrink-0" />
            <span>데이터 오류 및 공식 수치 정정 요청 창구</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            본 시뮬레이션의 계산식이나 기준 데이터에 사실과 다른 부분이 있거나 공식 산출 기준을 제공해 주시면, 확인 즉시 투명하게 수정·반영하겠습니다.
          </p>
        </div>

        <a
          href={CORRECTION_REQUEST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold border border-slate-300 transition-colors shrink-0"
        >
          <span>오류 제보 · 정정 요청 게시글</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
        </a>
      </div>

      {/* 개인정보 미수집 요약 */}
      <div className="pt-2 border-t border-slate-200 space-y-1.5 text-center text-xs text-slate-600">
        <p className="inline-flex items-center justify-center gap-1.5 text-slate-700 font-medium">
          <Lock className="w-3.5 h-3.5 text-teal-700 shrink-0" />
          <span>개인정보 미수집: 별도 서버·DB가 없는 정적 웹페이지로, 입력값은 외부 전송·저장 없이 브라우저 내에서만 계산 후 삭제됩니다.</span>
        </p>
        <p className="text-xs text-slate-500">
          © 2026 비공식 임금 배분 시뮬레이션 계산기 (참고용 · 35:65 가정 기준)
        </p>
      </div>

      {/* 최하단 중앙: 큰 아이콘을 사용한 바로 회계 공식 유튜브 링크 (계산 결과와 분리) */}
      <div className="pt-3 flex flex-col items-center justify-center gap-2">
        <span className="text-[11px] font-medium text-slate-500">
          외부 참고 채널 (계산 결과와 별개)
        </span>
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center justify-center gap-3.5 px-7 py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-extrabold text-base sm:text-lg shadow-md hover:shadow-lg transition-all active:scale-[0.99] border border-slate-700"
        >
          <span className="p-2 rounded-xl bg-red-600 text-white group-hover:bg-red-500 transition-colors shadow-sm inline-flex items-center justify-center">
            <Youtube className="w-7 h-7" />
          </span>
          <span>바로 회계 공식 유튜브</span>
          <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-white transition-colors" />
        </a>
      </div>
    </footer>
  );
};
