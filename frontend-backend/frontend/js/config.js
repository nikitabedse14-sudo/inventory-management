import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        login: resolve(__dirname, 'login.html'),
        orgRegister: resolve(__dirname, 'org-register.html'),
        adminDashboard: resolve(__dirname, 'admin-dashboard.html'),
        staffDashboard: resolve(__dirname, 'staff-dashboard.html'),
        studentDashboard: resolve(__dirname, 'student-dashboard.html'),
      },
    },
  },
});