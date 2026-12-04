import React, { useEffect, useState } from 'react';

interface DecimalInputProps {
  id: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  allowDecimals?: boolean;
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
  onChange: (val: number) => void;
}

/**
 * 자유로운 백스페이스 삭제 및 소수/정수 타이핑을 지원하는 숫자 입력 컴포넌트.
 * - 입력 도중 빈 문자열('')이나 '2.' 같은 중간 입력을 허용해 '0'이 지워지지 않는 문제를 방지합니다.
 * - 유효한 숫자 범위 내일 때 즉시 부모 상태를 갱신하며, 포커스 해제 시 [min, max] 범위로 안전하게 보정합니다.
 */
export const DecimalInput: React.FC<DecimalInputProps> = ({
  id,
  value,
  min,
  max,
  step = 0.5,
  allowDecimals = true,
  ariaLabel,
  placeholder,
  className = '',
  onChange,
}) => {
  const [textValue, setTextValue] = useState<string>(String(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setTextValue(String(value));
    }
  }, [value, isFocused]);

  const clampValue = (n: number) => {
    const clamped = Math.min(max, Math.max(min, n));
    return allowDecimals ? Math.round(clamped * 100) / 100 : Math.round(clamped);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const pattern = allowDecimals ? /^\d*\.?\d*$/ : /^\d*$/;
    if (!pattern.test(raw)) return;

    setTextValue(raw);

    if (raw === '' || raw === '.') {
      return;
    }

    const parsed = allowDecimals ? parseFloat(raw) : parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = clampValue(parsed);
      onChange(clamped);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = allowDecimals ? parseFloat(textValue) : parseInt(textValue, 10);
    if (textValue === '' || textValue === '.' || Number.isNaN(parsed)) {
      const fallback = clampValue(min);
      setTextValue(String(fallback));
      onChange(fallback);
      return;
    }
    const clamped = clampValue(parsed);
    setTextValue(String(clamped));
    onChange(clamped);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const base = Number.isNaN(parseFloat(textValue)) ? value : parseFloat(textValue);
      const next = clampValue(base + (e.key === 'ArrowUp' ? step : -step));
      setTextValue(String(next));
      onChange(next);
    }
  };

  return (
    <input
      id={id}
      type="text"
      inputMode={allowDecimals ? 'decimal' : 'numeric'}
      value={textValue}
      onChange={handleChange}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={className}
    />
  );
};
