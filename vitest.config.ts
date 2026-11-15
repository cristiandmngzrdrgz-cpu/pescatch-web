import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    setupFiles: ['src/__tests__/setup.ts'],
    env: {
      TURSO_DATABASE_URL: 'file::memory:',
      ADMIN_SECRET: 'test-admin-secret',
    },
    testTimeout: 60000,
    // En Windows, 19 ficheros en paralelo se comen la CPU y los imports pesados
    // (googleapis en las rutas de sync) pueden pasarse del timeout. Limitar
    // workers estabiliza la suite sin alargarla.
    maxWorkers: 4,
  },
})
