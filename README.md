# Atende Você — Frontend

Frontend do **Atende Você** (React + Vite), responsivo para desktop, notebook, tablet e celular.

## Telas

| Rota        | Tela                               | Figma                               |
| ----------- | ---------------------------------- | ----------------------------------- |
| `/`         | Login                              | Agenda Fácil (Copy) › 1- Login      |
| `/inicio`   | Home (próxima consulta)            | Atende você › Home/Desktop          |
| `/consulta` | Acompanhamento da consulta         | Atende você › AcompanhamentoConsulta/Desktop |

As rotas `/inicio` e `/consulta` exigem login. Se a sessão expirar (401/403), o usuário volta para o login com um aviso.

## Requisitos

- Node.js 20.19+ ou 22.12+ (recomendado: 22 LTS)

## Como rodar

```bash
npm install
npm run dev
```

Abra http://localhost:5173.

Usuário de teste: `cab@exemplo.com` / `Teste1234%`.

> O backend fica no Render (plano gratuito) e "dorme" quando fica parado. A primeira
> requisição pode levar até ~1 minuto; a tela mostra um aviso enquanto isso.

## Scripts

| Comando           | O que faz                                    |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Servidor de desenvolvimento com proxy da API |
| `npm run build`   | Gera a versão de produção em `dist/`         |
| `npm run preview` | Serve o build localmente                     |
| `npm run lint`    | Verifica o código com oxlint                 |

## Integração com a API

- Endpoint: `POST /user/api/auth/login` com corpo `{ "email": "...", "password": "..." }`.
- Sucesso: `200` sem corpo. O backend cria uma **sessão por cookie** (`JSESSIONID`); não há token JWT.
- Falha de credenciais: `403`.
- Agenda do paciente: `GET /service` (usa o cookie da sessão). Retorna uma lista com
  `date`, `time`, `doctorName`, `specialty`, `patientName` e `guidelines`. A tela usa a consulta mais próxima.

### Regras de exibição

- **Data e horário:** `date` + `time` → "30 de nov de 2026, às 14h30".
- **Profissional:** `doctorName` com "Dr." ou "Dra." conforme o gênero provável do primeiro nome (`src/utils/people.js`).
- **Especialidade:** `specialty` (ex.: `GERIATRA` → "Geriatria", em `src/utils/format.js`).
- **Unidade de atendimento:** texto fixo do Figma (`src/components/AppointmentSummary.jsx`).
- **Saudação:** primeiro nome de `patientName`, ou nome composto quando reconhecido (ex.: "Maria Eduarda").
- **Como se preparar:** itens de `guidelines`.
- Botões sem tela ainda (Cancelar consulta, Outros serviços) mostram o aviso "disponível em breve".

Em desenvolvimento, o Vite faz **proxy** de `/user/**` para o backend (veja `vite.config.js`).
Isso evita o bloqueio de CORS (`/service` também passa pelo proxy) e mantém o cookie de sessão na mesma origem.

### Publicação na Vercel

O arquivo `vercel.json` faz a Vercel repassar `/user/**` e `/service` para o backend no Render
(como o proxy do Vite faz em desenvolvimento) e devolve `index.html` nas demais rotas.
Assim não há CORS e o cookie de sessão fica no domínio do front. **Não** defina `VITE_API_URL`
na Vercel (deixe vazia ou remova).

### Produção (outros servidores)

O backend hoje libera CORS com `allowedOrigins("*")` e sem `allowCredentials`, e o Spring
Security não tem `.cors()` habilitado. Para o navegador chamar a API direto de outro domínio
será preciso, no backend:

1. habilitar `http.cors(...)` no `SecurityConfig`;
2. trocar `allowedOrigins("*")` pelo domínio do frontend e ligar `allowCredentials(true)`;
3. enviar o cookie de sessão com `SameSite=None; Secure`.

Alternativa: servir o frontend atrás de um proxy reverso (Nginx, Vercel/Netlify rewrites)
que encaminhe `/user/**` para o backend. Nesse caso deixe `VITE_API_URL` vazio.

Como o app usa rotas no navegador (React Router), o servidor de produção precisa devolver
`index.html` para qualquer rota (fallback de SPA).

Variáveis em `.env.example`.

## Estrutura

```
src/
  components/   Header, LoginForm, AppointmentSummary, AgendaState, Icons
  context/      AuthContext (sessão) e AgendaContext (consultas do paciente)
  pages/        LoginPage, HomePage, AppointmentDetailsPage
  services/     authService (login) e agendaService (GET /service)
  utils/        people (nomes, Dr./Dra.) e format (data, especialidade)
  hooks/        useAccessibility (A−/A+ e alto contraste)
  styles/       global.css (tokens de design e reset)
  assets/       hero-login.svg (imagem provisória)
```

## Imagem do Figma

A foto do casal está como **imagem provisória** (`src/assets/hero-login.svg`). Para usar a
original, exporte-a do Figma (PNG ou WebP, 2x) para `src/assets/hero-login.png` e troque o
`import` em `src/pages/LoginPage.jsx`.

## Acessibilidade

- Rótulos ligados aos campos, mensagens de erro com `aria-describedby` e `aria-live`.
- Botão de mostrar/ocultar senha, link "Pular para o conteúdo" e foco visível.
- Aumentar/diminuir fonte e modo alto contraste (preferência salva no navegador).
- Respeita `prefers-reduced-motion`.
