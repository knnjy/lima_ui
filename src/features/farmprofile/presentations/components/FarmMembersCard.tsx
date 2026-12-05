import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import GroupAddOutlinedIcon from "@mui/icons-material/GroupAddOutlined";
import {
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { FarmProfileMember } from "../../model/farmProfilePreview";
import { tokens } from "../../../../shared/theme/tokens";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";
const PENDING_ROW_BACKGROUND = "#FFF9E9";
const PENDING_BADGE_BACKGROUND = "#FFF6DB";
const PENDING_TEXT = "#78541C";
const ACTIVE_BADGE_BACKGROUND = "#EAF4E7";
const ACTIVE_TEXT = "#315B36";
const PROFILE_TINT = "#EEF3E8";

interface Props {
  members: FarmProfileMember[];
  pendingInvitation: FarmProfileMember | null;
  isOwner: boolean;
  currentUserId: string;
  onInvite: () => void;
  onRequestRemoveMember: (member: FarmProfileMember) => void;
  removingMemberId: string | null;
}

function MemberRow({
  member,
  isCurrentUser = false,
  canRemove = false,
  isRemoving = false,
  removeDisabled = false,
  onRemove,
}: {
  member: FarmProfileMember;
  isCurrentUser?: boolean;
  canRemove?: boolean;
  isRemoving?: boolean;
  removeDisabled?: boolean;
  onRemove?: () => void;
}) {
  const { t } = useTranslation("farmProfile");

  const isPending = member.status === "Pending";

  const translatedRole =
    member.role === "Owner"
      ? t("owner")
      : member.role === "Manager"
        ? t("manager")
        : t("member");

  const displayName = isCurrentUser
    ? "You"
    : member.id === "pending-invitation"
      ? t("invitedMember")
      : member.name || t("farmMember");

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          sm: "minmax(0, 2fr) 1fr 1fr auto",
        },
        alignItems: "center",
        gap: { xs: 1, sm: 2 },
        px: { xs: 1.5, sm: 2 },
        py: 1.5,
        borderTop: `1px solid ${SOFT_BORDER}`,
        bgcolor: isPending
          ? PENDING_ROW_BACKGROUND
          : tokens.colors.background.paper,
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: PROFILE_TINT,
            color: PROFILE_GREEN,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {member.initials}
        </Avatar>
        <Box minWidth={0}>
          <Typography sx={{ color: PROFILE_GREEN, fontSize: 13, fontWeight: 600 }}>
            {displayName}
          </Typography>
          <Typography sx={{ color: MUTED_TEXT, fontSize: 12, overflowWrap: "anywhere" }}>
            {member.email}
          </Typography>
        </Box>
      </Stack>
      <Typography sx={{ color: PROFILE_GREEN, fontSize: 13 }}>{translatedRole}</Typography>
      <Chip
        label={t(isPending ? "pending" : "active")}
        size="small"
        sx={{
          justifySelf: { xs: "start", sm: "start" },
          bgcolor: isPending ? PENDING_BADGE_BACKGROUND : ACTIVE_BADGE_BACKGROUND,
          color: isPending ? PENDING_TEXT : ACTIVE_TEXT,
          borderRadius: 999,
          fontSize: 11,
          fontWeight: 600,
        }}
      />
      {canRemove && (
        <IconButton
          aria-label={t(isRemoving ? "removingMember" : "removeMember")}
          disabled={removeDisabled}
          onClick={onRemove}
          size="small"
          sx={{
            justifySelf: { xs: "start", sm: "end" },
            color: "#B42318",
          }}
        >
          <DeleteOutlineIcon fontSize="small" />
        </IconButton>
      )}
    </Box>
  );
}

export function FarmMembersCard({
  members,
  pendingInvitation,
  isOwner,
  currentUserId,
  onInvite,
  onRequestRemoveMember,
  removingMemberId,
}: Props) {
  const { t } = useTranslation("farmProfile");
  const visibleMembers = members.length;

  return (
    <Paper
      variant="outlined"
      sx={{
        borderColor: SOFT_BORDER,
        borderRadius: "16px",
        boxShadow: "none",
        overflow: "hidden",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{
          p: { xs: 2.25, sm: 3 },
          bgcolor: "#EDF3E8",
          borderBottom: `1px solid ${SOFT_BORDER}`,
        }}
      >
        <Box>
          <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 20, fontWeight: 700 }}>
            {t("farmMembers")}
          </Typography>
          <Typography sx={{ mt: 0.5, color: MUTED_TEXT, fontSize: 13 }}>
            {t("membersCount", { count: visibleMembers })}
          </Typography>
        </Box>
        {isOwner && (
          <Button
            variant="contained"
            startIcon={<GroupAddOutlinedIcon />}
            onClick={onInvite}
            sx={{
              alignSelf: { xs: "flex-start", sm: "center" },
              minHeight: 42,
              borderRadius: "8px",
              bgcolor: PROFILE_GREEN,
              color: "#FFFFFF",
              fontWeight: 600,
              textTransform: "none",
              "&:hover": { bgcolor: "#28563D" },
            }}
          >
            {t("inviteMember")}
          </Button>
        )}
      </Stack>

      <Box
        sx={{
          display: { xs: "none", sm: "grid" },
          gridTemplateColumns: "minmax(0, 2fr) 1fr 1fr auto",
          gap: 2,
          px: 2,
          py: 1.25,
          bgcolor: "#F7F9F4",
          borderTop: `1px solid ${SOFT_BORDER}`,
        }}
      >
        {["member", "role", "status"].map((key) => (
          <Typography
            key={key}
            sx={{ color: MUTED_TEXT, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}
          >
            {t(key)}
          </Typography>
        ))}
        <Box aria-hidden="true" />
      </Box>
      {members.map((member) => (
        <MemberRow
          key={member.id}
          member={member}
          isCurrentUser={member.userId === currentUserId}
          canRemove={
            isOwner &&
            member.role !== "Owner" &&
            member.userId !== currentUserId
          }
          isRemoving={removingMemberId === member.id}
          removeDisabled={removingMemberId !== null}
          onRemove={() => onRequestRemoveMember(member)}
        />
      ))}

      {pendingInvitation && (
        <MemberRow member={pendingInvitation} />
      )}
      <Typography
        sx={{
          px: { xs: 2.25, sm: 3 },
          py: 1.75,
          color: MUTED_TEXT,
          fontSize: 12,
          borderTop: `1px solid ${SOFT_BORDER}`,
        }}
      >
        {t("onlyOwnerMembers")}
      </Typography>
    </Paper>
  );
}
