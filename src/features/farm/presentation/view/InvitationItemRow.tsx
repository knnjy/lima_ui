import { ListItemButton, Stack, Typography } from "@mui/material";
import { formatExpiry, formatInvitationMeta } from "../../model/yourFarms.format";
import type { InvitationItem } from "../../model/entities/InvitationItem";

interface Props {
  invitation: InvitationItem;
  onSelect: (invitation: InvitationItem) => void;
}

export function InvitationItemRow({ invitation, onSelect }: Props) {
  return (
    <ListItemButton
      divider
      onClick={() => onSelect(invitation)}
      aria-label={`View invitation to join ${invitation.farmName}`}
      sx={{ flexWrap: "wrap", justifyContent: "space-between", gap: 2, minHeight: 94 }}
    >
      <Stack spacing={0.5} sx={{ flex: "1 1 320px" }}>
        <Typography variant="h6" component="span" fontWeight={600}>
          {invitation.farmName}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {formatInvitationMeta(invitation)}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {formatExpiry(invitation.expiresAt)}
        </Typography>
      </Stack>
    </ListItemButton>
  );
}
