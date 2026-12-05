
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
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '../../../../app/layout/AuthLayout';
import { tokens } from '../../../../shared/theme/tokens';
import { useLoginViewModel } from '../../viewModel/LoginUseCase';

export default function LoginPage() {
  const { t } = useTranslation('landing');
  const {
    email,
    password,
    showPassword,
    loading,
    error,
    setEmail,
    setPassword,
    setShowPassword,
    handleSubmit,
  } = useLoginViewModel();

  return (
    
    <AuthLayout
      title={t('auth.signInTitle')}
      subtitle={t('auth.signInDescription')}
      mode="sign-in"
    >
      
      
      <Box component="form" onSubmit={handleSubmit} noValidate>
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: tokens.radius.md,
            }}
          >
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          label={t('auth.email')}
          type="email"
          placeholder={t('auth.emailPlaceholder')}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          sx={{ mb: 2.5 }}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          fullWidth
          label={t('auth.password')}
          type={showPassword ? 'text' : 'password'}
          placeholder={t('auth.enterPasswordPlaceholder')}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          sx={{ mb: 1.5 }}
          InputLabelProps={{ shrink: true }}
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

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
          <MuiLink
            component={RouterLink}
            to="/forgot-password"
            sx={{
              fontSize: 13,
              fontWeight: 500,
              color: tokens.colors.secondary.dark,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {t('auth.forgotPassword')}
          </MuiLink>
        </Box>

        <Button
          type="submit"
          fullWidth
          disabled={loading}
          sx={{
            height: 52,
            backgroundColor: tokens.colors.primary.main,
            color: tokens.colors.primary.contrast,
            fontWeight: 600,
            fontSize: 15,
            borderRadius: tokens.radius.md,
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: tokens.colors.primary.light,
              boxShadow: 'none',
            },
            '&.Mui-disabled': {
              backgroundColor: tokens.colors.primary.main,
              color: tokens.colors.primary.contrast,
              opacity: 0.7,
            },
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            t('auth.signIn')
          )}
        </Button>

        <Typography
          sx={{
            mt: 3,
            textAlign: 'center',
            fontSize: 13,
            color: tokens.colors.text.secondary,
          }}
        >
          {t('auth.newToLima')}{' '}
          <MuiLink
            component={RouterLink}
            to="/register"
            sx={{
              fontWeight: 600,
              color: tokens.colors.primary.main,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {t('auth.signUp')}
          </MuiLink>
        </Typography>
      </Box>
    </AuthLayout>
  );
}
