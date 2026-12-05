import { Box, Button, ButtonBase, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import { formatExpiry, formatInvitationMeta } from "../../model/yourFarms.format";
import type { InvitationItem } from "../../model/entities/InvitationItem";

interface Props {
  invitation: InvitationItem;
  onSelect: (invitation: InvitationItem) => void;
  onAccept: () => void;
  onDecline: () => void;
  isBusy: boolean;
}

export function InvitationItemRow({
  invitation,
  onSelect,
  onAccept,
  onDecline,
  isBusy,
}: Props) {
  const { t } = useTranslation("ui");
  return (
    <Box component="li" sx={{ listStyle: "none", borderTop: 1, borderColor: "divider" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        gap={1.5}
        sx={{ py: 1.5 }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} minWidth={0}>
          <Box
            sx={{
              width: 38,
              height: 38,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: 2,
              bgcolor: "rgba(112, 141, 54, 0.1)",
              color: "secondary.dark",
            }}
          >
            <HomeWorkOutlinedIcon fontSize="small" />
          </Box>
          <Stack spacing={0.25} minWidth={0}>
            <ButtonBase
              onClick={() => onSelect(invitation)}
              aria-label={`${t("farm.viewInvitationToJoin")}: ${invitation.farmName}`}
              sx={{ justifyContent: "flex-start", textAlign: "left", borderRadius: 0.5 }}
            >
              <Typography variant="body2" fontWeight={700} noWrap>
                {invitation.farmName}
              </Typography>
            </ButtonBase>
            <Typography variant="caption" color="text.secondary">
              {formatInvitationMeta(invitation)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatExpiry(invitation.expiresAt)}
            </Typography>
          </Stack>
        </Stack>
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button
            size="small"
            variant="contained"
            onClick={onAccept}
            disabled={isBusy}
            sx={{ px: 1.5, textTransform: "none", whiteSpace: "nowrap" }}
          >
            {isBusy ? t("farm.updatingInvitation") : t("farm.acceptInvitation")}
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={onDecline}
            disabled={isBusy}
            sx={{ px: 1.5, textTransform: "none" }}
          >
            {t("farm.declineInvitation")}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
