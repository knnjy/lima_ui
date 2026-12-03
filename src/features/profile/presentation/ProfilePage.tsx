import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AccountLayout } from "../../../app/layout/Account";
import { apiClient } from "../../../app/providers/clients/api_client";
import { ProfileEndpoints } from "../../../app/providers/endpoints/profile_endpoints";
import {
  getCurrentUser,
  signOut,
} from "../../authentication/model/auth_model";

interface UserProfile {
  user_id: string;
  first_name: string | null;
  middle_name: string | null;
  last_name: string | null;
  suffix: string | null;
  birth_date: string | null;
  gender: string | null;
  profile_photo_path: string | null;
}

interface ProfileFieldProps {
  label: string;
  value: string;
}

function ProfileField({ label, value }: ProfileFieldProps) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography fontWeight={600}>{value}</Typography>
    </Box>
  );
}

function formatBirthDate(value: string | null) {
  if (!value) return "Not provided";

  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return value;

  return new Date(year, month - 1, day).toLocaleDateString();
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const { data, error: authError } = await getCurrentUser();
        if (!active) return;

        if (authError || !data.user) {
          navigate("/login", { replace: true });
          return;
        }

        setEmail(data.user.email ?? "");
        const userProfile = await apiClient.get<UserProfile>(
          ProfileEndpoints.getProfile,
        );
        if (active) {
          setProfile(userProfile);
        }
      } catch {
        if (active) {
          setError("We couldn't load your profile. Please try again later.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  const fullName = profile
    ? [
        profile.first_name,
        profile.middle_name,
        profile.last_name,
        profile.suffix,
      ]
        .filter((part): part is string => Boolean(part?.trim()))
        .map((part) => part.trim())
        .join(" ")
    : "";

  return (
    <AccountLayout
      onLogout={() => void handleLogout()}
      footerNote="You can own a farm and work with other farms using the same account."
    >
      <Stack spacing={3} sx={{ maxWidth: 900, mx: "auto" }}>
        <Box>
          <Typography variant="h4" component="h1" fontWeight={700} color="primary">
            Profile
          </Typography>
          <Typography color="text.secondary">
            View your personal information.
          </Typography>
        </Box>

        {loading && (
          <Stack direction="row" spacing={2} alignItems="center" role="status">
            <CircularProgress size={20} />
            <Typography>Loading your profile…</Typography>
          </Stack>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        {profile && (
          <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 } }}>
            <Stack spacing={4}>
              <Stack direction="row" spacing={2.5} alignItems="center">
                <Avatar
                  src={profile.profile_photo_path || undefined}
                  alt={fullName || "Profile photo"}
                  sx={{ width: 88, height: 88, bgcolor: "secondary.light" }}
                >
                  <PersonOutlineIcon sx={{ fontSize: 48, color: "primary.main" }} />
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    {fullName || "Profile"}
                  </Typography>
                  <Typography color="text.secondary">
                    {email || "Email not available"}
                  </Typography>
                </Box>
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 3,
                }}
              >
                <ProfileField label="First name" value={profile.first_name?.trim() || "Not provided"} />
                <ProfileField label="Middle name" value={profile.middle_name?.trim() || "Not provided"} />
                <ProfileField label="Last name" value={profile.last_name?.trim() || "Not provided"} />
                <ProfileField label="Suffix" value={profile.suffix?.trim() || "Not provided"} />
                <ProfileField label="Birth date" value={formatBirthDate(profile.birth_date)} />
                <ProfileField label="Gender" value={profile.gender?.trim() || "Not provided"} />
              </Box>
            </Stack>
          </Paper>
        )}
      </Stack>
    </AccountLayout>
  );
}
