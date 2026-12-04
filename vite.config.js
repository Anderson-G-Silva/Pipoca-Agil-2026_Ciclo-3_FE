import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.API_PROXY_TARGET || 'https://pipoca-agil-2026-ciclo-3.onrender.com'

  // Em desenvolvimento as chamadas para /user/** e /service passam por este proxy.
  // Assim o navegador fala com a mesma origem (sem CORS) e o cookie de sessão
  // (JSESSIONID) devolvido pelo backend fica disponível em http://localhost.
  const backendProxy = {
    target: apiTarget,
    changeOrigin: true,
    secure: true,
    cookieDomainRewrite: '',
    configure: (proxy) => {
      // Remove o cabeçalho Origin: a chamada vira servidor-a-servidor e o backend
      // não aplica a regra de CORS (que só libera as origens configuradas no Render).
      proxy.on('proxyReq', (proxyReq) => {
        proxyReq.removeHeader('origin')
        proxyReq.removeHeader('referer')
      })
      // Remove "Secure" e troca SameSite=None por Lax para o cookie funcionar em http://localhost
      proxy.on('proxyRes', (proxyRes) => {
        const cookies = proxyRes.headers['set-cookie']
        if (cookies) {
          proxyRes.headers['set-cookie'] = cookies.map((c) =>
            c.replace(/;\s*Secure/gi, '').replace(/;\s*SameSite=None/gi, '; SameSite=Lax'),
          )
        }
      })
    },
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/user': backendProxy,
        '/service': backendProxy,
      },
    },
  }
})
