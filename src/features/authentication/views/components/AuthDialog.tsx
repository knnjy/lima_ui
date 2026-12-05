import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandName } from '../../../../shared/components/BrandName';
import limaLogo from '../../../../shared/assets/lima-logo.png';
import { tokens } from '../../../../shared/theme/tokens';
import { useLoginViewModel } from '../../viewModel/LoginUseCase';
import { useRegisterViewModel } from '../../viewModel/RegisterUseCase';
import PrivacyModal from '../../../landing/views/components/PrivacyModal';
import TermsModal from '../../../landing/views/components/TermsModal';

export type AuthDialogMode = 'sign-in' | 'sign-up';

interface AuthDialogProps {
  mode: AuthDialogMode | null;
  onClose: () => void;
  onSwitchMode: (mode: AuthDialogMode) => void;
}

export default function AuthDialog({ mode, onClose, onSwitchMode }: AuthDialogProps) {
  const { t } = useTranslation('landing');
  const login = useLoginViewModel();
  const register = useRegisterViewModel();
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [legalDocument, setLegalDocument] = useState<'terms' | 'privacy' | null>(null);
  const [hasReadTerms, setHasReadTerms] = useState(false);
  const [hasReadPrivacy, setHasReadPrivacy] = useState(false);

  const isSignUp = mode === 'sign-up';
  const hasReadRequiredDocuments = hasReadTerms && hasReadPrivacy;
  const title = isSignUp ? t('auth.signUpTitle') : t('auth.signInTitle');

  const openLegalDocument = (
    event: React.MouseEvent<HTMLButtonElement>,
    document: 'terms' | 'privacy',
  ) => {
    event.preventDefault();
    event.stopPropagation();
    setLegalDocument(document);
  };

  const completeLegalDocument = () => {
    if (legalDocument === 'terms') setHasReadTerms(true);
    if (legalDocument === 'privacy') setHasReadPrivacy(true);
    setLegalDocument(null);
  };

  return (
    <>
    <Dialog
      open={mode !== null}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="landing-auth-title"
      aria-describedby="landing-auth-description"
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: 'blur(3px)',
          },
        },
      }}
      PaperProps={{
        sx: {
          maxWidth: 430,
          borderRadius: '12px',
          border: `1px solid ${tokens.colors.border}`,
          boxShadow: '0 24px 70px rgba(16, 32, 23, 0.28)',
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 56,
          px: 3,
          pt: 1,
          color: tokens.colors.primary.main,
          fontWeight: 700,
        }}
      >
        <Box
          component="img"
          src={limaLogo}
          alt=""
          aria-hidden="true"
          sx={{ width: 30, height: 30, objectFit: 'contain', mr: 0.75 }}
        />
        <Typography component="span" sx={{ fontSize: 20, fontWeight: 700 }}>
          <BrandName />
        </Typography>
        <IconButton
          aria-label={t('auth.close')}
          onClick={onClose}
          size="small"
          sx={{ position: 'absolute', top: '50%', right: 16, transform: 'translateY(-50%)' }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <DialogContent sx={{ pt: '8px !important', pb: 3.5 }}>
        <Typography
          id="landing-auth-title"
          component="h2"
          sx={{ m: 0, color: tokens.colors.text.primary, fontSize: 22, fontWeight: 700 }}
        >
          {title}
        </Typography>
        <Typography
          id="landing-auth-description"
          sx={{ mt: 0.75, mb: 2.5, color: tokens.colors.text.secondary, fontSize: 12, lineHeight: 1.6 }}
        >
          {isSignUp ? t('auth.signUpDescription') : t('auth.signInDescription')}
        </Typography>

        {isSignUp ? (
          <Box
            component="form"
            onSubmit={(event) =>
              register.handleSubmit(event, hasReadRequiredDocuments)
            }
            noValidate
          >
            {register.error && <Alert severity="error" sx={{ mb: 2 }}>{register.error}</Alert>}
            <TextField
              fullWidth
              required
              type="email"
              label={t('auth.email')}
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              value={register.email}
              onChange={(event) => register.setEmail(event.target.value)}
              size="small"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              required
              label={t('auth.password')}
              placeholder={t('auth.createPasswordPlaceholder')}
              type={register.showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={register.password}
              onChange={(event) => register.setPassword(event.target.value)}
              size="small"
              helperText={t('auth.passwordHint')}
              sx={{
                mb: 1,
                '& input::-ms-reveal, & input::-ms-clear': { display: 'none' },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={register.showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      onClick={() => register.setShowPassword((visible) => !visible)}
                      edge="end"
                      size="small"
                    >
                      {register.showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              required
              label={t('auth.confirmPassword')}
              type={register.showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={register.confirmPassword}
              onChange={(event) => register.setConfirmPassword(event.target.value)}
              size="small"
              sx={{
                mb: 1,
                '& input::-ms-reveal, & input::-ms-clear': { display: 'none' },
              }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={register.agree}
                  disabled={!hasReadRequiredDocuments}
                  onChange={(event) => register.setAgree(event.target.checked)}
                  size="small"
                />
              }
              label={
                <Typography sx={{ fontSize: 11, color: tokens.colors.text.secondary }}>
                  {t('auth.agreeToTerms')}{' '}
                  <MuiLink
                    component="button"
                    type="button"
                    onClick={(event) => openLegalDocument(event, 'terms')}
                  >
                    {t('auth.terms')}
                  </MuiLink>{' '}
                  {t('auth.and')}{' '}
                  <MuiLink
                    component="button"
                    type="button"
                    onClick={(event) => openLegalDocument(event, 'privacy')}
                  >
                    {t('auth.privacyPolicy')}
                  </MuiLink>
                </Typography>
              }
              disabled={!hasReadRequiredDocuments}
              sx={{ mt: 0.5, mb: 1, alignItems: 'flex-start' }}
            />
            <Typography
              aria-live="polite"
              sx={{ mb: 1, color: tokens.colors.text.secondary, fontSize: 10 }}
            >
              {hasReadRequiredDocuments
                ? t('auth.legalDocumentsRead')
                : t('auth.readLegalDocuments')}
            </Typography>
            <Button
              type="submit"
              fullWidth
              disabled={register.loading || !hasReadRequiredDocuments || !register.agree}
              variant="contained"
              sx={{ mt: 1, py: 1.25, textTransform: 'none', fontWeight: 600 }}
            >
              {register.loading ? <CircularProgress size={22} color="inherit" /> : t('auth.createAccount')}
            </Button>
            <Typography sx={{ mt: 2, textAlign: 'center', color: tokens.colors.text.secondary, fontSize: 11 }}>
              {t('auth.haveAccount')}{' '}
              <MuiLink component="button" type="button" onClick={() => onSwitchMode('sign-in')}>
                {t('auth.signIn')}
              </MuiLink>
            </Typography>
          </Box>
        ) : (
          <Box component="form" onSubmit={login.handleSubmit} noValidate>
            {login.error && <Alert severity="error" sx={{ mb: 2 }}>{login.error}</Alert>}
            <TextField
              fullWidth
              required
              type="email"
              label={t('auth.email')}
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              value={login.email}
              onChange={(event) => login.setEmail(event.target.value)}
              size="small"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              required
              label={t('auth.password')}
              placeholder={t('auth.enterPasswordPlaceholder')}
              type={showLoginPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={login.password}
              onChange={(event) => login.setPassword(event.target.value)}
              size="small"
              sx={{
                mb: 0.5,
                '& input::-ms-reveal, & input::-ms-clear': { display: 'none' },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showLoginPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      onClick={() => setShowLoginPassword((visible) => !visible)}
                      edge="end"
                      size="small"
                    >
                      {showLoginPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
              <MuiLink component={RouterLink} to="/forgot-password" sx={{ fontSize: 11 }}>
                {t('auth.forgotPassword')}
              </MuiLink>
            </Box>
            <Button
              type="submit"
              fullWidth
              disabled={login.loading}
              variant="contained"
              sx={{ py: 1.25, textTransform: 'none', fontWeight: 600 }}
            >
              {login.loading ? <CircularProgress size={22} color="inherit" /> : t('auth.signIn')}
            </Button>
            <Typography sx={{ mt: 2, textAlign: 'center', color: tokens.colors.text.secondary, fontSize: 11 }}>
              {t('auth.newToLima')}{' '}
              <MuiLink component="button" type="button" onClick={() => onSwitchMode('sign-up')}>
                {t('auth.signUp')}
              </MuiLink>
            </Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
    <TermsModal
      open={isSignUp && legalDocument === 'terms'}
      onClose={() => setLegalDocument(null)}
      onReadComplete={completeLegalDocument}
    />
    <PrivacyModal
      open={isSignUp && legalDocument === 'privacy'}
      onClose={() => setLegalDocument(null)}
      onReadComplete={completeLegalDocument}
    />
    </>
  );
}
