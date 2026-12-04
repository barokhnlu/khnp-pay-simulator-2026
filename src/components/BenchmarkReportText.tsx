import React from 'react';
import { FileText, Info } from 'lucide-react';
import { BenchmarkSimulationResult } from '../types';
import { formatCurrency, formatElapsedYears } from '../utils/formatters';

interface BenchmarkReportTextProps {
  data: BenchmarkSimulationResult;
}

const getDiffColor = (val: number) => {
  if (val > 0) return 'text-blue-700 font-extrabold';
  if (val < 0) return 'text-orange-800 bg-orange-100/80 px-1.5 py-0.5 rounded font-extrabold';
  return 'text-slate-700 font-bold';
};

export const BenchmarkReportText: React.FC<BenchmarkReportTextProps> = ({ data }) => {
  const { milestones, summaries, discountRatePct } = data;

  const m5 = milestones.find((m) => m.elapsedYears === 5)!;
  const m10 = milestones.find((m) => m.elapsedYears === 10)!;
  const m15 = milestones.find((m) => m.elapsedYears === 15)!;
  const m20 = milestones.find((m) => m.elapsedYears === 20)!;

  const freshmanCrossYear = summaries.freshman.crossoverYear;
  const assistantCrossYear = summaries.assistant.crossoverYear;
  const valueBasis = discountRatePct > 0 ? `현재가치 환산(연 ${discountRatePct.toFixed(1)}% 할인)` : '명목 금액 합산';

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-7 transition-all space-y-6 text-slate-800">
      {/* 보고서 헤더 */}
      <div className="border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
            <FileText className="w-5 h-5" />
          </span>
          <span className="text-xs font-bold text-slate-600 tracking-wider">
            시나리오 간 수치 비교 요약 (참고용)
          </span>
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
          4대 표준 프로필 시뮬레이션 결과 요약 리포트
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          간부:직원 35:65 배분 가정 하에서, 시나리오 A(정률 100% · 3.3%) 대비 시나리오 B(정률 1.5%+차등정액)의 20개년 누적 차액 추정치
          <span className="ml-1 font-semibold text-blue-700">
            [{data.simulationMode === 'once' ? '2026년 1회 후 정률' : '매년 동일배분 가정'} · {data.payScope === 'eval19' ? '경평 포함(연 19개월)' : '기본보수(연 17개월)'} · {valueBasis}]
          </span>
        </p>
      </div>

      {/* 1. 개요 및 전제 */}
      <section className="space-y-2">
        <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-600" />
          1. 비교 조건 및 모델 전제
        </h4>
        <div className="text-xs sm:text-sm leading-relaxed text-slate-600 space-y-1.5 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <p>
            본 비교는 <strong>간부:직원 배분 비율 35:65</strong>(시나리오 A 정률 <strong>3.3%</strong>) 및{' '}
            <strong>{data.payScope === 'eval19' ? '경평 성과급 포함 가정(연 19개월)' : '기본 보수 가정(연 17개월)'}</strong>,{' '}
            <strong>{valueBasis}</strong>을 전제로,{' '}
            <strong>시나리오 B (정률 1.5% + 직능등급별 차등정액 8.0 / 7.7 / 7.5 / 6.1만 원)</strong>
            ({data.simulationMode === 'once' ? '2026년 1회 적용 후 2027년부터 정률 3.0% 유지 가정' : '매년 동일 배분 방식 반복 가정'})과{' '}
            <strong>시나리오 A (정률 100% · 3.3%)</strong> 간 가정 기반 누적 차액을 단순 수학 연산으로 비교한 참고 자료입니다.
          </p>
          <p>
            비교 프로필은 공개된 보수체계 표준 매칭 및 균일 승급 가정(4을 3년·4갑 5년)을 적용한 4가지 예시인 ① <strong>신입직원(1년차·9호봉·4을 3등급·1998년생)</strong>,
            ② <strong>대리(7년차·15호봉·4을 5등급·1993년생)</strong>, ③ <strong>과장(12년차·21호봉·4갑 1등급·1987년생)</strong>, ④ <strong>과장(20년차·29호봉·4갑 2등급·1979년생, 2037년 만 58세 도달)</strong>입니다.
          </p>
        </div>
      </section>

      {/* 2. 프로필별 시나리오 간 누적 차액 추이 */}
      <section className="space-y-3">
        <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-600" />
          2. 프로필별 시나리오 간 누적 차액 추이 (B − A)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* 신입직원 */}
          <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sky-900 text-sm">
                ① 신입직원 (1년차 · 9호봉 · 4(을) 3등급)
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-sky-100 text-sky-800 shrink-0">
                초기 양(+) 차액
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              초기 기준임금 대비 월 정액(8.0만 원) 비중이 높아
              5년 경과 시 <strong className={getDiffColor(m5.cumDiffs.freshman)}>{formatCurrency(m5.cumDiffs.freshman, { showSign: true })}</strong>,
              10년 경과 시 <strong className={getDiffColor(m10.cumDiffs.freshman)}>{formatCurrency(m10.cumDiffs.freshman, { showSign: true })}</strong>의
              양(+)의 누적 차액이 산출됩니다.{' '}
              {m20.cumDiffs.freshman < 0 ? (
                <>
                  모델 가정상 4(갑) 승진 이후 기준임금 상승과 차등정액 구간 변경이 반영되며{' '}
                  {freshmanCrossYear ? `${freshmanCrossYear}년(${formatElapsedYears(freshmanCrossYear)})` : '후반부'} 부호가 전환되어,
                  20년 경과 시 <strong className={getDiffColor(m20.cumDiffs.freshman)}>{formatCurrency(m20.cumDiffs.freshman, { showSign: true })}</strong>로 산출됩니다.
                </>
              ) : (
                <>
                  이후 호봉 상승과 4(갑) 승진 가정에 따라 차액 폭이 조정되며
                  20년 경과 시 <strong className={getDiffColor(m20.cumDiffs.freshman)}>{formatCurrency(m20.cumDiffs.freshman, { showSign: true })}</strong>로 산출됩니다.
                </>
              )}
            </p>
          </div>

          {/* 대리 */}
          <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-teal-900 text-sm">
                ② 대리 (7년차 · 15호봉 · 4(을) 5등급)
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-teal-100 text-teal-800 shrink-0">
                중간 구간 전환
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              4(을) 5등급(기본 정액 7.7만 원) 출발 시{' '}
              {m5.cumDiffs.assistant >= 0 ? '초기 5년차까지는 양(+)의 누적 차액이 산출되며' : '초기 이후 음(-)의 누적 차액으로 전환되며'},
              모델 가정상 4(갑) 승진과 기준임금 상승이 반영되면서{' '}
              {assistantCrossYear ? `${assistantCrossYear}년(${formatElapsedYears(assistantCrossYear)})` : '중반 이후'} 전후로 부호가 전환됩니다
              (5년 <strong className={getDiffColor(m5.cumDiffs.assistant)}>{formatCurrency(m5.cumDiffs.assistant, { showSign: true })}</strong>,
              10년 <strong className={getDiffColor(m10.cumDiffs.assistant)}>{formatCurrency(m10.cumDiffs.assistant, { showSign: true })}</strong>,
              20년 <strong className={getDiffColor(m20.cumDiffs.assistant)}>{formatCurrency(m20.cumDiffs.assistant, { showSign: true })}</strong>).
            </p>
          </div>

          {/* 과장 12년차 */}
          <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-indigo-900 text-sm">
                ③ 과장 (12년차 · 21호봉 · 4(갑) 1등급)
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-indigo-100 text-indigo-800 shrink-0">
                정률 비중 우세 구간
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              4(갑) 1등급(기본 정액 7.5만 원) 기준임금 수준에서는 시나리오 A의 정률 인상액이 시나리오 B 산출액을 상회하여,
              5년 경과 시 <strong className={getDiffColor(m5.cumDiffs.manager12)}>{formatCurrency(m5.cumDiffs.manager12, { showSign: true })}</strong>,
              10년 경과 시 <strong className={getDiffColor(m10.cumDiffs.manager12)}>{formatCurrency(m10.cumDiffs.manager12, { showSign: true })}</strong>,
              20년 경과 시 <strong className={getDiffColor(m20.cumDiffs.manager12)}>{formatCurrency(m20.cumDiffs.manager12, { showSign: true })}</strong>의
              누적 차액이 산출됩니다.
            </p>
          </div>

          {/* 과장 20년차 */}
          <div className="p-4 rounded-xl border border-slate-300 bg-slate-50/70 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-900 text-sm">
                ④ 과장 (20년차 · 29호봉 · 4(갑) 2등급)
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-200 text-slate-800 shrink-0">
                고호봉·단기 잔여기간
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              4(갑) 2등급(기본 정액 7.5만 원) 출발 후 모델 가정상 2031년 4(갑) 3등급(6.1만 원 구간)을 거쳐 2037년 만 58세 도달 시점까지 산출됩니다.
              5년 경과 시 <strong className={getDiffColor(m5.cumDiffs.manager20)}>{formatCurrency(m5.cumDiffs.manager20, { showSign: true })}</strong>,
              10년 경과 시 <strong className={getDiffColor(m10.cumDiffs.manager20)}>{formatCurrency(m10.cumDiffs.manager20, { showSign: true })}</strong>,
              만 58세 도달 시점 최종 누적 차액 <strong className={getDiffColor(m20.cumDiffs.manager20)}>{formatCurrency(m20.cumDiffs.manager20, { showSign: true })}</strong>가 산출됩니다 (도달 이후 구간은 누적액 유지).
            </p>
          </div>
        </div>
      </section>

      {/* 3. 구간별 요약 */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            3. 5년 주기 구간별(5/10/15/20년) 누적 차액 정리
          </h4>
        </div>

        {/* 모바일 화면 전용 카드 뷰 */}
        <div className="space-y-3 block sm:hidden">
          {[
            { label: '5년 경과 (2030년)', badge: '초기 구간', m: m5, note: '4(을) 프로필은 정액 비중으로 양(+)의 차액, 4(갑) 프로필은 정률 비중으로 음(-)의 차액 산출' },
            { label: '10년 경과 (2035년)', badge: '중기 구간', m: m10, note: '신입(4을) 양(+) 차액 유지, 대리 프로필 승진 가정 반영에 따른 부호 전환 구간' },
            { label: '15년 경과 (2040년)', badge: '장기 구간', m: m15, note: '호봉·등급 상승에 따른 차액 변동 및 과장(29호봉) 프로필 만 58세 도달' },
            { label: '20년 경과 (2045년)', badge: '20년 누적', m: m20, note: '설정된 모델 가정(승급 주기·배분 방식·할인율)에 따른 20개년 누적 차액 합산' },
          ].map((row) => (
            <div key={row.label} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                <span className="font-extrabold text-slate-900 text-sm">{row.label}</span>
                <span className="text-[11px] font-semibold text-slate-700 bg-slate-200/70 px-2 py-0.5 rounded-md">
                  {row.badge}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 bg-white rounded-lg border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 font-medium">신입직원 (9호봉)</div>
                  <div className={`font-bold tabular-nums text-sm mt-0.5 ${getDiffColor(row.m.cumDiffs.freshman)}`}>
                    {formatCurrency(row.m.cumDiffs.freshman, { showSign: true })}
                  </div>
                </div>
                <div className="p-2 bg-white rounded-lg border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 font-medium">대리 (15호봉)</div>
                  <div className={`font-bold tabular-nums text-sm mt-0.5 ${getDiffColor(row.m.cumDiffs.assistant)}`}>
                    {formatCurrency(row.m.cumDiffs.assistant, { showSign: true })}
                  </div>
                </div>
                <div className="p-2 bg-white rounded-lg border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 font-medium">과장 (21호봉)</div>
                  <div className={`font-bold tabular-nums text-sm mt-0.5 ${getDiffColor(row.m.cumDiffs.manager12)}`}>
                    {formatCurrency(row.m.cumDiffs.manager12, { showSign: true })}
                  </div>
                </div>
                <div className="p-2 bg-white rounded-lg border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 font-medium">
                    과장 (29호봉)
                    {row.m.isRetired?.manager20 && <span className="ml-1 text-[10px] text-slate-500 font-normal">(만 58세 도달)</span>}
                  </div>
                  <div className={`font-bold tabular-nums text-sm mt-0.5 ${getDiffColor(row.m.cumDiffs.manager20)}`}>
                    {formatCurrency(row.m.cumDiffs.manager20, { showSign: true })}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-600 pt-0.5 leading-snug">
                <strong>구간 특징:</strong> {row.note}
              </p>
            </div>
          ))}
        </div>

        {/* 태블릿 및 데스크톱 전용 테이블 */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl hidden sm:block">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-2.5 lg:p-3 whitespace-nowrap">구간</th>
                <th className="p-2.5 lg:p-3 text-right whitespace-nowrap">신입직원 (9호봉)</th>
                <th className="p-2.5 lg:p-3 text-right whitespace-nowrap">대리 (15호봉)</th>
                <th className="p-2.5 lg:p-3 text-right whitespace-nowrap">과장 (21호봉)</th>
                <th className="p-2.5 lg:p-3 text-right whitespace-nowrap">과장 (29호봉)</th>
                <th className="p-2.5 lg:p-3 whitespace-normal min-w-[180px]">구간 수치 특징</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {[
                { label: '5년 경과', m: m5, note: '4(을) 프로필은 정액 비중으로 양(+) 차액, 4(갑) 프로필은 정률 비중으로 음(-) 차액 산출' },
                { label: '10년 경과', m: m10, note: '신입(4을) 양(+) 차액 유지, 대리 프로필 승진 가정 반영에 따른 부호 전환 구간' },
                { label: '15년 경과', m: m15, note: '호봉·등급 상승에 따른 차액 변동 및 과장(29호봉) 프로필 만 58세 도달' },
                { label: '20년 경과', m: m20, note: '명시된 가정 조건 하의 20개년 누적 차액 합산 (변수·할인율 변경 시 변동)' },
              ].map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-2.5 lg:p-3 font-bold text-slate-900 whitespace-nowrap">{row.label}</td>
                  <td className={`p-2.5 lg:p-3 text-right font-bold whitespace-nowrap ${getDiffColor(row.m.cumDiffs.freshman)}`}>
                    {formatCurrency(row.m.cumDiffs.freshman, { showSign: true })}
                  </td>
                  <td className={`p-2.5 lg:p-3 text-right font-bold whitespace-nowrap ${getDiffColor(row.m.cumDiffs.assistant)}`}>
                    {formatCurrency(row.m.cumDiffs.assistant, { showSign: true })}
                  </td>
                  <td className={`p-2.5 lg:p-3 text-right font-bold whitespace-nowrap ${getDiffColor(row.m.cumDiffs.manager12)}`}>
                    {formatCurrency(row.m.cumDiffs.manager12, { showSign: true })}
                  </td>
                  <td className={`p-2.5 lg:p-3 text-right font-bold whitespace-nowrap ${getDiffColor(row.m.cumDiffs.manager20)}`}>
                    {formatCurrency(row.m.cumDiffs.manager20, { showSign: true })}
                    {row.m.isRetired?.manager20 && <span className="ml-1 text-[10px] text-slate-500 font-normal">(만 58세)</span>}
                  </td>
                  <td className="p-2.5 lg:p-3 text-slate-600 font-sans leading-relaxed whitespace-normal break-keep">
                    {row.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. 구조적 특성 요약 (객관적 양면 서술) */}
      <section className="space-y-2 pt-2 border-t border-slate-100">
        <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-600" />
          4. 배분 방식별 수학적 특성 요약
        </h4>
        <div className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/80">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <p>
              <strong>저연차·저호봉 구간 특성:</strong> 기준임금 대비 정액 요소의 비중이 상대적으로 크게 작용하여,
              시나리오 B(정률+차등정액)가 시나리오 A(정률 100%) 대비 높은 환산 인상률 및 양(+)의 누적 차액을 나타내는 수학적 구조를 보입니다.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <p>
              <strong>고연차·고호봉 및 장기 누적 구간 특성:</strong> 기준임금이 높아질수록 정률 요소의 비중이 커지고 등급별 정액 구간이 변동됨에 따라,
              장기 누적 기준에서는 시나리오 A(정률 100%) 대비 음(-)의 차액이 산출되는 경향을 보입니다.
              실제 결과는 향후 연도별 노사 합의 방식, 개인 승진 시점, 물가·할인율에 따라 달라지므로 상단 탭의 <strong>[개인 조건별 시뮬레이션 → 고급 설정]</strong>에서 직접 변수를 조정해 참고하시기 바랍니다.
            </p>
          </div>
        </div>
      </section>
    </article>
  );
};
