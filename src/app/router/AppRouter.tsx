import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '../../features/landing/views/pages/LandingPage';
import VerifyEmailPage from '../../features/authentication/views/pages/VerifyEmailPage';
import OnboardingPage from '../../features/authentication/views/pages/OnboardingPage';
import PlaceholderPage from '../../shared/components/PlaceholderPage';
import { YourFarmsRoute } from '../../features/farm/presentation/view/YourFarmsRoute';
import { DashboardView } from '../../features/dashboard/presentation/views/DashboardView';
import { AppLayout } from '../layout/AppLayout';
import { AnimalView } from '../../features/livestockManagement/animal/presentations/view/AnimalView';
import { AnimalSpeciesView } from '../../features/livestockManagement/animal/presentations/view/AnimalSpeciesView';
import { AnimalRecordView } from '../../features/livestockManagement/animal/presentations/view/AnimalRecordView';
import { AnimalGroupView } from '../../features/livestockManagement/animalGroup/presentations/view/AnimalGroupView';
import { AnimalGroupDetailView } from '../../features/livestockManagement/animalGroup/presentations/view/AnimalGroupDetailView';
import { LivestockManagementView } from '../../features/livestockManagement/presentations/views/LivestockManagementView';
import { HealthObservationsView } from '../../features/health/presentations/healthObservations/views/HealthObservationsView';
import { VaccinationsTreatmentsView } from '../../features/health/presentations/vaccinationsTreatments/views/VaccinationsTreatmentsView';
import ProfilePage from '../../features/profile/presentation/ProfilePage';
import { FarmProfileView } from '../../features/farmprofile/presentations/view/FarmProfileView';
import { supabaseFarmsRepository } from '../../features/farm/model/repositories/supabaseFarmsRepository';

export default function AppRouter() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />

      {/* Authentication */}
      <Route path="/login" element={<Navigate to="/?auth=sign-in" replace />} />
      <Route path="/register" element={<Navigate to="/?auth=sign-up" replace />} />
      <Route path="/forgot-password" element={<PlaceholderPage title="Forgot password" description="Password recovery flow (placeholder)." />} />
      <Route path="/reset-password" element={<PlaceholderPage title="Reset password" description="Set a new password (placeholder)." />} />
      <Route
        path="/verify-email"
        element={
          <>
            <LandingPage />
            <VerifyEmailPage />
          </>
        }
      />

      {/* Onboarding & authenticated (placeholders for now) */}
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/home" element={<YourFarmsRoute />} />
      <Route path="/farms/new" element={<PlaceholderPage title="Add Farm" />} />
      
      <Route path="/farms/:farmId" element={<AppLayout farmsRepository={supabaseFarmsRepository} />}>
        <Route path="dashboard" element={<DashboardView />} />
        <Route path="livestock" element={<LivestockManagementView />}>
          <Route index element={<AnimalView />} />
          <Route path="animals/:speciesId/:animalId" element={<AnimalRecordView />} />
          <Route path="animals/:speciesId" element={<AnimalSpeciesView />} />
          <Route path="animal-groups/:groupId" element={<AnimalGroupDetailView />} />
          <Route path="animal-groups" element={<AnimalGroupView />} />
        </Route>
        <Route path="health-records" element={<HealthObservationsView />} />
        <Route path="health-records/treatments-vaccinations" element={<VaccinationsTreatmentsView />} />
        <Route path="settings" element={<FarmProfileView />} />
        <Route path="daily-activities" element={<DashboardView/>} />
        <Route path="feed-inventory" element={<DashboardView/>} />
        <Route path="sales-expenses" element={<DashboardView/>} />
        <Route path="ai-insights" element={<DashboardView/>} />
        <Route path="reports" element={<DashboardView/>} />
        <Route path="announcements" element={<DashboardView/>} />
      </Route>
      <Route path="/profile" element={<ProfilePage />} />

      {/* Fallback */}
      <Route path="*" element={<PlaceholderPage title="Page not found" description="The page you requested does not exist." />} />
    </Routes>
  );
}
