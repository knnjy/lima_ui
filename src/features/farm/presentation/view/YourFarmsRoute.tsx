import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { getCurrentUser, signOut } from '../../../authentication/model/auth_model';
import { apiClient } from '../../../../app/providers/clients/api_client';
import { ProfileEndpoints } from '../../../../app/providers/endpoints/profile_endpoints';
import { profileRepositoriesImpl } from '../../../profile/model/repositories/profileRepositoriesImpl';
import type { ProfileStatus } from '../../../profile/model/repositories/profileRepositories';
import { supabaseFarmsRepository } from '../../model/repositories/supabaseFarmsRepository';
import { InvitationRepositoryImp } from '../../model/repositories/InvitationRepositoryImp';
import { YourFarmsPage } from './YourFarmPage';
import { FloatingChatWidget } from '../../../chatbot/presentation/components/FloatingChatWidget';

interface UserProfile {
  first_name: string | null;
}

export function YourFarmsRoute() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [hasProfile, setHasProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [setupDialogOpen, setSetupDialogOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const { data, error } = await getCurrentUser();
        if (!active) return;

        if (error || !data.user) {
          navigate('/login', { replace: true });
          return;
        }

        setUserEmail(data.user.email ?? '');

        let profileStatus: ProfileStatus;
        try {
          profileStatus = await profileRepositoriesImpl.getProfileStatus();
        } catch (statusError) {
          if (!active) return;
          setUserName('Farmer');
          setProfileError(
            statusError instanceof Error
              ? `We couldn't check your profile setup: ${statusError.message}`
              : "We couldn't check your profile setup.",
          );
          return;
        }

        if (!active) return;
        setHasProfile(profileStatus.has_profile);
        if (!profileStatus.has_profile) {
          setSetupDialogOpen(true);
        }

        if (!profileStatus.has_profile) {
          setUserName('Farmer');
          return;
        }

        try {
          const profile = await apiClient.get<UserProfile>(
            ProfileEndpoints.getProfile,
          );
          if (!active) return;

          setUserName(profile.first_name?.trim() || 'Farmer');
        } catch {
          if (!active) return;
          setUserName('Farmer');
          setProfileError("We couldn't load your profile name.");
        }
      } catch {
        if (active) {
          navigate('/login', { replace: true });
        }
      } finally {
        if (active) {
          setCheckingSession(false);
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
    navigate('/login', { replace: true });
  };

  if (checkingSession) {
    return null;
  }

  return (
    <>
      <YourFarmsPage
        deps={{
          repository: supabaseFarmsRepository,
          invitationRepository: InvitationRepositoryImp,
          navigate,
        }}
        userName={userName}
        profileError={profileError}
        onLogout={() => void handleLogout()}
      />
      <Dialog
        open={setupDialogOpen}
        onClose={() => setSetupDialogOpen(false)}
        aria-labelledby="profile-setup-dialog-title"
        aria-describedby="profile-setup-dialog-description"
      >
        <DialogTitle id="profile-setup-dialog-title">
          Set up your profile?
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="profile-setup-dialog-description">
            Complete your profile and preferences to personalize your LiMa
            experience. You can also skip this for now.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSetupDialogOpen(false)}>
            Skip for now
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate('/onboarding', {
              state: { email: userEmail, hasProfile },
            })}
          >
            Set up profile
          </Button>
        </DialogActions>
      </Dialog>
      <FloatingChatWidget />
    </>
  );
}
