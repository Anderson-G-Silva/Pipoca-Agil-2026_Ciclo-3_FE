import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.API_PROXY_TARGET || 'https://pipoca-agil-2026-ciclo-3.onrender.com'

  return {
    plugins: [react()],
    server: {
      // Em desenvolvimento as chamadas para /user/** e /service passam por este proxy.
      // Assim o navegador fala com a mesma origem (sem problema de CORS) e o
      // cookie de sessão (JSESSIONID) devolvido pelo backend fica disponível.
      proxy: {
        '/service': { target: apiTarget, changeOrigin: true, secure: true },
        '/user': {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          cookieDomainRewrite: '',
          configure: (proxy) => {
            // Remove o atributo "Secure" do cookie para funcionar em http://localhost
            proxy.on('proxyRes', (proxyRes) => {
              const cookies = proxyRes.headers['set-cookie']
              if (cookies) {
                proxyRes.headers['set-cookie'] = cookies.map((c) =>
                  c.replace(/;\s*Secure/gi, '').replace(/;\s*SameSite=None/gi, '; SameSite=Lax'),
                )
              }
            })
          },
        },
      },
    },
  }
})
