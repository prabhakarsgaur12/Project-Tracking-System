import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/projects': 'http://127.0.0.1:8000',
      '/project_tasks': 'http://127.0.0.1:8000',
      '/developer_tasks': 'http://127.0.0.1:8000',
      '/project_report': 'http://127.0.0.1:8000',
    },
  },
})
