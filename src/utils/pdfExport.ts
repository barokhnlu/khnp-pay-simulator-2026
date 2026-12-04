import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { SimulationResult } from '../types';

export interface ExportPdfOptions {
  elementId: string;
  result: SimulationResult;
  customFileName?: string;
}

export function buildPdfDisclaimerText(discountRatePct = 0): string {
  if (discountRatePct > 0) {
    return `※ 비공식 가정 기반 추정치 (연 ${discountRatePct.toFixed(1)}% 할인 적용 / 실제 지급액 및 노사 공식 산출과 무관)`;
  }
  return '※ 비공식 가정 기반 추정치 (화폐가치 미반영 / 실제 지급액 및 노사 공식 산출과 무관)';
}

/**
 * 한글 폰트 깨짐 방지를 위해 오프스크린 Canvas로 면책 푸터 이미지를 생성합니다.
 */
function createFooterImageData(disclaimerText: string, pageNum: number, totalPages: number): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.lineTo(canvas.width, 1);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '600 22px Pretendard, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(disclaimerText, 24, canvas.height / 2);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 20px Pretendard, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${pageNum} / ${totalPages}`, canvas.width - 24, canvas.height / 2);

  return canvas.toDataURL('image/png');
}

/**
 * 한글 폰트 깨짐 방지를 위해 반투명 대각선 면책 워터마크 PNG를 생성합니다.
 */
function createWatermarkImageData(): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((-28 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.065)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '700 44px Pretendard, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.fillText('비공식 참고용 시뮬레이션', 0, -28);
  ctx.font = '600 28px Pretendard, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.fillText('가정 기반 추정치 · 실제 지급액 및 노사 공식 산출과 무관', 0, 28);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

/**
 * #pdf-export-area 또는 #pdf-benchmark-area 요소를 A4 세로 규격 고해상도 PDF로 내보냅니다.
 * - 매 페이지마다 반투명 면책 워터마크와 하단 면책 푸터를 강제 삽입합니다.
 */
export async function exportToPdf({ elementId, result, customFileName }: ExportPdfOptions): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element with id #${elementId} not found`);
  }

  const { input } = result;
  const gradeLabel = input.grade === '4EUL' ? '4(을)' : '4(갑)';
  const defaultFileName = `khnp-pay-simulator-2026_${gradeLabel}_${input.step}호봉_${input.birthYear}_비공식참고용.pdf`;
  const fileName = customFileName ?? defaultFileName;
  const discountRatePct = result.effectiveParams?.discountRatePct ?? input.customParams?.discountRatePct ?? 0;
  const disclaimerText = buildPdfDisclaimerText(discountRatePct);

  // html2canvas 고해상도 스케일링
  const fullCanvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
    windowWidth: element.scrollWidth,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210; // A4 width in mm
  const pageHeight = 297; // A4 height in mm
  const marginX = 10;
  const marginTop = 10;
  const footerHeight = 9;
  const marginBottom = 6;
  const contentWidthMm = pageWidth - marginX * 2;
  const contentHeightMm = pageHeight - marginTop - footerHeight - marginBottom;

  // 원본 캔버스에서 1페이지에 들어갈 픽셀 높이 계산
  const pxPerMm = fullCanvas.width / contentWidthMm;
  const pageSliceHeightPx = Math.floor(contentHeightMm * pxPerMm);
  const totalPages = Math.max(1, Math.ceil(fullCanvas.height / pageSliceHeightPx));

  const watermarkImg = createWatermarkImageData();

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    if (pageIdx > 0) {
      pdf.addPage();
    }

    const srcY = pageIdx * pageSliceHeightPx;
    const sliceH = Math.min(pageSliceHeightPx, fullCanvas.height - srcY);

    // 페이지별 캔버스 슬라이스 생성 (페이지 경계 겹침 및 푸터 침범 원천 방지)
    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = fullCanvas.width;
    sliceCanvas.height = sliceH;
    const sliceCtx = sliceCanvas.getContext('2d');
    if (sliceCtx) {
      sliceCtx.fillStyle = '#ffffff';
      sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      sliceCtx.drawImage(
        fullCanvas,
        0,
        srcY,
        fullCanvas.width,
        sliceH,
        0,
        0,
        fullCanvas.width,
        sliceH
      );
    }

    const sliceHeightMm = sliceH / pxPerMm;
    pdf.addImage(
      sliceCanvas.toDataURL('image/png'),
      'PNG',
      marginX,
      marginTop,
      contentWidthMm,
      sliceHeightMm
    );

    // 매 페이지 반투명 대각선 면책 워터마크 삽입
    if (watermarkImg) {
      pdf.addImage(watermarkImg, 'PNG', 20, 48, 170, 170);
    }

    // 매 페이지 하단 면책 푸터 삽입
    const footerImg = createFooterImageData(disclaimerText, pageIdx + 1, totalPages);
    if (footerImg) {
      pdf.addImage(
        footerImg,
        'PNG',
        marginX,
        pageHeight - footerHeight - marginBottom + 1,
        contentWidthMm,
        footerHeight
      );
    }
  }

  pdf.save(fileName);
}
