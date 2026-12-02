import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components/ui/Toast'
import { AppDataProvider } from './context/AppDataContext'
import { AppLayout } from './layouts/AppLayout'
import CalendarPage from './pages/CalendarPage'
import DashboardPage from './pages/DashboardPage'
import EditRunPage from './pages/EditRunPage'
import GoalsPage from './pages/GoalsPage'
import NewRunPage from './pages/NewRunPage'
import NotFoundPage from './pages/NotFoundPage'
import RunsPage from './pages/RunsPage'
import SettingsPage from './pages/SettingsPage'
import StatsPage from './pages/StatsPage'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppDataProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="corridas" element={<RunsPage />} />
              <Route path="corridas/nova" element={<NewRunPage />} />
              <Route path="corridas/:id/editar" element={<EditRunPage />} />
              <Route path="calendario" element={<CalendarPage />} />
              <Route path="estatisticas" element={<StatsPage />} />
              <Route path="metas" element={<GoalsPage />} />
              <Route path="configuracoes" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </AppDataProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
