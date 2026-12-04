import AddIcon from "@mui/icons-material/Add";
import { Alert, Button, Stack } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FarmOverviewBanner } from "../../../../livestockManagement/presentations/components/FarmOverviewBanner";
import { apiHealthRepository } from "../../../model/repositories/HealthRepositoryImpl";
import type {
  CreateVaccinationSchedulePayload,
  UpdateVaccinationScheduleStatusPayload,
} from "../../../model/repositories/HealthRepository";
import {
  readRecords,
  readText,
  type ApiRecord,
} from "../components/apiRecords";
import { CareSummaryCards } from "../components/CareSummaryCards";
import { HealthRecordTabs } from "../components/HealthRecordTabs";
import { ScheduleGuidance } from "../components/ScheduleGuidance";
import { TreatmentLog } from "../components/TreatmentLog";
import { VaccinationScheduleDialogs } from "../components/VaccinationScheduleDialogs";
import { VaccinationScheduleTable } from "../components/VaccinationScheduleTable";

export function VaccinationsTreatmentsView() {
  const { farmId } = useParams<"farmId">();
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState<ApiRecord[]>([]);
  const [vaccineNames, setVaccineNames] = useState<Map<string, string>>(new Map());
  const [addScheduleOpen, setAddScheduleOpen] = useState(false);
  const [completingSchedule, setCompletingSchedule] =
    useState<ApiRecord | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!farmId) {
      setLoading(false);
      setLoadError("A farm must be selected to load vaccination schedules.");
      return;
    }

    setLoading(true);
    setLoadError(null);
    const [scheduleResult, vaccineResult] = await Promise.allSettled([
      apiHealthRepository.listVaccinationSchedules(farmId),
      apiHealthRepository.listVaccines(),
    ]);

    if (scheduleResult.status === "fulfilled") {
      setSchedules(readRecords(scheduleResult.value));
    } else {
      setLoadError(
        scheduleResult.reason instanceof Error
          ? scheduleResult.reason.message
          : "We couldn't load vaccination schedules.",
      );
    }

    if (vaccineResult.status === "fulfilled") {
      const names = new Map(
        readRecords(vaccineResult.value).flatMap((vaccine) => {
          const id = readText(vaccine, "vaccine_id", "id");
          const name = readText(vaccine, "vaccine_name", "name", "label");
          return id && name ? [[id, name] as [string, string]] : [];
        }),
      );
      setVaccineNames(names);
    }

    setLoading(false);
  }, [farmId]);

  useEffect(() => {
    void load();
  }, [load]);

  const dueCount = schedules.filter((schedule) => {
    const status = readText(schedule, "status")?.toLowerCase();
    return status !== "done" && status !== "completed";
  }).length;

  const createSchedule = async (
    payload: CreateVaccinationSchedulePayload,
  ): Promise<boolean> => {
    if (!farmId) return false;
    setSavingSchedule(true);
    setScheduleError(null);
    try {
      await apiHealthRepository.createVaccinationSchedule(farmId, payload);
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

  const updateSchedule = async (
    scheduleId: string,
    payload: UpdateVaccinationScheduleStatusPayload,
  ): Promise<boolean> => {
    if (!farmId) return false;
    setSavingSchedule(true);
    setScheduleError(null);
    try {
      await apiHealthRepository.updateVaccinationScheduleStatus(
        farmId,
        scheduleId,
        payload,
      );
      await load();
      return true;
    } catch (error) {
      setScheduleError(
        error instanceof Error
          ? error.message
          : "We couldn't update the vaccination schedule.",
      );
      return false;
    } finally {
      setSavingSchedule(false);
    }
  };

  const markScheduleDone = (
    schedule: ApiRecord,
    completion: Omit<UpdateVaccinationScheduleStatusPayload, "status">,
  ) => {
    const scheduleId = readText(
      schedule,
      "vaccination_schedule_id",
      "schedule_id",
      "id",
    );
    if (!scheduleId) {
      setScheduleError("The selected schedule does not have an ID.");
      return Promise.resolve(false);
    }

    return updateSchedule(scheduleId, { status: "done", ...completion });
  };

  return (
    <Stack spacing={2.5} useFlexGap>
      <FarmOverviewBanner
        title="Vaccinations & treatments"
        titleComponent="h1"
        description="Review care actions separately from planned vaccinations and administered doses."
        action={
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            alignItems={{ xs: "flex-end", sm: "center" }}
          >
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              disabled
              title="Treatment logging is not supported by the current API."
              sx={{
                whiteSpace: "nowrap",
                "&.Mui-disabled": {
                  bgcolor: "rgba(255,255,255,0.94)",
                  color: "primary.main",
                  border: "1px solid rgba(22,61,41,0.18)",
                  boxShadow: "none",
                  opacity: 1,
                },
              }}
            >
              Log treatment
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setAddScheduleOpen(true)}
              sx={{ whiteSpace: "nowrap" }}
            >
              Add vaccination schedule
            </Button>
          </Stack>
        }
      />

      <HealthRecordTabs
        onObservationsClick={() => navigate(`/farms/${farmId}/health-records`)}
      />

      {loading && (
        <Alert severity="info">
          Loading vaccination schedules and vaccine catalog…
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

      <CareSummaryCards scheduleCount={schedules.length} dueCount={dueCount} />

      <VaccinationScheduleTable
        schedules={schedules}
        vaccineNames={vaccineNames}
        loading={loading}
        onMarkDone={(schedule) => {
          setScheduleError(null);
          setCompletingSchedule(schedule);
        }}
      />
      <TreatmentLog />
      <ScheduleGuidance />
      <VaccinationScheduleDialogs
        addOpen={addScheduleOpen}
        completingSchedule={completingSchedule}
        vaccineNames={vaccineNames}
        saving={savingSchedule}
        error={scheduleError}
        onCloseAdd={() => setAddScheduleOpen(false)}
        onCloseCompletion={() => setCompletingSchedule(null)}
        onCreate={createSchedule}
        onMarkDone={markScheduleDone}
      />
    </Stack>
  );
}
