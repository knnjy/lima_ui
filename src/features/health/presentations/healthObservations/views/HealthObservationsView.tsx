import AddIcon from "@mui/icons-material/Add";
import { Alert, Box, Button, Stack } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FarmOverviewBanner } from "../../../../livestockManagement/presentations/components/FarmOverviewBanner";
import type {
  HealthObservationApiRecord,
  HealthObservationDetailApiResponse,
} from "../../../model/entities/HealthObservation";
import { apiHealthRepository } from "../../../model/repositories/apiHealthRepository";
import { HealthObservationDetailPanel } from "../components/HealthObservationDetailPanel";
import { HealthObservationEmptyState } from "../components/HealthObservationEmptyState";
import { HealthObservationList } from "../components/HealthObservationList";
import { HealthRecordTabs } from "../components/HealthRecordTabs";

type LoadStatus = "loading" | "ready" | "error";

export function HealthObservationsView() {
  const navigate = useNavigate();
  const { farmId } = useParams<"farmId">();
  const [observations, setObservations] = useState<HealthObservationApiRecord[]>([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedObservationId, setSelectedObservationId] = useState<string | null>(null);
  const [observationDetail, setObservationDetail] =
    useState<HealthObservationDetailApiResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailRetry, setDetailRetry] = useState(0);

  const loadObservations = useCallback(async () => {
    if (!farmId) {
      setLoadStatus("error");
      setLoadError("A farm must be selected to load health observations.");
      return;
    }

    setLoadStatus("loading");
    setLoadError(null);
    try {
      const response = await apiHealthRepository.listObservations(farmId);
      setObservations(response.data);
      setLoadStatus("ready");
    } catch (error) {
      setLoadStatus("error");
      setLoadError(
        error instanceof Error
          ? error.message
          : "We couldn't load health observations.",
      );
    }
  }, [farmId]);

  useEffect(() => {
    void loadObservations();
  }, [loadObservations]);

  useEffect(() => {
    if (!farmId || !selectedObservationId) return;

    let active = true;
    setDetailLoading(true);
    setDetailError(null);
    setObservationDetail(null);

    apiHealthRepository
      .getObservationById(farmId, selectedObservationId)
      .then((detail) => {
        if (active) setObservationDetail(detail);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDetailError(
          error instanceof Error
            ? error.message
            : "We couldn't load this observation.",
        );
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });

    return () => {
      active = false;
    };
  }, [farmId, selectedObservationId, detailRetry]);

  const selectObservation = (observationId: string) => {
    setObservationDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    setSelectedObservationId(observationId);
  };

  return (
    <Stack spacing={2.5} useFlexGap>
      <FarmOverviewBanner
        title="Health observations"
        titleComponent="h1"
        description="Review health observation records for this farm."
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            disabled
            title="Observation creation is not supported by the current API."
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
            Create Observation Report
          </Button>
        }
      />

      <HealthRecordTabs
        onVaccinationsClick={() =>
          navigate(`/farms/${farmId}/health-records/treatments-vaccinations`)
        }
      />

      {loadStatus === "loading" && (
        <Alert severity="info">Loading health observations…</Alert>
      )}
      {loadStatus === "error" && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => void loadObservations()}
            >
              Retry
            </Button>
          }
        >
          {loadError ?? "We couldn't load health observations."}
        </Alert>
      )}
      {loadStatus === "ready" &&
        (observations.length === 0 ? (
          <HealthObservationEmptyState />
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: selectedObservationId
                ? {
                    xs: "minmax(0, 1fr)",
                    lg: "minmax(0, 1.2fr) minmax(320px, 0.8fr)",
                  }
                : "minmax(0, 1fr)",
              gap: 2,
              alignItems: "start",
            }}
          >
            <HealthObservationList
              observations={observations}
              selectedObservationId={selectedObservationId}
              onSelectObservation={selectObservation}
            />
            {selectedObservationId && (
              <HealthObservationDetailPanel
                observation={observationDetail}
                loading={detailLoading}
                error={detailError}
                onRetry={() => setDetailRetry((current) => current + 1)}
              />
            )}
          </Box>
        ))}
    </Stack>
  );
}
