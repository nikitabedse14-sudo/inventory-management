import { resolve } from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        login: resolve(__dirname, 'login.html'),
        admin: resolve(__dirname, 'admin-dashboard.html'),
        staff: resolve(__dirname, 'staff-dashboard.html'),
        student: resolve(__dirname, 'student-dashboard.html'),
      },
    },
  },
})