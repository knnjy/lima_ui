import { Routes, Route, Navigate, useOutletContext } from 'react-router-dom';
import { Alert, CircularProgress, Stack, Typography } from '@mui/material';
import LandingPage from '../../features/landing/views/pages/LandingPage';
import VerifyEmailPage from '../../features/authentication/views/pages/VerifyEmailPage';
import OnboardingPage from '../../features/authentication/views/pages/OnboardingPage';
import OnboardingPhotoPage from '../../features/authentication/views/pages/OnboardingPhotoPage';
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
import { supabaseFarmsRepository } from '../../features/farm/model/repositories/supabaseFarmsRepository';
import { FarmProfileView } from '../../features/farmprofile/presentations/view/FarmProfileView';
import type { AppLayoutViewModel } from '../layout/useAppLayoutViewModel';

function OwnerOnlyFarmSettingsRoute() {
  const appVm = useOutletContext<AppLayoutViewModel>();

  if (appVm.farmListLoading) {
    return (
      <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ minHeight: 320 }}>
        <CircularProgress size={32} />
        <Typography role="status">Checking farm permissions…</Typography>
      </Stack>
    );
  }

  if (appVm.farmListError) {
    return <Alert severity="error">{appVm.farmListError}</Alert>;
  }

  if (!appVm.permissions.canManageFarmSettings) {
    return <Navigate to={appVm.farmId ? `/farms/${appVm.farmId}/dashboard` : "/home"} replace />;
  }

  return <FarmProfileView />;
}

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
      <Route path="/onboarding/photo" element={<OnboardingPhotoPage />} />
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
        <Route path="settings" element={<OwnerOnlyFarmSettingsRoute />} />
        <Route
          path="settings/profile"
          element={<ProfilePage workspaceLayout />}
        />
      </Route>
      <Route path="/profile" element={<ProfilePage />} />

      {/* Fallback */}
      <Route path="*" element={<PlaceholderPage title="Page not found" description="The page you requested does not exist." />} />
    </Routes>
  );
}
