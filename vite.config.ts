import build from '@hono/vite-build/cloudflare-pages'
import devServer from '@hono/vite-dev-server'
import adapter from '@hono/vite-dev-server/cloudflare'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    build({
      // /index.html을 exclude에서 제거 — Worker가 / 경로를 직접 처리
      exclude: ['/fonts/*', '/static/*'],
    }),
    devServer({
      adapter,
      entry: 'src/index.tsx'
    })
  ]
})
