import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import {
  Alert,
  Button,
  ButtonBase,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { InvitationItem } from "../../model/entities/InvitationItem";
import { formatExpiry, formatInvitationMeta } from "../../model/yourFarms.format";
import { InvitationItemRow } from "./InvitationItemRow";

interface Props {
  invitations: InvitationItem[];
  isOpen: boolean;
  actionError: string | null;
  selectedInvitation: InvitationItem | null;
  isInvitationDetailsLoading: boolean;
  invitationDetailsError: string | null;
  invitationActionBusy: boolean;
  canAcceptInvitation: boolean;
  onToggle: () => void;
  onSelectInvitation: (invitation: InvitationItem) => void;
  onCloseInvitation: () => void;
  onAccept: () => void;
  onDecline: () => void;
  onAcceptInvitation: (invitationId: string) => void;
  onDeclineInvitation: (invitationId: string) => void;
  isInvitationBusy: (invitationId: string) => boolean;
}

export function InvitationsPanel(props: Props) {
  const { t } = useTranslation("ui");
  const {
    invitations,
    isOpen,
    actionError,
    selectedInvitation,
    isInvitationDetailsLoading,
    invitationDetailsError,
    invitationActionBusy,
    canAcceptInvitation,
    onToggle,
    onSelectInvitation,
    onCloseInvitation,
    onAccept,
    onDecline,
    onAcceptInvitation,
    onDeclineInvitation,
    isInvitationBusy,
  } = props;
  const count = invitations.length;

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: "hidden" }}>
      <ButtonBase
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="invitations-list"
        sx={{
          width: "100%",
          minHeight: 58,
          px: 2,
          gap: 1.5,
          justifyContent: "flex-start",
          textAlign: "left",
          borderRadius: 2.5,
        }}
      >
        <MailOutlineIcon color="primary" />
        <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 0, sm: 1.25 }} flex={1}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="subtitle2" fontWeight={700}>
              {t("farm.invitations")}
            </Typography>
            <Chip label={count} size="small" color="secondary" sx={{ height: 20, fontSize: 10 }} />
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ alignSelf: { sm: "center" } }}>
            {count} {t(count === 1 ? "farm.pendingInvitationOne" : "farm.pendingInvitationMany")}
          </Typography>
        </Stack>
        <ExpandLessIcon
          sx={{ transform: isOpen ? "none" : "rotate(180deg)", transition: "transform .15s" }}
        />
      </ButtonBase>

      <Collapse in={isOpen} id="invitations-list" unmountOnExit>
        <Stack sx={{ px: { xs: 1, sm: 2 }, pb: 1.5 }} spacing={1}>
          {actionError && <Alert severity="error">{actionError}</Alert>}
          <List disablePadding>
            {invitations.map((invitation) => (
              <InvitationItemRow
                key={invitation.id}
                invitation={invitation}
                onSelect={onSelectInvitation}
                onAccept={() => onAcceptInvitation(invitation.id)}
                onDecline={() => onDeclineInvitation(invitation.id)}
                isBusy={isInvitationBusy(invitation.id)}
              />
            ))}
          </List>
          <Typography variant="caption" color="text.secondary">
            {t("farm.missingInvitation")}
          </Typography>
        </Stack>
      </Collapse>

      <Dialog
        open={selectedInvitation !== null}
        onClose={invitationActionBusy ? undefined : onCloseInvitation}
        fullWidth
        maxWidth="sm"
      >
        {selectedInvitation && (
          <>
            <DialogTitle>{t("farm.invitationTitle")}</DialogTitle>
            <DialogContent dividers>
              <Stack spacing={1.5}>
                <Typography variant="h6" fontWeight={600}>
                  {selectedInvitation.farmName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatInvitationMeta(selectedInvitation)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatExpiry(selectedInvitation.expiresAt)}
                </Typography>
                {isInvitationDetailsLoading && (
                  <Stack direction="row" spacing={1.5} alignItems="center" role="status">
                    <CircularProgress size={20} />
                    <Typography variant="body2">{t("farm.loadingInvitation")}</Typography>
                  </Stack>
                )}
                {invitationDetailsError && (
                  <Alert severity="error">{invitationDetailsError}</Alert>
                )}
                {actionError && <Alert severity="error">{actionError}</Alert>}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button onClick={onCloseInvitation} disabled={invitationActionBusy}>
                {t("common.close")}
              </Button>
              <Button
                onClick={onDecline}
                disabled={invitationActionBusy || isInvitationDetailsLoading}
              >
                {invitationActionBusy ? t("farm.updatingInvitation") : t("farm.declineInvitation")}
              </Button>
              <Button
                variant="contained"
                onClick={onAccept}
                disabled={
                  invitationActionBusy ||
                  isInvitationDetailsLoading ||
                  !canAcceptInvitation
                }
              >
                {invitationActionBusy ? t("farm.updatingInvitation") : t("farm.acceptInvitation")}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Paper>
  );
}