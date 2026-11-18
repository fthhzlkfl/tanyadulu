import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Local dev: run `uvicorn api.index:app --port 8000` alongside `npm run dev`.
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  test: { environment: 'node' },
});
