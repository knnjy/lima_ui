
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { FarmDetailsDraft } from "../../model/farmProfilePreview";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const FIELD_BORDER = "#D9E3D4";

interface Props {
  details: FarmDetailsDraft;
  createdAt: string;
  updatedAt: string;
  onUpdate: <K extends keyof FarmDetailsDraft>(
    field: K,
    value: FarmDetailsDraft[K],
  ) => void;
  onSave: () => void | Promise<void>;
  onCancel: () => void;
}

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    minHeight: 48,
    borderRadius: "8px",
    fontSize: 14,
    "& fieldset": { borderColor: FIELD_BORDER },
    "&.Mui-focused fieldset": { borderColor: PROFILE_GREEN },
  },
  "& .MuiInputLabel-root": {
    color: MUTED_TEXT,
    fontSize: 13,
  },
};

const displayValue = (value: string | null | undefined) =>
  value?.trim() || "N/A";

const formatDate = (value: string | null | undefined) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export function FarmDetailsCard({
  details,
  createdAt,
  updatedAt,
  onUpdate,
  onSave,
  onCancel,
}: Props) {
  const { t } = useTranslation("farmProfile");

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [originalDetails, setOriginalDetails] =
    useState<FarmDetailsDraft>(details);

  useEffect(() => {
    if (!isEditing) {
      setOriginalDetails({ ...details });
    }
  }, [details, isEditing]);

  const hasChanges = (
    Object.keys(details) as Array<keyof FarmDetailsDraft>
  ).some((key) => {
    const current = details[key] ?? "";
    const original = originalDetails[key] ?? "";
    return current !== original;
  });

  const handleEdit = () => {
    setOriginalDetails({ ...details });
    setIsEditing(true);
  };

  const handleCancel = () => {
    onCancel();
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!hasChanges || isSaving) return;

    setIsSaving(true);

    try {
      await onSave();
      setOriginalDetails({ ...details });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const renderField = (
    label: string,
    value: string | null | undefined,
  ) => (
    <Box>
      <Typography
        sx={{
          color: MUTED_TEXT,
          fontSize: 12,
          fontWeight: 600,
          mb: 0.75,
        }}
      >
        {label}
      </Typography>

      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 500,
          color: value?.trim() ? PROFILE_GREEN : MUTED_TEXT,
          minHeight: 24,
          overflowWrap: "anywhere",
        }}
      >
        {displayValue(value)}
      </Typography>
    </Box>
  );

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.25, sm: 3 },
        borderColor: FIELD_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
      }}
    >
      <Stack spacing={2.5}>
        {/* Header */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography
            component="h2"
            sx={{
              color: PROFILE_GREEN,
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            {t("farmDetails")}
          </Typography>

          {!isEditing && (
            <Button
              variant="outlined"
              onClick={handleEdit}
              sx={{
                borderColor: FIELD_BORDER,
                color: PROFILE_GREEN,
                borderRadius: "8px",
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              Edit
            </Button>
          )}
        </Stack>

        {/* Farm Information */}
        {isEditing ? (
          <Stack
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: "20px 16px",
            }}
          >
            <TextField
              required
              label={t("farmName")}
              value={details.name ?? ""}
              onChange={(event) =>
                onUpdate("name", event.currentTarget.value)
              }
              fullWidth
              sx={fieldSx}
            />

            <TextField
              select
              label={t("farmStatus")}
              value={details.status}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "Active" || value === "Inactive") {
                  onUpdate("status", value);
                }
              }}
              fullWidth
              sx={fieldSx}
            >
              <MenuItem value="Active">{t("active")}</MenuItem>
              <MenuItem value="Inactive">{t("inactive")}</MenuItem>
            </TextField>

            <TextField
              required
              label={t("province")}
              value={details.province ?? ""}
              onChange={(event) =>
                onUpdate("province", event.currentTarget.value)
              }
              fullWidth
              sx={fieldSx}
            />

            <TextField
              required
              label={t("cityMunicipality")}
              value={details.city ?? ""}
              onChange={(event) =>
                onUpdate("city", event.currentTarget.value)
              }
              fullWidth
              sx={fieldSx}
            />

            <TextField
              label={t("addressOptional")}
              value={details.address ?? ""}
              onChange={(event) =>
                onUpdate("address", event.currentTarget.value)
              }
              fullWidth
              sx={{
                ...fieldSx,
                gridColumn: { xs: "auto", sm: "1 / -1" },
              }}
            />

          </Stack>
        ) : (
          <Stack
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: "24px 16px",
            }}
          >
            {renderField(t("farmName"), details.name)}

            {renderField(t("farmStatus"), details.status)}

            {renderField(t("province"), details.province)}
            {renderField(t("cityMunicipality"), details.city)}


          </Stack>
        )}

        {/* Farm Records - Always Read Only */}
        <Box
          sx={{
            borderTop: `1px solid ${FIELD_BORDER}`,
            pt: 2.5,
          }}
        >
          <Typography
            sx={{
              color: PROFILE_GREEN,
              fontSize: 15,
              fontWeight: 700,
              mb: 2,
            }}
          >
            Farm Records
          </Typography>

          <Stack
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            {renderField("Created", formatDate(createdAt))}
            {renderField("Last Updated", formatDate(updatedAt))}
          </Stack>
        </Box>

        <Typography sx={{ color: MUTED_TEXT, fontSize: 13 }}>
          {t("ownerDetailsOnly")}
        </Typography>

        {/* Edit Actions */}
        {isEditing && (
          <Stack
            direction="row"
            justifyContent="flex-end"
            spacing={1.25}
          >
            <Button
              onClick={handleCancel}
              disabled={isSaving}
              variant="outlined"
              sx={{
                minHeight: 44,
                borderColor: FIELD_BORDER,
                borderRadius: "8px",
                color: PROFILE_GREEN,
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              {t("cancel")}
            </Button>

            {hasChanges && (
              <Button
                onClick={handleSave}
                disabled={isSaving}
                variant="contained"
                sx={{
                  minHeight: 44,
                  borderRadius: "8px",
                  bgcolor: PROFILE_GREEN,
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": {
                    bgcolor: "#28563D",
                  },
                }}
              >
                {isSaving ? "Saving..." : t("saveChanges")}
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
