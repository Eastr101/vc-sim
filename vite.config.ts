/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site at https://<user>.github.io/vc-sim/
  base: '/vc-sim/',
  test: {
    include: ['src/**/*.test.ts'],
  },
})
