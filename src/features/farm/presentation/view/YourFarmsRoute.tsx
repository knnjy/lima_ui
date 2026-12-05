import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { getCurrentUser, signOut } from '../../../authentication/model/auth_model';
import i18n from '../../../../app/localization/i18n';
import { apiClient } from '../../../../app/providers/clients/api_client';
import { ProfileEndpoints } from '../../../../app/providers/endpoints/profile_endpoints';
import { profileRepositoriesImpl } from '../../../profile/model/repositories/profileRepositoriesImpl';
import {
  DEFAULT_PROFILE_LANGUAGE,
  loadProfileLanguagePreference,
} from '../../../profile/model/languagePreference';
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
  const { t } = useTranslation('ui');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [hasProfile, setHasProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [languagePreferenceError, setLanguagePreferenceError] = useState<
    string | null
  >(null);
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
        try {
          const language = await loadProfileLanguagePreference();
          await i18n.changeLanguage(language);
        } catch (languageError) {
          await i18n.changeLanguage(DEFAULT_PROFILE_LANGUAGE);
          setLanguagePreferenceError(
            languageError instanceof Error
              ? languageError.message
              : "We couldn't load or initialize your language preference.",
          );
        }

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
        languagePreferenceError={languagePreferenceError}
        onLogout={() => void handleLogout()}
      />
      <Dialog
        open={setupDialogOpen}
        onClose={() => setSetupDialogOpen(false)}
        aria-labelledby="profile-setup-dialog-title"
        aria-describedby="profile-setup-dialog-description"
      >
        <DialogTitle id="profile-setup-dialog-title">
          {t('onboarding.setupProfileQuestion')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="profile-setup-dialog-description">
            {t('onboarding.setupProfileDescription')}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSetupDialogOpen(false)}>
            {t('onboarding.skipForNow')}
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate('/onboarding', {
              state: { email: userEmail, hasProfile },
            })}
          >
            {t('onboarding.setupProfile')}
          </Button>
        </DialogActions>
      </Dialog>
      <FloatingChatWidget />
    </>
  );
}
