import React, { useEffect, useId, useRef, useState } from 'react';
import { ShieldAlert, CheckCircle2, Info, Lock } from 'lucide-react';

export const DISCLAIMER_STORAGE_KEY = 'khnp_pay_sim_disclaimer_ack_v1';

interface DisclaimerModalProps {
  isOpen: boolean;
  onConfirm: () => void;
}

/**
 * 최초 진입 시 1회 노출되는 '비공식·면책 확인 모달(Modal)'
 * - 네이티브 <dialog> + showModal() 사용 (브라우저 기본 포커스 트랩·inert·top-layer 활용)
 * - 확인 체크 및 버튼 클릭 후 이용 가능
 */
export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ isOpen, onConfirm }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const checkboxId = useId();
  const [checked, setChecked] = useState(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          try {
            dialog.showModal();
          } catch {
            dialog.setAttribute('open', '');
          }
        } else {
          dialog.setAttribute('open', '');
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [isOpen]);

  // 확인 전 ESC 키로 임의 닫힘 방지 (명시적 인지 후 이용 유도)
  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
  };

  const handleConfirmClick = () => {
    if (!checked) return;
    onConfirm();
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      className="disclaimer-modal m-auto w-[calc(100%-1.5rem)] max-w-lg rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
    >
      <div className="p-5 sm:p-6 space-y-4">
        {/* 모달 헤더 */}
        <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
          <div className="p-2 rounded-xl bg-slate-100 text-slate-700 shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold tracking-wide">
              비공식 참고용 시뮬레이션 안내
            </span>
            <h1 id={titleId} className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
              이용 전 필수 확인 사항
            </h1>
          </div>
        </div>

        {/* 핵심 안내 본문 */}
        <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <p className="font-semibold text-slate-900">
              본 페이지는 회사 또는 노동조합의 공식 자료가 아니며, 조합원의 이해를 돕기 위해 제작된{' '}
              <span className="underline decoration-blue-400 underline-offset-2">비공식 수학 계산 도구</span>입니다.
            </p>
            <p className="text-slate-600">
              산출된 금액은 특정 가정(정률·차등정액, 승급 주기, 명목 금액 합산 등)에 기반한 단순 추정치로,{' '}
              <strong className="text-slate-800">실제 지급액 및 공식 협상 결과와 다를 수 있습니다.</strong>
            </p>
          </div>

          <ul className="space-y-1.5 text-xs text-slate-600 pl-1">
            <li className="flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
              <span>
                물가상승률·화폐의 시간가치(할인율), 개인별 승진 시점, 변동 수당, 세금 및 4대 보험 변화는 기본 계산에 반영되지 않습니다.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
              <span>
                <strong>[고급 설정 / 직접 입력]</strong>에서 인상률·정액·기준 기본급·할인율을 직접 수정하여 자유롭게 비교할 수 있습니다.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Lock className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
              <span>
                입력하신 정보는 외부 서버로 전송·저장되지 않으며, 현재 브라우저 내에서만 계산 후 삭제됩니다.
              </span>
            </li>
          </ul>
        </div>

        {/* 동의 체크 및 확인 버튼 */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <label
            htmlFor={checkboxId}
            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 cursor-pointer select-none"
          >
            <input
              id={checkboxId}
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
            <span className="text-xs font-semibold text-slate-800 leading-snug">
              본 도구가 비공식 추정 계산기임을 확인하였으며, 산출 결과를 단순 참고용으로만 활용하겠습니다.
            </span>
          </label>

          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={!checked}
            autoFocus
            className={`w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              checked
                ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm active:scale-[0.99]'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>확인하고 시뮬레이터 이용하기</span>
          </button>
        </div>
      </div>
    </dialog>
  );
};
