import { Alert, Box, Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate, useOutletContext } from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../app/layout/useAppLayoutViewModel";
import { DashboardOverviewBanner } from "../components/DashboardOverviewBanner";
import { DashboardReportsList } from "../components/DashboardReportsList";
import { DashboardScheduleCard } from "../components/DashboardScheduleCard";
import { LivestockAnalysisCard } from "../components/LivestockAnalysisCard";
import { useDashboardViewModel } from "../viewmodel/useDashboardViewModel";
import contentBackground from "../assets/dashboard-content-background.png";

function requireFarmId(farmId: string | undefined): string {
  if (!farmId) {
    throw new Error("DashboardView requires a farmId route parameter.");
  }
  return farmId;
}

export function DashboardView() {
  const { t } = useTranslation("ui");
  const vm = useOutletContext<AppLayoutViewModel>();
  const navigate = useNavigate();
  const farmId = requireFarmId(vm.farmId);
  const dashboard = useDashboardViewModel(farmId);

  return (
    <Box
      sx={{
        mx: { xs: -2, md: -4 },
        mt: { xs: -2, md: -4 },
        minHeight: "100%",
        backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.78), rgba(247, 248, 242, 0.88)), url(${contentBackground})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    >
      <DashboardOverviewBanner farmName={vm.farmProfile.name} />
      <Box
        sx={{
          width: "100%",
          maxWidth: 1320,
          mx: "auto",
          p: { xs: 1.5, sm: 2, md: 2.5 },
        }}
      >
        {dashboard.loadErrors.length > 0 && (
          <Alert
            severity="warning"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void dashboard.retry()}
              >
                {t("common.retry")}
              </Button>
            }
            sx={{ mb: 1.75, fontSize: 11 }}
          >
            {t("dashboard.loadWarning")} {dashboard.loadErrors.join(" · ")}
          </Alert>
        )}
        <LivestockAnalysisCard
          totalAnimals={dashboard.totalAnimalCount}
          animalGroups={dashboard.animalGroups}
          observationCount={dashboard.observationCount}
          activeObservations={dashboard.activeObservations}
          loading={dashboard.loading}
          onSelectAnimalGroup={(speciesId, speciesName) =>
            navigate(
              `/farms/${farmId}/livestock/animals/${encodeURIComponent(speciesId)}?name=${encodeURIComponent(speciesName)}`,
            )
          }
          onReviewObservations={() =>
            navigate(`/farms/${farmId}/health-records`)
          }
        />
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.1fr 0.9fr" },
            gap: 1.75,
            mt: 1.75,
            alignItems: "start",
          }}
        >
          <DashboardReportsList
            farmId={farmId}
            animalCount={dashboard.totalAnimalCount}
            animalGroups={dashboard.animalGroups}
          />
          <DashboardScheduleCard
            farmId={farmId}
            reminders={dashboard.reminders}
            loading={dashboard.loading}
          />
        </Box>
      </Box>
    </Box>
  );
}
