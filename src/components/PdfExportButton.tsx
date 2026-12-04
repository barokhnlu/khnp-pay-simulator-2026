import React, { useState } from 'react';
import { Download, Loader2, CheckCircle2 } from 'lucide-react';
import { SimulationResult } from '../types';
import { exportToPdf } from '../utils/pdfExport';

interface PdfExportButtonProps {
  elementId: string;
  result: SimulationResult;
  customFileName?: string;
}

export const PdfExportButton: React.FC<PdfExportButtonProps> = ({ elementId, result, customFileName }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleExport = async () => {
    if (isExporting) return;
    try {
      setIsExporting(true);
      await exportToPdf({ elementId, result, customFileName });
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('PDF 내보내기 중 오류가 발생했습니다.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] border border-slate-700"
    >
      {isExporting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
          <span>PDF 리포트 생성 중...</span>
        </>
      ) : isSuccess ? (
        <>
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>다운로드 완료!</span>
        </>
      ) : (
        <>
          <Download className="w-4 h-4 text-blue-400" />
          <span>결과 리포트 PDF 다운로드</span>
        </>
      )}
    </button>
  );
};
