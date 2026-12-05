import { Alert, Button, Stack } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import type { AppLayoutViewModel } from "../../../../../app/layout/useAppLayoutViewModel";
import { FarmOverviewBanner } from "../../../../livestockManagement/presentations/components/FarmOverviewBanner";
import type { VaccineCatalogResponse } from "../../../model/entities/HealthCatalog";
import type {
  VaccinationRecordCreate,
  VaccinationRecordListResponse,
} from "../../../model/entities/vaccinationScheduleDTO";
import { healthCatalogRepositoriesImpl } from "../../../model/repositories/healthCatalogRepositoriesImpl";
import { vaccinationScheduleRepositoriesImpl } from "../../../model/repositories/vaccinationScheduleRepositoriesImpl";
import type { VaccinationScheduleCreate } from "../../../model/entities/vaccinationScheduleDTO";
import {
  readRecords,
  readText,
  type ApiRecord,
} from "../components/apiRecords";
import { CareSummaryCards } from "../components/CareSummaryCards";
import { HealthRecordTabs } from "../components/HealthRecordTabs";
import { VaccinationLog } from "../components/VaccinationLog";
import { VaccinationScheduleDialogs } from "../components/VaccinationScheduleDialogs";
import { VaccinationScheduleTable } from "../components/VaccinationScheduleTable";
import dashboardContentBackground from "../../../../dashboard/presentation/assets/dashboard-content-background.png";

export function VaccinationsTreatmentsView() {
  const appVm = useOutletContext<AppLayoutViewModel>();
  const { farmId } = useParams<"farmId">();
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState<ApiRecord[]>([]);
  const [vaccinationRecords, setVaccinationRecords] =
    useState<VaccinationRecordListResponse | null>(null);
  const [vaccineNames, setVaccineNames] = useState<Map<string, string>>(new Map());
  const [vaccineCatalog, setVaccineCatalog] = useState<VaccineCatalogResponse[]>([]);
  const [addScheduleOpen, setAddScheduleOpen] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [savingRecord, setSavingRecord] = useState(false);
  const [recordCreateError, setRecordCreateError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [recordsError, setRecordsError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!farmId) {
      setLoading(false);
      setLoadError("A farm must be selected to load vaccination schedules.");
      return;
    }

    setLoading(true);
    setLoadError(null);
    setRecordsError(null);
    try {
      const [scheduleResult, recordsResult, vaccineResult] = await Promise.allSettled([
        vaccinationScheduleRepositoriesImpl.listSchedules(farmId),
        vaccinationScheduleRepositoriesImpl.listRecords(farmId),
        healthCatalogRepositoriesImpl.getVaccines(),
      ]);
      setVaccineCatalog(
        vaccineResult.status === "fulfilled" ? vaccineResult.value.data : [],
      );
      if (recordsResult.status === "fulfilled") {
        setVaccinationRecords(recordsResult.value);
      } else {
        setVaccinationRecords(null);
        setRecordsError(
          recordsResult.reason instanceof Error
            ? recordsResult.reason.message
            : "We couldn't load vaccination records.",
        );
      }
      if (scheduleResult.status === "fulfilled") {
        setSchedules(readRecords(scheduleResult.value));
      } else {
        throw scheduleResult.reason;
      }
      if (vaccineResult.status === "fulfilled") {
        setVaccineNames(
          new Map(
            vaccineResult.value.data.map((vaccine) => [
              vaccine.vaccine_id,
              vaccine.name,
            ]),
          ),
        );
      }
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "We couldn't load vaccination schedules.",
      );
    } finally {
      setLoading(false);
    }
  }, [farmId]);

  useEffect(() => {
    void load();
  }, [load]);

  const dueCount = schedules.filter((schedule) => {
    const status = readText(schedule, "status")?.toLowerCase();
    return status !== "done" && status !== "completed";
  }).length;

  const createSchedule = async (
    payload: VaccinationScheduleCreate,
  ): Promise<boolean> => {
    if (!appVm.permissions.canCreateCareSchedules) {
      setScheduleError("Only farm owners can create vaccination schedules.");
      return false;
    }
    if (!farmId) return false;
    setSavingSchedule(true);
    setScheduleError(null);
    try {
      await vaccinationScheduleRepositoriesImpl.createSchedule(farmId, payload);
      setAddScheduleOpen(false);
      await load();
      return true;
    } catch (error) {
      setScheduleError(
        error instanceof Error
          ? error.message
          : "We couldn't create the vaccination schedule.",
      );
      return false;
    } finally {
      setSavingSchedule(false);
    }
  };

  const createVaccinationRecord = async (
    payload: VaccinationRecordCreate,
  ): Promise<boolean> => {
    if (!farmId) return false;
    setSavingRecord(true);
    setRecordCreateError(null);
    try {
      await vaccinationScheduleRepositoriesImpl.createRecord(farmId, payload);
      await load();
      return true;
    } catch (error) {
      setRecordCreateError(
        error instanceof Error
          ? error.message
          : "We couldn't create the vaccination record.",
      );
      return false;
    } finally {
      setSavingRecord(false);
    }
  };

  return (
    <Stack
      spacing={2.5}
      useFlexGap
      sx={{
        mx: { xs: -2, md: -4 },
        mt: { xs: -2, md: -4 },
        minHeight: "100%",
        p: { xs: 2, md: 4 },
        backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.78), rgba(247, 248, 242, 0.88)), url(${dashboardContentBackground})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    >
      <FarmOverviewBanner
        title="Vaccinations & treatments"
        titleComponent="h1"
        description="Review care actions separately from planned vaccinations and administered doses."
      />

      <HealthRecordTabs
        onObservationsClick={() => navigate(`/farms/${farmId}/health-records`)}
      />

      {loading && (
        <Alert severity="info">
          Loading vaccination schedules…
        </Alert>
      )}
      {loadError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void load()}>
              Retry
            </Button>
          }
        >
          {loadError}
        </Alert>
      )}

      <CareSummaryCards
        dueCount={dueCount}
        vaccinationRecordCount={vaccinationRecords?.meta.total ?? 0}
      />

      <VaccinationScheduleTable
        schedules={schedules}
        vaccineNames={vaccineNames}
        loading={loading}
        onAddSchedule={
          appVm.permissions.canCreateCareSchedules
            ? () => setAddScheduleOpen(true)
            : undefined
        }
      />
      <VaccinationLog
        farmId={farmId ?? ""}
        response={vaccinationRecords}
        vaccineNames={vaccineNames}
        vaccineCatalog={vaccineCatalog}
        schedules={schedules}
        loading={loading}
        error={recordsError}
        saving={savingRecord}
        createError={recordCreateError}
        onCreate={createVaccinationRecord}
      />
      <VaccinationScheduleDialogs
        farmId={farmId ?? ""}
        addOpen={
          addScheduleOpen && appVm.permissions.canCreateCareSchedules
        }
        completingSchedule={null}
        vaccineCatalog={vaccineCatalog}
        saving={savingSchedule}
        error={scheduleError}
        onCloseAdd={() => setAddScheduleOpen(false)}
        onCreate={createSchedule}
      />
    </Stack>
  );
}
