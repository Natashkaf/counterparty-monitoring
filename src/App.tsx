import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { RequireAdmin, RequireAuth } from './components/RequireAuth'
import { AccountPage } from './pages/AccountPage'
import { AdminPage } from './pages/AdminPage'
import { ChangesPage } from './pages/ChangesPage'
import { ContractsPage } from './pages/ContractsPage'
import { CounterpartyPage } from './pages/CounterpartyPage'
import { LiquidatedPage } from './pages/LiquidatedPage'
import { LoginPage } from './pages/LoginPage'
import { SettingsPage } from './pages/SettingsPage'
import { SummariesPage } from './pages/SummariesPage'
import { UploadPage } from './pages/UploadPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/changes" replace />} />
          <Route path="/changes" element={<ChangesPage />} />
          <Route path="/contracts" element={<ContractsPage />} />
          <Route path="/counterparties/:id" element={<CounterpartyPage />} />
          <Route path="/reports/liquidated" element={<LiquidatedPage />} />
          <Route path="/summaries" element={<SummariesPage />} />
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
