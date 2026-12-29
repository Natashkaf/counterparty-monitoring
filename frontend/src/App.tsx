import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { RequireAdmin, RequireAuth } from './components/RequireAuth'
import { AccountPage } from './pages/AccountPage'
import { AdminPage } from './pages/AdminPage'
import { ChangesPage } from './pages/ChangesPage'
import { ContractsPage } from './pages/ContractsPage'
import { CounterpartyPage } from './pages/CounterpartyPage'
import { DashboardPage } from './pages/DashboardPage'
import { LiquidatedPage } from './pages/LiquidatedPage'
import { LoginPage } from './pages/LoginPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { ReportsPage } from './pages/ReportsPage'
import { SettingsPage } from './pages/SettingsPage'
import { UploadPage } from './pages/UploadPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/changes" element={<ChangesPage />} />
          <Route path="/contracts" element={<ContractsPage />} />
          <Route path="/counterparties/:id" element={<CounterpartyPage />} />
          <Route path="/reports/liquidated" element={<LiquidatedPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/summaries" element={<Navigate to="/reports" replace />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/uploads" element={<UploadPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
