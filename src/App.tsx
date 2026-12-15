import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppDashboardPage } from './components/app/AppDashboardPage';
import { AppSetupPage } from './components/app/AppSetupPage';
import { AppShell } from './components/app/AppShell';
import { DevicePreview } from './components/app/DevicePreview';
import { ContactsForm } from './components/ContactsForm';
import { HistoryView } from './components/HistoryView';
import { CareCueProvider } from './context/CareCueContext';
import { LandingPage } from './pages/LandingPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route
          path="/app"
          element={
            <CareCueProvider>
              <AppShell />
            </CareCueProvider>
          }
        >
          <Route index element={<DevicePreview />} />
          <Route path="dashboard" element={<AppDashboardPage />} />
          <Route path="setup" element={<AppSetupPage />} />
          <Route path="contacts" element={<ContactsForm />} />
          <Route path="history" element={<HistoryView />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
