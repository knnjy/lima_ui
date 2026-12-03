// import AddIcon from "@mui/icons-material/Add";
// import AddAPhotoOutlinedIcon from "@mui/icons-material/AddAPhotoOutlined";
// import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
// import {
//   Alert,
//   Box,
//   Button,
//   Chip,
//   Dialog,
//   DialogActions,
//   DialogContent,
//   DialogTitle,
//   Paper,
//   Stack,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   TextField,
//   Typography,
// } from "@mui/material";
// import { useCallback, useEffect, useState, type FormEvent } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { FarmOverviewBanner } from "../../../livestockManagement/presentations/components/FarmOverviewBanner";
// import { tokens } from "../../../../shared/theme/tokens";
// import type {
//   HealthObservation,
//   ObservationSeverity,
//   ObservationTargetType,
// } from "../../model/entities/HealthObservation";
// import { apiHealthRepository } from "../../model/repositories/apiHealthRepository";
// import { supabaseSpeciesRepository } from "../../../livestockManagement/animal/model/repositories/supabaseSpeciesRepository";

// type ApiRecord = Record<string, unknown>;
// type LoadStatus = "loading" | "ready" | "error";

// function isRecord(value: unknown): value is ApiRecord {
//   return typeof value === "object" && value !== null && !Array.isArray(value);
// }

// function readText(record: ApiRecord, ...keys: string[]): string | null {
//   for (const key of keys) {
//     const value = record[key];
//     if (typeof value === "string" && value.trim()) return value.trim();
//     if (typeof value === "number") return String(value);
//   }
//   return null;
// }

// function readRecords(response: unknown): ApiRecord[] {
//   if (Array.isArray(response)) return response.filter(isRecord);
//   if (!isRecord(response)) return [];
//   for (const key of ["data", "observations", "items", "results"]) {
//     const value = response[key];
//     if (Array.isArray(value)) return value.filter(isRecord);
//     if (isRecord(value)) {
//       const nested = readRecords(value);
//       if (nested.length) return nested;
//     }
//   }
//   return [];
// }

// function toHealthObservation(
//   record: ApiRecord,
//   index: number,
//   symptomNames: Map<string, string>,
//   speciesName: string,
// ): HealthObservation {
//   const groupId = readText(record, "animal_group_id", "group_id");
//   const targetType: ObservationTargetType = groupId || record.target_type === "group"
//     ? "Animal group"
//     : "Individual animal";
//   const target = readText(record, "animal_name", "animal_identifier", "identifier_number", "group_name", "target_name")
//     ?? (groupId ? `Group ${groupId}` : `Animal ${readText(record, "animal_id") ?? ""}`.trim());
//   const severityText = readText(record, "severity")?.toLowerCase();
//   const severity: HealthObservation["severity"] = severityText === "mild" ? "Mild" : severityText === "moderate" ? "Moderate" : severityText === "severe" ? "Severe" : "—";
//   const observedAt = readText(record, "observed_at", "observed_on", "observation_date", "created_at") ?? "";
//   const symptomId = readText(record, "symptom_id");
//   const symptom = readText(record, "symptom_name", "symptom", "name")
//     ?? (symptomId ? symptomNames.get(symptomId) : null)
//     ?? "—";
//   const description = readText(record, "description", "details", "notes", "remarks") ?? "—";
//   return {
//     id: readText(record, "observation_id", "health_observation_id", "id") ?? `observation-${index}`,
//     targetType,
//     target,
//     symptom,
//     severity,
//     affected: readText(record, "affected_count", "animals_affected") ?? (targetType === "Animal group" ? "—" : "1 animal"),
//     observedAt: observedAt ? formatDateTime(observedAt) : "—",
//     symptomStart: readText(record, "symptom_start", "symptom_start_date") ?? "—",
//     notes: readText(record, "notes", "remarks") ?? "",
//     species: readText(record, "species_name") ?? speciesName,
//     recordedBy: readText(record, "recorded_by", "recorded_by_name", "created_by_name") ?? "—",
//     description,
//     serious: typeof record.is_serious === "boolean" ? record.is_serious : null,
//     reportable: typeof record.is_reportable === "boolean" ? record.is_reportable : null,
//   };
// }

// type ObservationFilter = "all" | "individual" | "group";

// interface NewObservationForm {
//   targetType: ObservationTargetType;
//   target: string;
//   symptom: string;
//   severity: ObservationSeverity;
//   affectedCount: string;
//   observedAt: string;
//   symptomStart: string;
//   notes: string;
// }

// function createInitialObservationForm(): NewObservationForm {
//   return {
//     targetType: "Individual animal",
//     target: "",
//     symptom: "",
//     severity: "Mild",
//     affectedCount: "1",
//     observedAt: "",
//     symptomStart: "",
//     notes: "",
//   };
// }

// function formatDateTime(value: string): string {
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) return value;
//   return new Intl.DateTimeFormat("en", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//     hour: "numeric",
//     minute: "2-digit",
//   }).format(date);
// }

// function observationTargetType(value: string): ObservationTargetType {
//   return value === "Animal group" ? "Animal group" : "Individual animal";
// }

// export function HealthObservationsView() {
//   const navigate = useNavigate();
//   const { farmId } = useParams<"farmId">();
//   const [observations, setObservations] = useState<HealthObservation[]>([]);
//   const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
//   const [loadError, setLoadError] = useState<string | null>(null);
//   const [selectedId, setSelectedId] = useState<string | null>(null);
//   const [filter, setFilter] = useState<ObservationFilter>("all");
//   const [targetType, setTargetType] =
//     useState<ObservationTargetType>("Individual animal");
//   const [severity, setSeverity] = useState<ObservationSeverity | "—">("Moderate");
//   const [notes, setNotes] = useState("");
//   const [addOpen, setAddOpen] = useState(false);
//   const [addError, setAddError] = useState<string | null>(null);
//   const [newObservation, setNewObservation] = useState(
//     createInitialObservationForm,
//   );
//   const [saveMessage, setSaveMessage] = useState<string | null>(null);

//   const loadObservations = useCallback(async () => {
//     if (!farmId) {
//       setLoadStatus("error");
//       setLoadError("A farm must be selected to load health observations.");
//       return;
//     }
//     setLoadStatus("loading");
//     setLoadError(null);
//     try {
//       const species = await supabaseSpeciesRepository.getSpecies();
//       const results = await Promise.allSettled(species.map(async (item) => {
//         const [observationResponse, symptomResponse] = await Promise.all([
//           apiHealthRepository.listObservations(farmId, item.species_id),
//           apiHealthRepository.listSymptoms(item.species_id),
//         ]);
//         const symptomNames = new Map(readRecords(symptomResponse).flatMap((symptom) => {
//           const id = readText(symptom, "symptom_id", "id");
//           const name = readText(symptom, "symptom_name", "name");
//           return id && name ? [[id, name] as [string, string]] : [];
//         }));
//         return {
//           speciesName: item.species_name,
//           symptomNames,
//           observations: readRecords(observationResponse),
//         };
//       }));
//       const speciesResults = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
//       const records = speciesResults.flatMap((result) => result.observations.map((record) => ({ ...record, speciesName: result.speciesName, symptomNames: result.symptomNames })));
//       const failedCount = results.filter((result) => result.status === "rejected").length;
//       setObservations(records.map((record, index) => toHealthObservation(record, index, record.symptomNames, record.speciesName)));
//       setLoadStatus("ready");
//       if (species.length === 0 || failedCount === results.length) {
//         setLoadError("The API did not return observation data for this farm.");
//       }
//     } catch (error) {
//       setLoadStatus("error");
//       setLoadError(error instanceof Error ? error.message : "We couldn't load health observations.");
//     }
//   }, [farmId]);

//   useEffect(() => { void loadObservations(); }, [loadObservations]);

//   const filteredObservations = observations.filter((observation) => {
//     if (filter === "individual") {
//       return observation.targetType === "Individual animal";
//     }
//     if (filter === "group") return observation.targetType === "Animal group";
//     return true;
//   });
//   const selectedObservation =
//     filteredObservations.find((observation) => observation.id === selectedId) ??
//     filteredObservations[0] ??
//     null;

//   useEffect(() => {
//     if (selectedObservation) {
//       setSelectedId(selectedObservation.id);
//       setTargetType(selectedObservation.targetType);
//       setSeverity(selectedObservation.severity);
//       setNotes(selectedObservation.notes);
//       setSaveMessage(null);
//     }
//   }, [selectedObservation?.id]);

//   const saveObservation = () => {
//     if (!selectedObservation) return;
//     setObservations((current) =>
//       current.map((observation) =>
//         observation.id === selectedObservation.id
//           ? {
//               ...observation,
//               targetType,
//               severity,
//               notes,
//             }
//           : observation,
//       ),
//     );
//     setSaveMessage("This observation is updated for this page only; the API collection has no observation update route.");
//   };

//   const createObservation = (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     const target = newObservation.target.trim();
//     const symptom = newObservation.symptom.trim();
//     if (!target || !symptom || !newObservation.observedAt) {
//       setAddError("Enter a target, symptom, and observed date.");
//       return;
//     }

//     const id = `OBS-${String(observations.length + 1).padStart(3, "0")}`;
//     const observation: HealthObservation = {
//       id,
//       targetType: newObservation.targetType,
//       target,
//       symptom,
//       severity: newObservation.severity,
//       affected:
//         newObservation.targetType === "Animal group"
//           ? `${newObservation.affectedCount} animals`
//           : "1 animal",
//       observedAt: formatDateTime(newObservation.observedAt),
//       symptomStart: newObservation.symptomStart
//         ? formatDateTime(newObservation.symptomStart)
//         : "—",
//       notes: newObservation.notes,
//       species: "—",
//       recordedBy: "Current farm member",
//       description: symptom,
//       serious: null,
//       reportable: null,
//     };

//     setObservations((current) => [observation, ...current]);
//     setSelectedId(id);
//     setFilter("all");
//     setAddOpen(false);
//     setAddError(null);
//     setNewObservation(createInitialObservationForm());
//   };

//   return (
//     <Stack spacing={2.5}>
//       <FarmOverviewBanner
//         title="Health records"
//         description="Monitor observations, treatments, and vaccinations across your farm."
//       />

//       <Stack
//         direction={{ xs: "column", sm: "row" }}
//         alignItems={{ xs: "stretch", sm: "center" }}
//         justifyContent="space-between"
//         spacing={2}
//       >
//         <Box>
//           <Typography
//             variant="h5"
//             component="h1"
//             fontWeight={700}
//             color="primary"
//           >
//             Health observations
//           </Typography>
//           <Typography color="text.secondary" sx={{ mt: 0.5 }}>
//             Capture signs, severity, affected animals, and photos before
//             reviewing care.
//           </Typography>
//         </Box>
//         <Button
//           variant="contained"
//           startIcon={<AddIcon />}
//           disabled
//           sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
//           title="The supplied API collection does not include an observation create route."
//         >
//           Add observation
//         </Button>
//       </Stack>

//       <Stack
//         direction="row"
//         spacing={1}
//         role="tablist"
//         aria-label="Health record types"
//         sx={{ flexWrap: "wrap" }}
//       >
//         <Button
//           role="tab"
//           aria-selected
//           variant="contained"
//           sx={{
//             minHeight: 36,
//             px: 1.5,
//             borderRadius: 1.5,
//             fontWeight: 600,
//           }}
//         >
//           Observations
//         </Button>
//         <Button
//           role="tab"
//           aria-selected={false}
//           variant="outlined"
//           onClick={() =>
//             navigate(`/farms/${farmId}/health-records/treatments-vaccinations`)
//           }
//           sx={{
//             minHeight: 36,
//             px: 1.5,
//             borderRadius: 1.5,
//             bgcolor: "background.paper",
//             borderColor: "divider",
//             color: "primary.main",
//           }}
//         >
//           Treatments &amp; vaccinations
//         </Button>
//       </Stack>

//       {loadStatus === "loading" && <Alert severity="info">Loading observations from the health API…</Alert>}
//       {loadStatus === "error" && <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => void loadObservations()}>Retry</Button>}>{loadError ?? "We couldn't load observations."}</Alert>}
//       {loadStatus === "ready" && loadError && <Alert severity="warning">{loadError}</Alert>}
//       <>
//           <Box
//             sx={{
//               display: "grid",
//               gridTemplateColumns: {
//                 xs: "minmax(0, 1fr)",
//                 lg: "minmax(340px, 0.9fr) minmax(0, 1.35fr)",
//               },
//               gap: 2,
//               alignItems: "start",
//             }}
//           >
//             <Paper
//               variant="outlined"
//               sx={{ borderRadius: 3, overflow: "hidden" }}
//             >
//               <Stack
//                 direction={{ xs: "column", sm: "row" }}
//                 alignItems={{ xs: "stretch", sm: "center" }}
//                 justifyContent="space-between"
//                 spacing={1.5}
//                 sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }}
//               >
//                 <Typography variant="h6" component="h2" fontWeight={700}>
//                   Observation records
//                 </Typography>
//                 <TextField
//                   select
//                   size="small"
//                   value={filter}
//                   onChange={(event) =>
//                     setFilter(event.target.value as ObservationFilter)
//                   }
//                   SelectProps={{ native: true }}
//                   inputProps={{ "aria-label": "Filter observations" }}
//                   sx={{ minWidth: 170 }}
//                 >
//                   <option value="all">All observations</option>
//                   <option value="individual">Individual animals</option>
//                   <option value="group">Animal groups</option>
//                 </TextField>
//               </Stack>
//               <TableContainer>
//                 <Table
//                   aria-label="Observation records"
//                   sx={{ minWidth: 600 }}
//                 >
//                   <TableHead
//                     sx={{
//                       bgcolor: tokens.colors.background.subtle,
//                       "& .MuiTableCell-root": {
//                         color: "text.secondary",
//                         fontSize: 11,
//                         fontWeight: 700,
//                         py: 1.25,
//                         textTransform: "uppercase",
//                       },
//                     }}
//                   >
//                     <TableRow>
//                       <TableCell>Target / Record</TableCell>
//                       <TableCell>Symptom</TableCell>
//                       <TableCell>Severity</TableCell>
//                       <TableCell>Affected</TableCell>
//                       <TableCell>Observed</TableCell>
//                     </TableRow>
//                   </TableHead>
//                   <TableBody>
//                     {filteredObservations.map((observation) => (
//                       <TableRow
//                         key={observation.id}
//                         hover
//                         selected={selectedObservation?.id === observation.id}
//                         tabIndex={0}
//                         onClick={() => setSelectedId(observation.id)}
//                         onKeyDown={(event) => {
//                           if (event.key === "Enter" || event.key === " ") {
//                             event.preventDefault();
//                             setSelectedId(observation.id);
//                           }
//                         }}
//                         sx={{
//                           cursor: "pointer",
//                           "&.Mui-selected, &.Mui-selected:hover": {
//                             bgcolor: tokens.colors.background.subtle,
//                           },
//                         }}
//                       >
//                         <TableCell>
//                           <Typography variant="body2" fontWeight={600}>
//                             {observation.target}
//                           </Typography>
//                           <Typography variant="caption" color="text.secondary">
//                             {observation.id}
//                           </Typography>
//                         </TableCell>
//                         <TableCell>{observation.symptom}</TableCell>
//                         <TableCell>
//                           {observation.severity === "—" ? (
//                             "—"
//                           ) : (
//                             <Chip
//                               label={observation.severity}
//                               size="small"
//                               sx={{
//                                 bgcolor:
//                                   observation.severity === "Severe"
//                                     ? "#FCEDEA"
//                                     : observation.severity === "Moderate"
//                                       ? "#FFF3E3"
//                                       : "#EEF4E9",
//                                 color:
//                                   observation.severity === "Severe"
//                                     ? "#A4382C"
//                                     : observation.severity === "Moderate"
//                                       ? tokens.colors.accent.orange
//                                       : tokens.colors.accent.green,
//                                 border: 0,
//                                 fontWeight: 600,
//                               }}
//                             />
//                           )}
//                         </TableCell>
//                         <TableCell>{observation.affected}</TableCell>
//                         <TableCell>{observation.observedAt}</TableCell>
//                       </TableRow>
//                     ))}
//                     {filteredObservations.length === 0 && (
//                       <TableRow>
//                         <TableCell colSpan={5} align="center">
//                           {observations.length === 0
//                             ? "No health observations have been recorded yet."
//                             : "No observations match this filter."}
//                         </TableCell>
//                       </TableRow>
//                     )}
//                   </TableBody>
//                 </Table>
//               </TableContainer>
//             </Paper>

//             {selectedObservation && (
//               <Paper
//                 variant="outlined"
//                 sx={{ borderRadius: 3, overflow: "hidden" }}
//               >
//                 <Stack
//                   direction={{ xs: "column", sm: "row" }}
//                   alignItems={{ xs: "stretch", sm: "center" }}
//                   justifyContent="space-between"
//                   spacing={1}
//                   sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }}
//                 >
//                   <Box>
//                     <Typography variant="h6" component="h2" fontWeight={700}>
//                       {selectedObservation.target} · Observation{" "}
//                       {selectedObservation.id}
//                     </Typography>
//                     <Typography variant="body2" color="text.secondary">
//                       Recorded by {selectedObservation.recordedBy}
//                     </Typography>
//                   </Box>
//                   <Button
//                     variant="contained"
//                     onClick={saveObservation}
//                     disabled
//                     sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
//                   >
//                     Save observation
//                   </Button>
//                 </Stack>

//                 {saveMessage && (
//                   <Alert severity="success" sx={{ m: 2, mb: 0 }}>
//                     {saveMessage}
//                   </Alert>
//                 )}

//                 <Box
//                   sx={{
//                     display: "grid",
//                     gridTemplateColumns: {
//                       xs: "minmax(0, 1fr)",
//                       sm: "repeat(2, minmax(0, 1fr))",
//                     },
//                     gap: 1.5,
//                     p: 2,
//                   }}
//                 >
//                   <TextField
//                     select
//                     label="Target type"
//                     value={targetType}
//                     onChange={(event) =>
//                       setTargetType(observationTargetType(event.target.value))
//                     }
//                     SelectProps={{ native: true }}
//                   >
//                     <option>Individual animal</option>
//                     <option>Animal group</option>
//                   </TextField>
//                   <TextField
//                     label={
//                       selectedObservation.targetType === "Animal group"
//                         ? "Animal group"
//                         : "Animal"
//                     }
//                     value={selectedObservation.target}
//                     InputProps={{ readOnly: true }}
//                   />
//                   <TextField
//                     label="Affected count"
//                     value={selectedObservation.affected}
//                     InputProps={{ readOnly: true }}
//                   />
//                   <TextField
//                     select
//                     label="Severity"
//                     value={severity}
//                     onChange={(event) =>
//                       setSeverity(
//                         event.target.value as ObservationSeverity | "—",
//                       )
//                     }
//                     SelectProps={{ native: true }}
//                   >
//                     <option value="—">Not recorded</option>
//                     <option value="Mild">Mild</option>
//                     <option value="Moderate">Moderate</option>
//                     <option value="Severe">Severe</option>
//                   </TextField>
//                   <TextField
//                     label="Observed at"
//                     value={selectedObservation.observedAt}
//                     InputProps={{ readOnly: true }}
//                   />
//                   <TextField
//                     label="Symptom start"
//                     value={selectedObservation.symptomStart}
//                     InputProps={{ readOnly: true }}
//                   />
//                   <TextField
//                     label="Notes"
//                     value={notes}
//                     onChange={(event) => setNotes(event.target.value)}
//                     multiline
//                     minRows={2}
//                     sx={{ gridColumn: "1 / -1" }}
//                   />
//                 </Box>

//                 <Stack
//                   direction={{ xs: "column", sm: "row" }}
//                   spacing={1}
//                   sx={{ px: 2, pb: 2 }}
//                 >
//                   <Button
//                     size="small"
//                     endIcon={<ArrowForwardIcon />}
//                     onClick={() =>
//                       navigate(
//                         `/farms/${farmId}/health-records/treatments-vaccinations`,
//                       )
//                     }
//                   >
//                     View related treatments
//                   </Button>
//                   <Button size="small" disabled>
//                     View feeding records
//                   </Button>
//                 </Stack>

//                 <Box
//                   sx={{
//                     px: 2,
//                     py: 1.5,
//                     bgcolor: tokens.colors.background.subtle,
//                   }}
//                 >
//                   <Typography variant="subtitle2" fontWeight={700}>
//                     Symptom details · {selectedObservation.species}
//                   </Typography>
//                   <Typography variant="body2" sx={{ mt: 1 }}>
//                     <strong>Description:</strong>{" "}
//                     {selectedObservation.description}
//                   </Typography>
//                   <Typography variant="body2" sx={{ mt: 0.5 }}>
//                     <strong>Started:</strong>{" "}
//                     {selectedObservation.symptomStart}
//                   </Typography>
//                   <Typography variant="body2" sx={{ mt: 0.5 }}>
//                     <strong>Species flags:</strong> Serious —{" "}
//                     {selectedObservation.serious === null
//                       ? "Not set"
//                       : selectedObservation.serious
//                         ? "Yes"
//                         : "No"}{" "}
//                     · Reportable —{" "}
//                     {selectedObservation.reportable === null
//                       ? "Not set"
//                       : selectedObservation.reportable
//                         ? "Yes"
//                         : "No"}
//                   </Typography>
//                 </Box>

//                 <Stack
//                   direction={{ xs: "column", sm: "row" }}
//                   alignItems={{ xs: "stretch", sm: "center" }}
//                   justifyContent="space-between"
//                   spacing={1.5}
//                   sx={{ p: 2, borderTop: 1, borderColor: "divider" }}
//                 >
//                   <Box>
//                     <Typography variant="subtitle2" fontWeight={700}>
//                       Observation photos
//                     </Typography>
//                     <Typography variant="body2" color="text.secondary">
//                       No photos attached to {selectedObservation.id}
//                     </Typography>
//                     <Typography variant="caption" color="text.secondary">
//                       Photo storage is not connected yet.
//                     </Typography>
//                   </Box>
//                   <Button
//                     variant="outlined"
//                     startIcon={<AddAPhotoOutlinedIcon />}
//                     disabled
//                     sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
//                   >
//                     Add observation photo
//                   </Button>
//                 </Stack>
//               </Paper>
//             )}
//           </Box>

//           <Typography variant="caption" color="text.secondary">
//             Species flags are not a diagnosis or reporting decision. Record an
//             individual animal or a group for each observation.
//           </Typography>
//       </>

//       <Dialog
//         open={addOpen}
//         onClose={() => setAddOpen(false)}
//         fullWidth
//         maxWidth="sm"
//       >
//         <DialogTitle>Add health observation</DialogTitle>
//         <form onSubmit={createObservation}>
//           <DialogContent>
//             <Stack spacing={2} sx={{ pt: 1 }}>
//               <TextField
//                 select
//                 label="Target type"
//                 value={newObservation.targetType}
//                 onChange={(event) =>
//                   setNewObservation((current) => ({
//                     ...current,
//                     targetType: observationTargetType(event.target.value),
//                   }))
//                 }
//                 SelectProps={{ native: true }}
//               >
//                 <option>Individual animal</option>
//                 <option>Animal group</option>
//               </TextField>
//               <TextField
//                 required
//                 label={
//                   newObservation.targetType === "Animal group"
//                     ? "Animal group"
//                     : "Animal"
//                 }
//                 value={newObservation.target}
//                 onChange={(event) =>
//                   setNewObservation((current) => ({
//                     ...current,
//                     target: event.target.value,
//                   }))
//                 }
//               />
//               <TextField
//                 required
//                 label="Symptom"
//                 value={newObservation.symptom}
//                 onChange={(event) =>
//                   setNewObservation((current) => ({
//                     ...current,
//                     symptom: event.target.value,
//                   }))
//                 }
//               />
//               <TextField
//                 select
//                 label="Severity"
//                 value={newObservation.severity}
//                 onChange={(event) =>
//                   setNewObservation((current) => ({
//                     ...current,
//                     severity: event.target.value as ObservationSeverity,
//                   }))
//                 }
//                 SelectProps={{ native: true }}
//               >
//                 <option value="Mild">Mild</option>
//                 <option value="Moderate">Moderate</option>
//                 <option value="Severe">Severe</option>
//               </TextField>
//               {newObservation.targetType === "Animal group" && (
//                 <TextField
//                   required
//                   type="number"
//                   label="Affected count"
//                   inputProps={{ min: 1, step: 1 }}
//                   value={newObservation.affectedCount}
//                   onChange={(event) =>
//                     setNewObservation((current) => ({
//                       ...current,
//                       affectedCount: event.target.value,
//                     }))
//                   }
//                 />
//               )}
//               <TextField
//                 required
//                 type="datetime-local"
//                 label="Observed at"
//                 InputLabelProps={{ shrink: true }}
//                 value={newObservation.observedAt}
//                 onChange={(event) =>
//                   setNewObservation((current) => ({
//                     ...current,
//                     observedAt: event.target.value,
//                   }))
//                 }
//               />
//               <TextField
//                 type="datetime-local"
//                 label="Symptom start"
//                 InputLabelProps={{ shrink: true }}
//                 value={newObservation.symptomStart}
//                 onChange={(event) =>
//                   setNewObservation((current) => ({
//                     ...current,
//                     symptomStart: event.target.value,
//                   }))
//                 }
//               />
//               <TextField
//                 label="Notes"
//                 multiline
//                 minRows={2}
//                 value={newObservation.notes}
//                 onChange={(event) =>
//                   setNewObservation((current) => ({
//                     ...current,
//                     notes: event.target.value,
//                   }))
//                 }
//               />
//               {addError && <Alert severity="error">{addError}</Alert>}
//               <Alert severity="info">
//                 This observation is kept only for this page session and is not
//                 saved to the farm.
//               </Alert>
//             </Stack>
//           </DialogContent>
//           <DialogActions>
//             <Button onClick={() => setAddOpen(false)}>Cancel</Button>
//               <Button type="submit" variant="contained" disabled>
//               Add observation
//             </Button>
//           </DialogActions>
//         </form>
//       </Dialog>
//     </Stack>
//   );
// }