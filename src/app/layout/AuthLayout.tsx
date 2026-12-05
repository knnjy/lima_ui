
import type { ReactNode } from 'react';
import { Box, Link as MuiLink, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { tokens } from '../../shared/theme/tokens';
import { BrandName } from '../../shared/components/BrandName';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  mode?: 'sign-in' | 'sign-up';
  backgroundImage?: string;
}

/**
 * Shared layout for authentication pages:
 * Login, Register, and Forgot Password.
 */
export default function AuthLayout({
  children,
  title,
  subtitle,
  backgroundImage,
}: AuthLayoutProps) {

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: tokens.colors.background.default,
        ...(backgroundImage
          ? {
              backgroundImage: `linear-gradient(rgba(247, 248, 242, 0.78), rgba(247, 248, 242, 0.88)), url("${backgroundImage}")`,
              backgroundPosition: 'center',
              backgroundSize: 'cover',
              backgroundRepeat: 'no-repeat',
            }
          : {}),
        fontFamily: tokens.fontFamily.body,
        color: tokens.colors.text.primary,
      }}
    >
      {/* HEADER */}
      <Box
        component="header"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: { xs: 3, md: 10 },
          py: 2.5,
          backgroundColor: tokens.colors.background.paper,
          borderBottom: `1px solid ${tokens.colors.border}`,
        }}
      >
        <MuiLink
          component={RouterLink}
          to="/"
          sx={{
            fontWeight: 700,
            fontSize: tokens.typography.logo,
            color: tokens.colors.text.primary,
            textDecoration: 'none',
            '&:hover': { opacity: 0.8 },
          }}
        >
          <BrandName />
        </MuiLink>

      </Box>

      {/* MAIN CONTENT */}
      <Box
        component="main"
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: 1440,
          mx: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: { xs: 5, md: 8, lg: 12 },
          px: { xs: 3, sm: 5, md: 8, lg: 10 },
          py: { xs: 5, md: 7 },
          flexDirection: { xs: 'column', md: 'row' },
        }}
      >
       
        {/* RIGHT SECTION - AUTHENTICATION CARD */}
        <Box
          sx={{
            flex: '1 1 400px',
            width: '100%',
            maxWidth: { xs: '100%', md: 550 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              width: '100%',
              backgroundColor: tokens.colors.background.paper,
              borderRadius: tokens.radius.md,
              border: `1px solid ${tokens.colors.border}`,
              boxShadow: tokens.shadows.card,
              p: { xs: 3, sm: 4.5 },
            }}
          >
            {/* TITLE */}
            <Typography
              component="h2"
              sx={{
                m: 0,
                mb: 1,
                fontFamily: tokens.fontFamily.heading,
                fontWeight: 700,
                fontSize: {
                  xs: tokens.typography.cardTitleSmall,
                  sm: tokens.typography.cardTitleLarge,
                },
                lineHeight: 1.25,
                color: tokens.colors.text.primary,
                textAlign: 'center',
              }}
            >
              {title}
            </Typography>

            {/* SUBTITLE */}
            {subtitle && (
              <Typography
                sx={{
                  m: 0,
                  mb: 4,
                  fontSize: tokens.typography.subtitle,
                  lineHeight: 1.5,
                  color: tokens.colors.text.secondary,
                  textAlign: 'center',
                }}
              >
                {subtitle}
              </Typography>
            )}

            {/* PAGE CONTENT */}
            {children}
          </Box>
        </Box>
      </Box>

      {/* FOOTER */}
      <Box
        component="footer"
        sx={{
          py: 2,
          px: 3,
          textAlign: 'center',
          fontSize: tokens.typography.small,
          color: tokens.colors.text.muted,
          borderTop: `1px solid ${tokens.colors.border}`,
        }}
      >
        <BrandName /> · Built for Filipino farm owners
      </Box>
    </Box>
  );
}
