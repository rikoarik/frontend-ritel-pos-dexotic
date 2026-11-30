import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && mode !== 'mock-preview') {
    throw new Error('Only the mock-preview build is available in this stage.');
  }

  const pwaEnabled = command === 'build' && mode === 'mock-preview';

  return {
    plugins: [
      react(),
      ...(pwaEnabled
        ? [
            VitePWA({
              strategies: 'injectManifest',
              registerType: 'prompt',
              filename: 'sw.ts',
              srcDir: 'src',
              manifest: false,
              injectManifest: {
                globPatterns: ['**/*.{js,css,html,woff,woff2,webp,png,svg,json}'],
                maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
              },
              devOptions: { enabled: false },
            }),
          ]
        : []),
    ],
    test: {
      environment: 'jsdom',
      setupFiles: ['tests/setup.ts'],
      include: ['src/**/*.{test,spec}.{ts,tsx}', 'tests/unit/**/*.{test,spec}.{ts,tsx}'],
    },
  };
});
