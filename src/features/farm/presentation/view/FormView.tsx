
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Stack,
  Alert,
  CircularProgress,
} from "@mui/material";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import CloseIcon from "@mui/icons-material/Close";
import type { FarmItem } from "../../model/entities/FarmItem";
import type { FarmCreate } from "../../model/entities/FarmCreate";
import type { FarmFormDeps } from "../viewmodel/FarmFormViewModel";
import { useFarmFormViewModel } from "../viewmodel/FarmFormViewModel";

interface FarmCreateViewProps {
  open: boolean;
  onClose: () => void;
  deps: FarmFormDeps;
  farmId?: string;
  initialFarm?: FarmItem | FarmCreate;
}

export default function FarmCreateView({
  open,
  onClose,
  deps,
  farmId,
  initialFarm,
}: FarmCreateViewProps) {
  const { t } = useTranslation("ui");
  const vm = useFarmFormViewModel({ ...deps, farmId, initialFarm });

  const closeForm = () => {
    if (!vm.isSubmitting) {
      vm.reset();
      onClose();
    }
  };

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void vm.submit();
  };

  return (
    <Dialog
      open={open}
      onClose={closeForm}
      maxWidth="sm"
      fullWidth
      sx={{
        "& .MuiDialog-container": {
          alignItems: "center",
          justifyContent: "center",
          px: 2,
          py: 3,
        },
      }}
      PaperProps={{
        sx: {
          width: "100%",
          maxWidth: 560,
          m: 0,
          borderRadius: 3,
          p: 0,
        },
      }}
    >
      <DialogContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Stack spacing={2}>
          {/* Header */}
          <Box position="relative">
            <IconButton
              onClick={closeForm}
              disabled={vm.isSubmitting}
              sx={{
                position: "absolute",
                right: -12,
                top: -12,
                color: "#64756a",
              }}
            >
              <CloseIcon />
            </IconButton>

            <Typography
              sx={{
                color: "#38834e",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.5,
                mb: 1,
              }}
            >
              {t("farm.forFarmOwners")}
            </Typography>

            <Typography
              variant="h4"
              sx={{
                fontSize: { xs: 25, sm: 30 },
                fontWeight: 700,
                color: "#183c27",
                mb: 1,
              }}
            >
              {vm.isCreateMode ? t("farm.createYourFarm") : t("farm.updateYourFarm")}
            </Typography>

            <Typography sx={{ color: "#718078", fontSize: 14 }}>
              {t("farm.setupFarmIntro")}
            </Typography>
          </Box>

          {/* Form Fields */}
          <Box component="form" onSubmit={submitForm} noValidate>
            <Stack spacing={2}>
              <TextField
                fullWidth
                label={t("farm.farmName")}
                placeholder={t("farm.farmNamePlaceholder")}
                required
                value={vm.values.farm_name}
                onChange={(event) => vm.setField("farm_name", event.target.value)}
                error={Boolean(vm.fieldErrors.farm_name)}
                helperText={vm.fieldErrors.farm_name}
              />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                  gap: 2,
                }}
              >
                <TextField
                  fullWidth
                  label={t("farm.province")}
                  required
                  value={vm.values.province}
                  onChange={(event) => vm.setField("province", event.target.value)}
                  error={Boolean(vm.fieldErrors.province)}
                  helperText={vm.fieldErrors.province}
                />

                <TextField
                  fullWidth
                  label={t("farm.cityMunicipality")}
                  required
                  value={vm.values.city_municipality}
                  onChange={(event) =>
                    vm.setField("city_municipality", event.target.value)
                  }
                  error={Boolean(vm.fieldErrors.city_municipality)}
                  helperText={vm.fieldErrors.city_municipality}
                />
              </Box>

              <TextField
                fullWidth
                label={t("farm.address")}
                placeholder={t("farm.addressPlaceholder")}
                value={vm.values.address_line}
                onChange={(event) => vm.setField("address_line", event.target.value)}
              />
              {vm.error && <Alert severity="error">{vm.error}</Alert>}
              {vm.isLoading && <CircularProgress size={24} />}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={vm.isLoading || vm.isSubmitting}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: "none",
                  fontSize: 15,
                  fontWeight: 700,
                  bgcolor: "#287943",
                  boxShadow: "none",
                  "&:hover": {
                    bgcolor: "#1f6335",
                    boxShadow: "none",
                  },
                }}
              >
                {vm.isSubmitting
                  ? t("common.saving")
                  : vm.isCreateMode
                    ? t("farm.createFarm")
                    : t("common.save")}
              </Button>
            </Stack>
          </Box>

          <Typography
            sx={{
              textAlign: "center",
              color: "#7b8980",
              fontSize: 12,
            }}
          >
            You’ll be the farm owner. You can invite workers next.
          </Typography>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
