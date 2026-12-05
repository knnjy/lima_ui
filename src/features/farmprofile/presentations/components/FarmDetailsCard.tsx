
import {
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

export function FarmDetailsCard({
  details,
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

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 0,
        borderColor: FIELD_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
        overflow: "hidden",
      }}
    >
      <Stack spacing={0}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          sx={{
            px: { xs: 2.25, sm: 3 },
            py: 2,
            bgcolor: "#EDF3E8",
            borderBottom: `1px solid ${FIELD_BORDER}`,
          }}
        >
          <Typography
            component="h2"
            sx={{
              color: PROFILE_GREEN,
              fontSize: 18,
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
                borderColor: PROFILE_GREEN,
                color: PROFILE_GREEN,
                borderRadius: "8px",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  borderColor: PROFILE_GREEN,
                  bgcolor: "rgba(25, 63, 45, 0.06)",
                },
              }}
            >
              Edit
            </Button>
          )}
        </Stack>

        <Stack spacing={2.5} sx={{ p: { xs: 2.25, sm: 3 } }}>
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
              <TextField
                label={t("farmName")}
                value={details.name ?? ""}
                InputProps={{ readOnly: true }}
                fullWidth
                sx={fieldSx}
              />
              <TextField
                label={t("farmStatus")}
                value={details.status}
                InputProps={{ readOnly: true }}
                fullWidth
                sx={fieldSx}
              />
              <TextField
                label={t("province")}
                value={details.province ?? ""}
                InputProps={{ readOnly: true }}
                fullWidth
                sx={fieldSx}
              />
              <TextField
                label={t("cityMunicipality")}
                value={details.city ?? ""}
                InputProps={{ readOnly: true }}
                fullWidth
                sx={fieldSx}
              />
              <TextField
                label={t("addressOptional")}
                value={details.address ?? ""}
                InputProps={{ readOnly: true }}
                fullWidth
                sx={{
                  ...fieldSx,
                  gridColumn: { xs: "auto", sm: "1 / -1" },
                }}
              />
            </Stack>
          )}

          <Typography sx={{ color: MUTED_TEXT, fontSize: 13 }}>
            {t("ownerDetailsOnly")}
          </Typography>

          {isEditing && (
            <Stack direction="row" justifyContent="flex-end" spacing={1.25}>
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
      </Stack>
    </Paper>
  );
}
