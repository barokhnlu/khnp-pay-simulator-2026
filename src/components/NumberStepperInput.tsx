import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface NumberStepperInputProps {
  id: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  placeholder?: string;
  ariaLabel?: string;
  onChange: (val: number) => void;
  onSubmit?: () => void;
}

export const NumberStepperInput: React.FC<NumberStepperInputProps> = ({
  id,
  value,
  min,
  max,
  unit,
  placeholder,
  ariaLabel,
  onChange,
  onSubmit,
}) => {
  const [textValue, setTextValue] = useState(value.toString());
  const [isFocused, setIsFocused] = useState(false);

  // 외부 value 변경 시(초기화, 직급 변경 등) 포커스 상태가 아닐 때만 텍스트 동기화
  useEffect(() => {
    if (!isFocused) {
      setTextValue(value.toString());
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // 숫자만 허용하며, 수정/삭제 시 빈 문자열('')도 자유롭게 허용
    if (raw === '' || /^\d+$/.test(raw)) {
      setTextValue(raw);
      if (raw !== '') {
        const num = parseInt(raw, 10);
        // 정상 유효 범위 내인 경우 즉시 부모 상태에 반영하여 실시간 시뮬레이션 연동
        if (!isNaN(num) && num >= min && num <= max) {
          onChange(num);
        }
      }
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const num = parseInt(textValue, 10);
    if (isNaN(num)) {
      setTextValue(value.toString());
      onChange(value);
    } else if (num < min) {
      setTextValue(min.toString());
      onChange(min);
    } else if (num > max) {
      setTextValue(max.toString());
      onChange(max);
    } else {
      setTextValue(num.toString());
      onChange(num);
    }
  };

  const stepBy = (delta: number) => {
    const current = parseInt(textValue, 10);
    const base = isNaN(current) ? value : current;
    const next = Math.min(max, Math.max(min, base + delta));
    setTextValue(next.toString());
    onChange(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleBlur();
      onSubmit?.();
    }
  };

  const currentNum = parseInt(textValue, 10);
  const effectiveNum = isNaN(currentNum) ? value : currentNum;

  return (
    <div
      className={`relative flex items-center rounded-xl border transition-all ${
        isFocused
          ? 'bg-white border-blue-600 ring-2 ring-blue-100 shadow-sm'
          : 'bg-slate-50 border-slate-300 hover:border-slate-400'
      }`}
    >
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={textValue}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="w-full h-12 pl-3.5 pr-20 text-base sm:text-sm font-semibold text-slate-900 bg-transparent outline-none tabular-nums placeholder:text-slate-400"
        placeholder={placeholder}
        aria-label={ariaLabel || unit}
      />

      {/* 우측 단위 표시 및 상하 증감 버튼 컨트롤 */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5 select-none pointer-events-auto">
        <span className="text-xs font-semibold text-slate-500 min-w-[20px] text-right">
          {unit}
        </span>
        <div
          className={`flex flex-col border rounded-lg overflow-hidden transition-colors ${
            isFocused
              ? 'border-blue-300 bg-blue-50/40'
              : 'border-slate-200 bg-white shadow-2xs'
          }`}
        >
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => stepBy(1)}
            disabled={effectiveNum >= max}
            className="w-7 h-[19px] flex items-center justify-center text-slate-600 hover:text-blue-600 hover:bg-blue-100/60 active:bg-blue-200/70 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
            aria-label={`${unit} 1 증가`}
            tabIndex={-1}
          >
            <ChevronUp className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
          <div className="h-[1px] bg-slate-200" />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => stepBy(-1)}
            disabled={effectiveNum <= min}
            className="w-7 h-[19px] flex items-center justify-center text-slate-600 hover:text-blue-600 hover:bg-blue-100/60 active:bg-blue-200/70 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
            aria-label={`${unit} 1 감소`}
            tabIndex={-1}
          >
            <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
};
