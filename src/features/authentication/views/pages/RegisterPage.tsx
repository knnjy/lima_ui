import {
  Box,
  Button,
  TextField,
  Typography,
  Link as MuiLink,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '../../../../app/layout/AuthLayout';
import { tokens } from '../../../../shared/theme/tokens';
import { useRegisterViewModel } from '../../viewModel/RegisterUseCase';

export default function RegisterPage() {
  const { t } = useTranslation('landing');
  const {
    email,
    password,
    confirmPassword,
    showPassword,
    agree,
    loading,
    error,
    setEmail,
    setPassword,
    setConfirmPassword,
    setShowPassword,
    setAgree,
    handleSubmit,
  } = useRegisterViewModel();

  return (
    <AuthLayout
      title={t('auth.signUpTitle')}
      subtitle={t('auth.signUpDescription')}
    >
      <Box component="form" onSubmit={handleSubmit} noValidate>
        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: tokens.radius.sm }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={{ mb: 2.5 }}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          fullWidth
          label={t('auth.password')}
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{ mb: 2.5 }}
          InputLabelProps={{ shrink: true }}
          helperText={t('auth.passwordHint')}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                  onClick={() => setShowPassword((v) => !v)}
                  edge="end"
                  size="small"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <TextField
          fullWidth
          label={t('auth.confirmPassword')}
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          sx={{ mb: 2 }}
          InputLabelProps={{ shrink: true }}
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              sx={{
                color: tokens.colors.primary.main,
                '&.Mui-checked': { color: tokens.colors.primary.main },
              }}
            />
          }
          label={
            <Typography sx={{ fontSize: 13, color: tokens.colors.text.secondary }}>
              {t('auth.agreeToTerms')}{' '}
              <MuiLink href="#" sx={{ color: tokens.colors.primary.main }}>
                {t('auth.terms')}
              </MuiLink>{' '}
              {t('auth.and')}{' '}
              <MuiLink href="#" sx={{ color: tokens.colors.primary.main }}>
                {t('auth.privacyPolicy')}
              </MuiLink>
            </Typography>
          }
          sx={{ mb: 3, alignItems: 'flex-start' }}
        />

        <Button
          type="submit"
          fullWidth
          disabled={loading}
          sx={{
            height: 52,
            backgroundColor: tokens.colors.primary.main,
            color: '#FFFFFF',
            fontWeight: 600,
            fontSize: 16,
            borderRadius: tokens.radius.sm,
            textTransform: 'none',
            '&:hover': { backgroundColor: tokens.colors.primary.dark },
            '&.Mui-disabled': { backgroundColor: tokens.colors.primary.main, opacity: 0.7 },
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : t('auth.createAccount')}
        </Button>

        <Typography
          sx={{
            mt: 3,
            textAlign: 'center',
            fontSize: 14,
            color: tokens.colors.text.secondary,
          }}
        >
          {t('auth.haveAccount')}{' '}
          <MuiLink
            component={RouterLink}
            to="/login"
            sx={{
              fontWeight: 600,
              color: tokens.colors.primary.main,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {t('auth.signIn')}
          </MuiLink>
        </Typography>
      </Box>
    </AuthLayout>
  );
}