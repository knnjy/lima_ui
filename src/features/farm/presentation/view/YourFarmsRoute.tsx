import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, signOut } from '../../../authentication/model/auth_model';
import { apiClient } from '../../../../app/providers/clients/api_client';
import { ProfileEndpoints } from '../../../../app/providers/endpoints/profile_endpoints';
import { supabaseFarmsRepository } from '../../model/repositories/supabaseFarmsRepository';
import { InvitationRepositoryImp } from '../../model/repositories/InvitationRepositoryImp';
import { YourFarmsPage } from './YourFarmPage';

interface UserProfile {
  first_name: string | null;
}

export function YourFarmsRoute() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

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
  );
}
