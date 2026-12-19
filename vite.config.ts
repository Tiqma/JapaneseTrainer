import { defineConfig, loadEnv, type ViteDevServer, type PreviewServer } from 'vite'
import react from '@vitejs/plugin-react'
import { createTutor } from './server/tutor.ts'

export default defineConfig(({ mode }) => {
  const tutor = createTutor({ ...loadEnv(mode, process.cwd(), ['TIQMA_', 'OPENAI_API_KEY']), ...process.env })
  function register(server: ViteDevServer | PreviewServer) {
    server.middlewares.use('/api/tutor', tutor)
  }
  return {
    plugins: [react(), { name: 'tiqma-tutor', configureServer: register, configurePreviewServer: register }],
  }
})
