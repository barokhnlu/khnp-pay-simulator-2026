/// <reference types="vitest" />
import fs from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Windows Junction / Symlink 경로(예: C:\Data -> D:\Data)에서 실행 시
// process.cwd()와 모듈 realpath 불일치로 Vite 트랜스파일 누락 및 esbuild 캐시 오류가 발생하는 문제 방지
const resolvedRoot = fs.realpathSync(process.cwd());
if (resolvedRoot !== process.cwd()) {
  process.chdir(resolvedRoot);
}

// https://vite.dev/config/
export default defineConfig({
  root: resolvedRoot,
  plugins: [react()],
  base: './', // 상대 경로로 설정하여 GitHub Pages 및 서브패스 배포 완벽 호환
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
