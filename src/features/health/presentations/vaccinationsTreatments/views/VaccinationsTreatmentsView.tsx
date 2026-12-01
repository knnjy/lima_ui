import AddIcon from "@mui/icons-material/Add";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FarmOverviewBanner } from "../../../../livestockManagement/presentations/components/FarmOverviewBanner";
import { apiHealthRepository } from "../../../model/repositories/apiHealthRepository";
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
import { ScheduleGuidance } from "../components/ScheduleGuidance";
import { TreatmentLog } from "../components/TreatmentLog";
import { VaccinationScheduleDialogs } from "../components/VaccinationScheduleDialogs";
import { VaccinationScheduleTable } from "../components/VaccinationScheduleTable";

export function VaccinationsTreatmentsView() {
  const { farmId } = useParams<"farmId">();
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
    <Stack spacing={2.5}>
      <FarmOverviewBanner
        title="Health records"
        description="Monitor observations, treatments, and vaccinations across your farm."
      />

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography variant="overline" color="text.secondary" fontWeight={700}>
            Health &amp; care / Care records
          </Typography>
          <Typography variant="h5" component="h1" fontWeight={700} color="primary">
            Vaccinations &amp; treatments
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Review care actions separately from planned vaccinations and
            administered doses.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} disabled>
          Log treatment
        </Button>
      </Stack>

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
        onCreate={() => {
          setScheduleError(null);
          setAddScheduleOpen(true);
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
