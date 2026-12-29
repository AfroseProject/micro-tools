import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'public/vendor/**',
    'security/**',
    'playwright-report/**',
    'test-results/**',
    '.agents/**',
  ]),
  {
    rules: {
      // Standard Next.js client-hydration syncs (localStorage, navigator.onLine, browser API probes)
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);

export default eslintConfig;