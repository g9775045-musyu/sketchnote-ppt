import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 빌드 및 개발 서버 설정
export default defineConfig({
  plugins: [react()],
});
