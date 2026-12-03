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
}

export function InvitationsPanel(props: Props) {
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
  } = props;
  const count = invitations.length;

  return (
    <Paper variant="outlined" sx={{ borderRadius: 4 }}>
      <ButtonBase
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="invitations-list"
        sx={{
          width: "100%",
          minHeight: 80,
          px: 3,
          gap: 2,
          justifyContent: "flex-start",
          textAlign: "left",
          borderRadius: 4,
        }}
      >
        <MailOutlineIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={600}>
          Invitations
        </Typography>
        <Chip label={count} size="small" color="secondary" />
        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          You have {count} pending farm {count === 1 ? "invitation" : "invitations"}
        </Typography>
        <ExpandLessIcon
          sx={{ transform: isOpen ? "none" : "rotate(180deg)", transition: "transform .15s" }}
        />
      </ButtonBase>

      <Collapse in={isOpen} id="invitations-list" unmountOnExit>
        <Stack sx={{ px: 3, pb: 2.5 }} spacing={1}>
          {actionError && <Alert severity="error">{actionError}</Alert>}
          <List disablePadding>
            {invitations.map((invitation) => (
              <InvitationItemRow
                key={invitation.id}
                invitation={invitation}
                onSelect={onSelectInvitation}
              />
            ))}
          </List>
          <Typography variant="caption" color="text.secondary">
            Missing an invitation? Ask the farm owner to invite the email address you signed up
            with.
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
            <DialogTitle>Farm invitation</DialogTitle>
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
                    <Typography variant="body2">Loading invitation details…</Typography>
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
                Close
              </Button>
              <Button
                onClick={onDecline}
                disabled={invitationActionBusy || isInvitationDetailsLoading}
              >
                {invitationActionBusy ? "Updating…" : "Decline"}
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
                {invitationActionBusy ? "Updating…" : "Accept invitation"}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Paper>
  );
}