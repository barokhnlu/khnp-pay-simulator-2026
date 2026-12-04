import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NumberStepperInput } from '../components/NumberStepperInput';

describe('NumberStepperInput - 타이핑, 수정 및 상하 증감 버튼 검증', () => {
  it('자유로운 텍스트 타이핑 및 삭제(Backspace)가 가능해야 한다', () => {
    const handleChange = vi.fn();
    render(
      <NumberStepperInput
        id="test-input"
        value={15}
        min={3}
        max={40}
        unit="호봉"
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('textbox', { name: /호봉/i }) as HTMLInputElement;
    expect(input.value).toBe('15');

    // 1. 값 지우기 (Backspace/삭제) -> 빈 문자열 허용
    fireEvent.change(input, { target: { value: '' } });
    expect(input.value).toBe('');

    // 2. 새로운 값 입력 ('9')
    fireEvent.change(input, { target: { value: '9' } });
    expect(input.value).toBe('9');
    expect(handleChange).toHaveBeenCalledWith(9);

    // 3. 부분 입력 ('1' -> '18')
    fireEvent.change(input, { target: { value: '18' } });
    expect(input.value).toBe('18');
    expect(handleChange).toHaveBeenCalledWith(18);
  });

  it('상하 증감 버튼 클릭 시 1씩 정확히 증가 및 감소해야 한다', () => {
    const handleChange = vi.fn();
    render(
      <NumberStepperInput
        id="test-input"
        value={10}
        min={1}
        max={20}
        unit="년"
        onChange={handleChange}
      />
    );

    const upBtn = screen.getByRole('button', { name: /년 1 증가/i });
    const downBtn = screen.getByRole('button', { name: /년 1 감소/i });

    // 증가 클릭: 10 -> 11
    fireEvent.click(upBtn);
    expect(handleChange).toHaveBeenLastCalledWith(11);

    // 감소 클릭: 11 -> 10
    fireEvent.click(downBtn);
    expect(handleChange).toHaveBeenLastCalledWith(10);
  });

  it('범위를 벗어나는 입력은 blur 시 min/max로 안전하게 보정(clamping)되어야 한다', () => {
    const handleChange = vi.fn();
    render(
      <NumberStepperInput
        id="test-input"
        value={10}
        min={5}
        max={30}
        unit="호봉"
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('textbox', { name: /호봉/i }) as HTMLInputElement;

    // 최대값 초과 (99) 입력 후 blur
    fireEvent.change(input, { target: { value: '99' } });
    fireEvent.blur(input);
    expect(input.value).toBe('30');
    expect(handleChange).toHaveBeenCalledWith(30);

    // 최소값 미만 (1) 입력 후 blur
    fireEvent.change(input, { target: { value: '1' } });
    fireEvent.blur(input);
    expect(input.value).toBe('5');
    expect(handleChange).toHaveBeenCalledWith(5);
  });

  it('키보드 방향키(ArrowUp, ArrowDown)로도 상하 변경이 가능해야 한다', () => {
    const handleChange = vi.fn();
    render(
      <NumberStepperInput
        id="test-input"
        value={10}
        min={1}
        max={20}
        unit="년생"
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('textbox', { name: /년생/i });

    // ArrowUp: 10 -> 11
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(handleChange).toHaveBeenLastCalledWith(11);

    // ArrowDown: 11 -> 10
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(handleChange).toHaveBeenLastCalledWith(10);
  });
});
