import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      // MUI v5 icon subpaths ship CommonJS files. Vite 8's dependency optimizer
      // exposes their module object as the default export, which makes React
      // throw "Element type is invalid". Point them at MUI's ESM build instead.
      {
        find: /^@mui\/icons-material\/(?!esm\/)(.*)$/,
        replacement: '@mui/icons-material/esm/$1',
      },
    ],
  },
  server: {
    // Keep the same local URL the app used with Create React App.
    port: 3000,
  },
  test: {
    environment: 'jsdom',
  },
})
