import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Header from './components/Header.jsx'
import { AgendaProvider, useAgenda } from './context/AgendaContext.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { useAccessibility } from './hooks/useAccessibility.js'
import AppointmentDetailsPage from './pages/AppointmentDetailsPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'

function PublicLayout({ a11y }) {
  const { session } = useAuth()
  if (session) return <Navigate to="/inicio" replace />
  return (
    <>
      <Header a11y={a11y} brand="Atende Você" showLogo />
      <Outlet />
    </>
  )
}

function PrivateHeader({ a11y }) {
  const { session, signOut } = useAuth()
  const { patientName } = useAgenda()
  // Nome vindo do login (userName); se o backend não enviar, usa o nome do paciente da agenda
  const userName = session?.userName || patientName
  return <Header a11y={a11y} brand="Atende Você" userName={userName} onLogout={() => signOut()} />
}

function PrivateLayout({ a11y }) {
  const { session } = useAuth()
  if (!session) return <Navigate to="/" replace />
  return (
    <AgendaProvider>
      <PrivateHeader a11y={a11y} />
      <Outlet />
    </AgendaProvider>
  )
}

export default function App() {
  const a11y = useAccessibility()

  return (
    <BrowserRouter>
      <AuthProvider>
        <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
        <Routes>
          <Route element={<PublicLayout a11y={a11y} />}>
            <Route index element={<LoginPage />} />
          </Route>
          <Route element={<PrivateLayout a11y={a11y} />}>
            <Route path="/inicio" element={<HomePage />} />
            <Route path="/consulta" element={<AppointmentDetailsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
