import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && mode !== 'mock-preview') {
    throw new Error('Only the mock-preview build is available in this stage.');
  }

  return {
    plugins: [react()],
    test: {
      environment: 'jsdom',
      setupFiles: ['tests/setup.ts'],
      include: ['src/**/*.{test,spec}.{ts,tsx}', 'tests/unit/**/*.{test,spec}.{ts,tsx}'],
    },
  };
});
