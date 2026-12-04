import React, { useId, useState } from 'react';
import {
  RotateCcw,
  Play,
  AlertCircle,
  Calendar,
  User,
  Award,
  Layers,
  Shield,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Lock,
} from 'lucide-react';
import {
  CustomSimulationParams,
  FlatAmountMode,
  GradeType,
  PayScope,
  SimulationMode,
  UserSimulationInput,
} from '../types';
import { NumberStepperInput } from './NumberStepperInput';
import { DecimalInput } from './DecimalInput';
import { getSkillGrade, getSkillPay, resolveCustomParams } from '../engine/calculator';
import { BASE_PAY_TABLE } from '../engine/constants';
import { DEFAULT_CUSTOM_PARAMS, getUnionProposalFlatAmount } from '../engine/params';

interface InputPanelProps {
  input: UserSimulationInput;
  onChange: (input: UserSimulationInput) => void;
  onSubmit: () => void;
  onReset: () => void;
}

interface QuickPreset {
  label: string;
  desc: string;
  entryYear: number;
  grade: GradeType;
  skillGrade: number;
  step: number;
  birthYear: number;
}

const REGULATION_PRESETS: QuickPreset[] = [
  {
    label: '대졸 남 7년차 (기본)',
    desc: '4(을) 5등급 · 15호봉',
    entryYear: 2020,
    grade: '4EUL',
    skillGrade: 5,
    step: 15,
    birthYear: 1993,
  },
  {
    label: '고졸 여 신입',
    desc: '4(을) 1등급 · 3호봉',
    entryYear: 2026,
    grade: '4EUL',
    skillGrade: 1,
    step: 3,
    birthYear: 2007,
  },
  {
    label: '고졸 남 군필(2년) 신입',
    desc: '4(을) 3등급 · 5호봉',
    entryYear: 2026,
    grade: '4EUL',
    skillGrade: 3,
    step: 5,
    birthYear: 2005,
  },
  {
    label: '대졸 남 군필 신입',
    desc: '4(을) 3등급 · 9호봉',
    entryYear: 2026,
    grade: '4EUL',
    skillGrade: 3,
    step: 9,
    birthYear: 1998,
  },
];

export const InputPanel: React.FC<InputPanelProps> = ({
  input,
  onChange,
  onSubmit,
  onReset,
}) => {
  const entryYearId = useId();
  const stepId = useId();
  const skillGradeId = useId();
  const birthYearId = useId();
  const scenarioARateId = useId();
  const scenarioBRateId = useId();
  const flatScaleId = useId();
  const customFlatId = useId();
  const futureRateId = useId();
  const customBasePayId = useId();
  const customAnnualMonthsId = useId();
  const discountRateId = useId();

  const [isManualSkillGrade, setIsManualSkillGrade] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { effectiveParams, isCustomized } = resolveCustomParams(input.customParams);

  // 파생 값 계산
  const serviceYears = 2026 - input.entryYear + 1;
  const endYear = input.birthYear + 58;
  const totalYears = endYear - 2026 + 1;
  const isOver58 = endYear < 2026;
  const isEntryTooEarly = input.entryYear - input.birthYear < 18;

  const minStep = input.grade === '4EUL' ? 3 : 6;
  const maxStep = input.grade === '4EUL' ? 30 : 40;
  const maxSkillGrade = input.grade === '4EUL' ? 6 : 5;
  const standardSkillGrade = getSkillGrade(input.grade, input.step);
  const activeSkillGrade = input.skillGrade ?? standardSkillGrade;
  const currentSkillPay = getSkillPay(input.grade, activeSkillGrade);
  const standardBasePay = BASE_PAY_TABLE[input.step] ?? BASE_PAY_TABLE[1];
  const currentFlatAmount =
    effectiveParams.flatMode === 'fixed'
      ? effectiveParams.customMonthlyFlat
      : Math.round(getUnionProposalFlatAmount(input.grade, activeSkillGrade) * (effectiveParams.flatScalePct / 100));

  const updateCustomParams = (patch: Partial<CustomSimulationParams>) => {
    onChange({
      ...input,
      customParams: {
        ...effectiveParams,
        ...patch,
      },
    });
  };

  const handleResetCustomParams = () => {
    onChange({
      ...input,
      customParams: { ...DEFAULT_CUSTOM_PARAMS },
    });
  };

  const handleGradeChange = (newGrade: GradeType) => {
    let nextStep = input.step;
    if (newGrade === '4EUL') {
      nextStep = Math.min(30, Math.max(3, nextStep));
    } else {
      nextStep = Math.min(40, Math.max(6, nextStep));
    }
    const nextSkillGrade = getSkillGrade(newGrade, nextStep);
    setIsManualSkillGrade(false);
    onChange({
      ...input,
      grade: newGrade,
      step: nextStep,
      skillGrade: nextSkillGrade,
    });
  };

  const handleSkillGradeChange = (nextSkillGrade: number) => {
    setIsManualSkillGrade(nextSkillGrade !== standardSkillGrade);
    onChange({
      ...input,
      skillGrade: nextSkillGrade,
    });
  };

  const handleStepChange = (nextStep: number) => {
    const nextStdSkill = getSkillGrade(input.grade, nextStep);
    onChange({
      ...input,
      step: nextStep,
      skillGrade: isManualSkillGrade ? activeSkillGrade : nextStdSkill,
    });
  };

  const handleResetToStandardSkill = () => {
    setIsManualSkillGrade(false);
    onChange({
      ...input,
      skillGrade: standardSkillGrade,
    });
  };

  const handleApplyPreset = (preset: QuickPreset) => {
    const std = getSkillGrade(preset.grade, preset.step);
    setIsManualSkillGrade(preset.skillGrade !== std);
    onChange({
      ...input,
      entryYear: preset.entryYear,
      grade: preset.grade,
      skillGrade: preset.skillGrade,
      step: preset.step,
      birthYear: preset.birthYear,
    });
  };

  const handleResetAll = () => {
    setIsManualSkillGrade(false);
    onReset();
  };

  const handleModeChange = (mode: SimulationMode) => {
    onChange({ ...input, simulationMode: mode });
  };

  const handleScopeChange = (scope: PayScope) => {
    onChange({ ...input, payScope: scope });
  };

  const handleFlatModeChange = (flatMode: FlatAmountMode) => {
    updateCustomParams({ flatMode });
  };

  const isInvalid = isOver58 || isEntryTooEarly;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 transition-all">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-2 h-5 bg-blue-600 rounded-full" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            시뮬레이션 조건 입력
          </h2>
        </div>
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          초기화
        </button>
      </div>

      {/* 보수체계 표준 예시 빠른 선택 */}
      <div className="mb-4 pb-3.5 border-b border-slate-100 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>참고용 기본 조건 빠른 선택</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {REGULATION_PRESETS.map((preset) => {
            const isSelected =
              input.entryYear === preset.entryYear &&
              input.grade === preset.grade &&
              activeSkillGrade === preset.skillGrade &&
              input.step === preset.step &&
              input.birthYear === preset.birthYear;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`text-left px-3 py-2 rounded-xl border text-xs transition-all ${
                  isSelected
                    ? 'bg-blue-50 border-blue-400 text-blue-900 ring-1 ring-blue-200'
                    : 'bg-slate-50/70 border-slate-200/80 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold leading-tight">{preset.label}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">{preset.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5개 핵심 입력: 입사년도 | 직급 | 직능등급 | 호봉 | 생년 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* 1. 입사년도 */}
        <div className="space-y-1.5">
          <label htmlFor={entryYearId} className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700">
            <Calendar className="w-4 h-4 text-blue-600" />
            입사년도
          </label>
          <NumberStepperInput
            id={entryYearId}
            value={input.entryYear}
            min={1990}
            max={2026}
            unit="년"
            placeholder="예: 2020"
            ariaLabel="입사년도"
            onChange={(val) => onChange({ ...input, entryYear: val })}
            onSubmit={onSubmit}
          />
          <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
            <span>2026년 기준 근속</span>
            <span className="font-bold text-blue-600 tabular-nums">
              {serviceYears > 0 ? `${serviceYears}년차` : '-'}
            </span>
          </div>
        </div>

        {/* 2. 직급 세그먼트 버튼 */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700">
            <User className="w-4 h-4 text-blue-600" />
            직급
          </label>
          <div className="grid grid-cols-2 h-12 bg-slate-100 p-1 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => handleGradeChange('4EUL')}
              className={`flex items-center justify-center text-sm font-bold rounded-lg transition-all ${
                input.grade === '4EUL'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              4(을)
            </button>
            <button
              type="button"
              onClick={() => handleGradeChange('4GAP')}
              className={`flex items-center justify-center text-sm font-bold rounded-lg transition-all ${
                input.grade === '4GAP'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              4(갑)
            </button>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
            <span>직능등급 범위</span>
            <span className="font-medium text-slate-600 tabular-nums">
              {input.grade === '4EUL' ? '1~6등급' : '1~5등급'}
            </span>
          </div>
        </div>

        {/* 3. 직능등급 */}
        <div className="space-y-1.5">
          <label htmlFor={skillGradeId} className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700">
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-blue-600" />
              직능등급
            </span>
            {activeSkillGrade !== standardSkillGrade && (
              <button
                type="button"
                onClick={handleResetToStandardSkill}
                className="text-[10px] font-bold text-blue-800 bg-blue-100 hover:bg-blue-200 px-1.5 py-0.5 rounded transition-colors"
                title="호봉 표준 등급으로 되돌리기"
              >
                수동 · 표준맞춤
              </button>
            )}
          </label>
          <select
            id={skillGradeId}
            value={activeSkillGrade}
            onChange={(e) => handleSkillGradeChange(Number(e.target.value))}
            aria-label="직능등급"
            className="w-full h-12 px-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer"
          >
            {Array.from({ length: maxSkillGrade }, (_, i) => i + 1).map((sg) => {
              const skillPay = getSkillPay(input.grade, sg);
              const flat = getUnionProposalFlatAmount(input.grade, sg);
              const isStd = sg === standardSkillGrade;
              return (
                <option key={sg} value={sg}>
                  {sg}등급 ({Math.round(skillPay / 10000)}만 · 정액 {(flat / 10000).toFixed(1)}만){isStd ? ' ★' : ''}
                </option>
              );
            })}
          </select>
          <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5 tabular-nums">
            <span>추정 직능급 {(currentSkillPay / 10000).toFixed(1)}만</span>
            <span className="font-bold text-teal-700">
              월 정액 {(currentFlatAmount / 10000).toFixed(1)}만
            </span>
          </div>
        </div>

        {/* 4. 호봉 */}
        <div className="space-y-1.5">
          <label htmlFor={stepId} className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700">
            <Award className="w-4 h-4 text-blue-600" />
            호봉
          </label>
          <NumberStepperInput
            id={stepId}
            value={input.step}
            min={minStep}
            max={maxStep}
            unit="호봉"
            placeholder={`예: ${minStep}`}
            ariaLabel="호봉"
            onChange={handleStepChange}
            onSubmit={onSubmit}
          />
          <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
            <span>입력 범위</span>
            <span className="text-slate-600 tabular-nums">
              {input.grade === '4EUL' ? '3~30호봉' : '6~40호봉'}
            </span>
          </div>
        </div>

        {/* 5. 출생연도 (생년) */}
        <div className="space-y-1.5">
          <label htmlFor={birthYearId} className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700">
            <Calendar className="w-4 h-4 text-blue-600" />
            생년 (출생연도)
          </label>
          <NumberStepperInput
            id={birthYearId}
            value={input.birthYear}
            min={1960}
            max={2008}
            unit="년생"
            placeholder="예: 1993"
            ariaLabel="생년 출생연도"
            onChange={(val) => onChange({ ...input, birthYear: val })}
            onSubmit={onSubmit}
          />
          <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
            <span>만 58세 종료</span>
            <span className={`font-bold tabular-nums ${isOver58 ? 'text-slate-500' : 'text-blue-600'}`}>
              {endYear}년 ({totalYears > 0 ? `+${totalYears}년` : '없음'})
            </span>
          </div>
        </div>
      </div>

      {/* 호봉-직능등급 안내 */}
      <p className="mt-3 text-xs text-slate-700 leading-relaxed bg-slate-50 px-3.5 py-2.5 rounded-lg border border-slate-200/80">
        참고 안내: 본인 기준 직급·직능등급·호봉을 직접 선택하면 해당 조건에서 시뮬레이션이 시작됩니다. (정기승호 매년 1호봉, 모델 기본 승급 주기 4을 3년·4갑 5년 가정)
      </p>

      {/* 선택 토글 영역 (시뮬레이션 방식 & 연간 보수 범위) */}
      <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 시뮬레이션 방식 */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold text-slate-700 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" />
              시뮬레이션 적용 가정
            </span>
          </div>
          <div className="grid grid-cols-2 h-11 bg-slate-100 p-1 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => handleModeChange('annual')}
              className={`flex items-center justify-center text-xs sm:text-sm font-bold rounded-lg transition-all ${
                input.simulationMode === 'annual'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              매년 동일 배분 가정
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('once')}
              className={`flex items-center justify-center text-xs sm:text-sm font-bold rounded-lg transition-all ${
                input.simulationMode === 'once'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              2026년 1회 후 정률
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-tight">
            {input.simulationMode === 'annual'
              ? '선택한 배분 비율(정률/정액)이 만 58세까지 매년 동일하게 반복 적용된다는 가상 시나리오입니다.'
              : `2026년 1회만 비교 배분 방식을 적용하고, 2027년 이후에는 동일 정률(${effectiveParams.futureFlatRatePct.toFixed(1)}%)이 유지되는 가정입니다.`}
          </p>
        </div>

        {/* 연간 보수 산정 범위 */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold text-slate-700 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" />
              연간 보수 환산 배수
            </span>
          </div>
          <div className="grid grid-cols-2 h-11 bg-slate-100 p-1 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => handleScopeChange('base17')}
              className={`flex items-center justify-center text-xs sm:text-sm font-bold rounded-lg transition-all ${
                input.payScope === 'base17'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              기본 보수 (연 17개월)
            </button>
            <button
              type="button"
              onClick={() => handleScopeChange('eval19')}
              className={`flex items-center justify-center text-xs sm:text-sm font-bold rounded-lg transition-all ${
                input.payScope === 'eval19'
                  ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              경평 포함 가정 (연 19개월)
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-tight">
            {input.payScope === 'base17'
              ? '월급(12) + 기본상여(300%) + 내부평가급(200%) = 연 17개월분 추정 모델'
              : '기본 17개월분 + 경영평가 성과급(200% 가정) = 연 19개월분 추정 모델'}
          </p>
        </div>
      </div>

      {/* 항목 4: [고급 설정 / 직접 입력] 토글 (단순 계산기 프레임 완성) */}
      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs sm:text-sm font-bold transition-colors self-start"
          >
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <span>고급 설정 / 직접 입력 (인상률 · 정액 · 기본급 · 할인율)</span>
            {isCustomized && (
              <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                사용자 수정 중
              </span>
            )}
            {showAdvanced ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          <p className="text-[11px] text-slate-500">
            기본 세팅값 외에 본인이 생각하는 조건을 직접 입력해 비교해 보세요.
          </p>
        </div>

        {showAdvanced && (
          <div className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
              <p className="text-xs text-slate-600">
                아래 변수를 자유롭게 수정하면 시뮬레이션 그래프와 요약표가 즉시 재계산됩니다.
              </p>
              <button
                type="button"
                onClick={handleResetCustomParams}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 self-start sm:self-auto shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>고급 설정 기본값 복원</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              {/* 1) 시나리오 A 정률 인상률(%) */}
              <div className="space-y-1">
                <label htmlFor={scenarioARateId} className="font-semibold text-slate-700 block">
                  시나리오 A 총 인상률 (정률 100%, %)
                </label>
                <DecimalInput
                  id={scenarioARateId}
                  value={effectiveParams.scenarioARatePct}
                  min={0}
                  max={20}
                  step={0.1}
                  ariaLabel="시나리오 A 총 인상률"
                  onChange={(val) => updateCustomParams({ scenarioARatePct: val })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[11px] text-slate-600 block">기본값: 3.3%</span>
              </div>

              {/* 2) 시나리오 B 정률 인상률(%) */}
              <div className="space-y-1">
                <label htmlFor={scenarioBRateId} className="font-semibold text-slate-700 block">
                  시나리오 B 정률 인상률 (%)
                </label>
                <DecimalInput
                  id={scenarioBRateId}
                  value={effectiveParams.scenarioBRatePct}
                  min={0}
                  max={20}
                  step={0.1}
                  ariaLabel="시나리오 B 정률 인상률"
                  onChange={(val) => updateCustomParams({ scenarioBRatePct: val })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[11px] text-slate-600 block">기본값: 1.5%</span>
              </div>

              {/* 3) 2027년 이후 공통 정률(%) */}
              <div className="space-y-1">
                <label htmlFor={futureRateId} className="font-semibold text-slate-700 block">
                  익년(2027년~) 공통 정률 (%, 1회 모드)
                </label>
                <DecimalInput
                  id={futureRateId}
                  value={effectiveParams.futureFlatRatePct}
                  min={0}
                  max={15}
                  step={0.1}
                  ariaLabel="익년 공통 정률"
                  onChange={(val) => updateCustomParams({ futureFlatRatePct: val })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[11px] text-slate-600 block">기본값: 3.0%</span>
              </div>

              {/* 4) 시나리오 B 정액 설정 방식 */}
              <div className="space-y-1">
                <span className="font-semibold text-slate-700 block">시나리오 B 정액 반영 방식</span>
                <div className="grid grid-cols-2 h-10 bg-slate-200/70 p-0.5 rounded-lg gap-0.5">
                  <button
                    type="button"
                    onClick={() => handleFlatModeChange('tiered')}
                    className={`rounded-md text-xs font-bold transition-all ${
                      effectiveParams.flatMode === 'tiered'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    등급별 차등정액
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFlatModeChange('fixed')}
                    className={`rounded-md text-xs font-bold transition-all ${
                      effectiveParams.flatMode === 'fixed'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    단일 정액 직접입력
                  </button>
                </div>
                {effectiveParams.flatMode === 'tiered' ? (
                  <div className="pt-1 space-y-1">
                    <label htmlFor={flatScaleId} className="text-[11px] text-slate-600 flex justify-between">
                      <span>차등정액 반영 비율 (%)</span>
                      <span className="font-bold text-slate-800 tabular-nums">{effectiveParams.flatScalePct}%</span>
                    </label>
                    <DecimalInput
                      id={flatScaleId}
                      value={effectiveParams.flatScalePct}
                      min={0}
                      max={300}
                      step={10}
                      allowDecimals={false}
                      ariaLabel="차등정액 반영 비율"
                      onChange={(val) => updateCustomParams({ flatScalePct: val })}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 tabular-nums"
                    />
                  </div>
                ) : (
                  <div className="pt-1 space-y-1">
                    <label htmlFor={customFlatId} className="text-[11px] text-slate-600 block">
                      직접 입력 월 정액 (원)
                    </label>
                    <DecimalInput
                      id={customFlatId}
                      value={effectiveParams.customMonthlyFlat}
                      min={0}
                      max={500000}
                      step={5000}
                      allowDecimals={false}
                      ariaLabel="직접 입력 월 정액"
                      onChange={(val) => updateCustomParams({ customMonthlyFlat: val })}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 tabular-nums"
                    />
                  </div>
                )}
              </div>

              {/* 5) 기준 기본급 직접 입력 (선택) */}
              <div className="space-y-1">
                <label htmlFor={customBasePayId} className="font-semibold text-slate-700 block">
                  기준 기본급 직접 입력 (원, 선택)
                </label>
                <input
                  id={customBasePayId}
                  type="text"
                  inputMode="numeric"
                  placeholder={`추정식 자동 (${standardBasePay.toLocaleString('ko-KR')}원)`}
                  value={effectiveParams.customBasePay ?? ''}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') {
                      updateCustomParams({ customBasePay: null });
                    } else if (/^\d+$/.test(raw)) {
                      const v = parseInt(raw, 10);
                      if (!Number.isNaN(v)) {
                        updateCustomParams({ customBasePay: Math.min(20000000, v) });
                      }
                    }
                  }}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 tabular-nums placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[11px] text-slate-600 block">
                  비워두면 {input.step}호봉 추정 기본급({standardBasePay.toLocaleString('ko-KR')}원) 자동 적용
                </span>
              </div>

              {/* 6) 연간 할인율 (현재가치 환산, 선택) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <label htmlFor={discountRateId} className="font-semibold text-slate-700 block">
                    연간 할인율 / 물가상승률 (%, 선택)
                  </label>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${
                      effectiveParams.discountRatePct > 0
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {effectiveParams.discountRatePct > 0
                      ? `연 ${effectiveParams.discountRatePct.toFixed(1)}% 적용`
                      : '0% (비적용)'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <DecimalInput
                    id={discountRateId}
                    value={effectiveParams.discountRatePct}
                    min={0}
                    max={15}
                    step={0.5}
                    ariaLabel="연간 할인율 / 물가상승률"
                    onChange={(val) => updateCustomParams({ discountRatePct: val })}
                    className="w-20 h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-xs font-bold text-slate-600">%</span>
                  <div className="flex items-center gap-1 ml-auto">
                    {[0, 2, 2.5, 3].map((presetRate) => (
                      <button
                        key={presetRate}
                        type="button"
                        onClick={() => updateCustomParams({ discountRatePct: presetRate })}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                          effectiveParams.discountRatePct === presetRate
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {presetRate === 0 ? '비적용' : `${presetRate}%`}
                      </button>
                    ))}
                  </div>
                </div>
                <span className="text-[11px] text-slate-600 block leading-snug">
                  2026년 기준 현재가치 환산: 2년차(2027년)부터 연 복리 할인 적용
                </span>
              </div>

              {/* 7) 연간 환산 개월수 직접 입력 (실적수당 연동 등 선택) */}
              <div className="space-y-1 sm:col-span-2 lg:col-span-3 pt-2 border-t border-slate-200/70">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label htmlFor={customAnnualMonthsId} className="font-semibold text-slate-700 block">
                      연간 환산 개월수 직접 입력 (개월, 선택 · 상여·실적수당 연동 반영용)
                    </label>
                    <span className="text-[11px] text-slate-600 block">
                      비워두면 상단 선택값({input.payScope === 'eval19' ? '19개월' : '17개월'})이 적용됩니다. 상여·실적수당 연동분을 포함하려면 18~21개월 등으로 직접 조정해 비교해 보세요.
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      id={customAnnualMonthsId}
                      type="number"
                      step="0.5"
                      min={12}
                      max={24}
                      placeholder={input.payScope === 'eval19' ? '19' : '17'}
                      value={effectiveParams.customAnnualMonths ?? ''}
                      onChange={(e) => {
                        if (e.target.value === '') {
                          updateCustomParams({ customAnnualMonths: null });
                        } else {
                          const v = parseFloat(e.target.value);
                          if (!Number.isNaN(v) && v >= 12) {
                            updateCustomParams({ customAnnualMonths: Math.min(24, v) });
                          }
                        }
                      }}
                      className="w-24 h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-900 tabular-nums placeholder:text-slate-400"
                    />
                    <span className="text-xs font-semibold text-slate-600">개월</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 에러 / 안내 메시지 */}
      {isOver58 && (
        <div className="mt-4 p-3 bg-slate-100 border border-slate-300 rounded-xl flex items-center gap-2 text-xs sm:text-sm text-slate-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 text-slate-600" />
          <span>만 58세를 초과하여 시뮬레이션 대상 기간이 없습니다 (종료연도 {endYear}년).</span>
        </div>
      )}

      {isEntryTooEarly && !isOver58 && (
        <div className="mt-4 p-3 bg-slate-100 border border-slate-300 rounded-xl flex items-center gap-2 text-xs sm:text-sm text-slate-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 text-slate-600" />
          <span>입사년도는 출생연도보다 최소 18년 이후여야 합니다.</span>
        </div>
      )}

      {/* 액션 버튼 */}
      <div className="mt-5">
        <button
          type="button"
          onClick={onSubmit}
          disabled={isInvalid}
          className={`w-full h-[52px] rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-md transition-all ${
            isInvalid
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white shadow-blue-200 hover:shadow-lg'
          }`}
        >
          <Play className="w-5 h-5 fill-current" />
          시뮬레이션 계산 실행 (결과 보기)
        </button>
      </div>

      {/* 항목 7: 개인정보 미수집 및 정적 클라이언트 연산 명시 */}
      <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
        <Lock className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
        <span>
          <strong className="text-slate-900">개인정보 미수집 안내 (클라이언트 사이드 정적 계산기):</strong> 본 페이지는 별도의 DB나 백엔드 서버가 없는 정적 웹페이지(HTML/JS)입니다. 입력하신 입사년도, 생년, 직급, 호봉 등의 정보는 외부 서버로 전송되거나 저장되지 않으며, 오직 현재 브라우저 내에서만 계산 후 삭제됩니다.
        </span>
      </div>
    </section>
  );
};
