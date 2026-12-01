export type ObservationTargetType = "Individual animal" | "Animal group";

export type ObservationSeverity = "Mild" | "Moderate" | "Severe";

export interface HealthObservation {
  id: string;
  targetType: ObservationTargetType;
  target: string;
  symptom: string;
  severity: ObservationSeverity | "—";
  affected: string;
  observedAt: string;
  symptomStart: string;
  notes: string;
  species: string;
  recordedBy: string;
  description: string;
  serious: boolean | null;
  reportable: boolean | null;
}
