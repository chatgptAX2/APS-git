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
  ],
  // 빌드 시점 타임스탬프를 번들에 고정 주입
  // → _worker.js가 배포될 때마다 고유한 ETag 값을 가짐
  // → 같은 배포 내 모든 Worker 인스턴스가 동일한 값 공유 (캐시 무효화 정확)
  define: {
    __BUILD_TS__: JSON.stringify(Date.now().toString(36))
  }
})
