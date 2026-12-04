import GroupAddOutlinedIcon from "@mui/icons-material/GroupAddOutlined";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import type { FarmProfileMember } from "../../model/farmProfilePreview";

const PROFILE_GREEN = "#193F2D";
const MUTED_TEXT = "#626F60";
const SOFT_BORDER = "#D9E3D4";

interface Props {
  members: FarmProfileMember[];
  pendingInvitation: FarmProfileMember;
  isOwner: boolean;
  onInvite: () => void;
}

function MemberRow({ member }: { member: FarmProfileMember }) {
  const isPending = member.status === "Pending";
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "minmax(0, 2fr) 1fr 1fr" },
        alignItems: "center",
        gap: { xs: 1, sm: 2 },
        px: { xs: 1.5, sm: 2 },
        py: 1.5,
        borderTop: `1px solid ${SOFT_BORDER}`,
        bgcolor: isPending ? "#FFF9E9" : "#FFFFFF",
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: "#EEF3E8",
            color: PROFILE_GREEN,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {member.initials}
        </Avatar>
        <Box minWidth={0}>
          <Typography sx={{ color: PROFILE_GREEN, fontSize: 13, fontWeight: 600 }}>
            {member.name}
          </Typography>
          <Typography sx={{ color: MUTED_TEXT, fontSize: 12, overflowWrap: "anywhere" }}>
            {member.email}
          </Typography>
        </Box>
      </Stack>
      <Typography sx={{ color: PROFILE_GREEN, fontSize: 13 }}>{member.role}</Typography>
      <Chip
        label={member.status}
        size="small"
        sx={{
          justifySelf: { xs: "start", sm: "start" },
          bgcolor: isPending ? "#FFF6DB" : "#EAF4E7",
          color: isPending ? "#78541C" : "#315B36",
          borderRadius: 999,
          fontSize: 11,
          fontWeight: 600,
        }}
      />
    </Box>
  );
}

export function FarmMembersCard({
  members,
  pendingInvitation,
  isOwner,
  onInvite,
}: Props) {
  const visibleMembers = members.length + (pendingInvitation ? 1 : 0);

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
        sx={{ p: { xs: 2.25, sm: 3 } }}
      >
        <Box>
          <Typography component="h2" sx={{ color: PROFILE_GREEN, fontSize: 20, fontWeight: 700 }}>
            Farm members
          </Typography>
          <Typography sx={{ mt: 0.5, color: MUTED_TEXT, fontSize: 13 }}>
            {visibleMembers} members
          </Typography>
        </Box>
        {isOwner && (
          <Button
            variant="outlined"
            startIcon={<GroupAddOutlinedIcon />}
            onClick={onInvite}
            sx={{
              alignSelf: { xs: "flex-start", sm: "center" },
              minHeight: 42,
              borderColor: SOFT_BORDER,
              borderRadius: "8px",
              color: PROFILE_GREEN,
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            Invite member
          </Button>
        )}
      </Stack>

      <Box
        sx={{
          display: { xs: "none", sm: "grid" },
          gridTemplateColumns: "minmax(0, 2fr) 1fr 1fr",
          gap: 2,
          px: 2,
          py: 1.25,
          bgcolor: "#F7F8F2",
          borderTop: `1px solid ${SOFT_BORDER}`,
        }}
      >
        {["Member", "Role", "Status"].map((label) => (
          <Typography
            key={label}
            sx={{ color: MUTED_TEXT, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}
          >
            {label}
          </Typography>
        ))}
      </Box>
      {members.map((member) => (
        <MemberRow key={member.id} member={member} />
      ))}
      {pendingInvitation && <MemberRow member={pendingInvitation} />}
      <Typography
        sx={{
          px: { xs: 2.25, sm: 3 },
          py: 1.75,
          color: MUTED_TEXT,
          fontSize: 12,
          borderTop: `1px solid ${SOFT_BORDER}`,
        }}
      >
        Only the farm owner can manage members and invitations.
      </Typography>
    </Paper>
  );
}
