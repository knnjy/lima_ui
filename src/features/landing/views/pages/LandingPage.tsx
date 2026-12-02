import { Box, Typography, Button, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { tokens } from '../../../../shared/theme/tokens';
import farmPhoto from '../../../../shared/assets/landing_hero_image.png'
import { useTranslation } from 'react-i18next';


export default function LandingPage() {
  const { t } = useTranslation('landing');
  const features = [
    {
      title: t('features.animalRecords.title'),
      desc: t('features.animalRecords.description'),
    },
    {
      title: t('features.feedTracking.title'),
      desc: t('features.feedTracking.description'),
    },
    {
      title: t('features.healthReminders.title'),
      desc: t('features.healthReminders.description'),
    },
    {
      title: t('features.salesExpenses.title'),
      desc: t('features.salesExpenses.description'),
    },
    {
      title: t('features.weatherWarnings.title'),
      desc: t('features.weatherWarnings.description'),
    },
    {
      title: t('features.aiSuggestions.title'),
      desc: t('features.aiSuggestions.description'),
    },
  ];
  const steps = [
    {
      n: 1,
      title: t('how.createFarm.title'),
      desc: t('how.createFarm.description'),
    },
    {
      n: 2,
      title: t('how.addAnimals.title'),
      desc: t('how.addAnimals.description'),
    },
    {
      n: 3,
      title: t('how.trackDay.title'),
      desc: t('how.trackDay.description'),
    },
  ];

  return (
    <Box
      sx={{
        backgroundColor: tokens.colors.background.default,
        fontFamily: tokens.fontFamily.body,
        color: tokens.colors.text.primary,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        minHeight: '100vh',
      }}
    >
      {/* NAV */}
      <Box
        component="nav"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', md: 'center' },
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
          px: { xs: 2, md: '80px' },
          py: '23px',
          pl: { xs: 2, md: '132px' },
          backgroundColor: '#FFFFFF',
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          boxSizing: 'border-box',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: { xs: '100%', md: 'auto' },
            gap: { xs: 1.5, md: 5 },
          }}
        >
          <MuiLink
            component={RouterLink}
            to="/"
            sx={{
              fontWeight: 700,
              fontSize: { xs: 26, sm: 30 },
              lineHeight: 1.15,
              mr: { xs: 0, md: 4.5 },
              color: tokens.colors.text.primary,
              textDecoration: 'none',
              '&:hover': { opacity: 0.8 },
            }}
          >
            LiMa
          </MuiLink>
          <MuiLink
            href="#features"
            sx={{
              fontWeight: 500,
              fontSize: 14,
              color: tokens.colors.text.primary,
              textDecoration: 'none',
              '&:hover': { opacity: 0.8 },
            }}
          >
            {t('nav.features')}
          </MuiLink>
          <MuiLink
            href="#how"
            sx={{
              fontWeight: 500,
              fontSize: 14,
              color: tokens.colors.text.primary,
              textDecoration: 'none',
              '&:hover': { opacity: 0.8 },
            }}
          >
            {t('nav.howItWorks')}
          </MuiLink>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'flex-end',
            width: { xs: '100%', md: 'auto' },
            gap: { xs: 2, md: 3.5 },
          }}
        >
          
          <MuiLink
            component={RouterLink}
            to="/login"
            sx={{
              fontWeight: 500,
              fontSize: 14,
              color: tokens.colors.text.primary,
              textDecoration: 'none',
              '&:hover': { opacity: 0.8 },
            }}
          >
            {t('nav.signIn')}
          </MuiLink>
          <Button
            component={RouterLink}
            to="/register"
            sx={{
              width: { xs: 'auto', md: 156 },
              minWidth: 0,
              height: { xs: 42, md: 46 },
              px: { xs: 1.5, sm: 2 },
              whiteSpace: 'nowrap',
              backgroundColor: tokens.colors.primary.main,
              borderRadius: tokens.radius.sm,
              color: '#FFFFFF',
              fontWeight: 500,
              fontSize: { xs: 14, md: 16 },
              '&:hover': { backgroundColor: tokens.colors.primary.dark },
            }}
          >
            {t('nav.createAccount')}
          </Button>
        </Box>
      </Box>

      {/* HERO */}
      <Box
        component="section"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'flex-start',
          minHeight: { xs: 580, md: 658 },
          px: { xs: 3, md: '80px' },
          pt: { xs: 4, md: '54px' },
          pb: { xs: 5, md: '80px' },
          boxSizing: 'border-box',
          backgroundColor: tokens.colors.background.default,
        }}
      >
        {/* Hero image */}
        <Box
          component="img"
          src={farmPhoto}
          alt={t('hero.imageAlt')}
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: { xs: '100%', md: '70%' },
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
          }}
        />
        {/* Left fade overlay */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: {
              xs: 'linear-gradient(180deg, rgba(247,248,242,0.97) 0%, rgba(247,248,242,0.93) 58%, rgba(247,248,242,0.78) 100%)',
              md: 'linear-gradient(90deg, #F7F8F2 0%, rgba(247,248,242,0.97) 42%, rgba(247,248,242,0.7) 62%, rgba(247,248,242,0.05) 80%, rgba(247,248,242,0) 100%)',
            },
            display: 'block',
            zIndex: 1,
          }}
        />

        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: { xs: 2.5, md: '45px' },
            pt: 2,
            flex: { xs: '1 1 auto', md: '1 1 460px' },
            width: { xs: '100%', md: 'auto' },
            maxWidth: 646,
            zIndex: 1,
          }}
        >
          <Typography
            sx={{
              m: 0,
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: '0.08em',
              color: tokens.colors.secondary.dark,
            }}
          >
            {t('hero.eyebrow')}
          </Typography>
          <Typography
            component="h1"
            sx={{
              m: 0,
              fontWeight: 700,
              fontSize: {
                xs: 'clamp(32px, 8vw, 40px)',
                sm: 'clamp(36px, 5vw, 46px)',
                md: 'clamp(38px, 4.4vw, 54px)',
              },
              lineHeight: 1.15,
              color: tokens.colors.text.primary,
              fontFamily: tokens.fontFamily.heading,
              overflowWrap: 'break-word',
            }}
          >
            {t('hero.titleLine1')}
            <br />
            {t('hero.titleLine2')}
            <br />
            <Box component="span" sx={{ color: tokens.colors.secondary.main }}>
              {t('hero.titleHighlight')}
            </Box>
          </Typography>
          <Typography
            sx={{
              m: 0,
              fontSize: { xs: 16, sm: 18, md: 20 },
              lineHeight: 1.5,
              color: tokens.colors.text.secondary,
            }}
          >
            {t('hero.description')}
          </Typography>
          <Button
            component={RouterLink}
            to="/register"
            sx={{
              width: 220,
              height: 68,
              backgroundColor: tokens.colors.primary.main,
              borderRadius: tokens.radius.sm,
              color: '#FFFFFF',
              fontWeight: 500,
              fontSize: 16,
              '&:hover': { backgroundColor: tokens.colors.primary.dark },
            }}
          >
            {t('hero.getStarted')}
          </Button>
        </Box>
      </Box>

      {/* FEATURES */}
      <Box
        id="features"
        component="section"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 4,
          px: { xs: 2, sm: 3, md: '80px' },
          py: 7,
          backgroundColor: tokens.colors.background.features,
          boxSizing: 'border-box',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography
            component="h2"
            sx={{
              m: 0,
              fontFamily: tokens.fontFamily.heading,
              fontWeight: 700,
              fontSize: { xs: 26, sm: 32 },
              lineHeight: 1.2,
              color: tokens.colors.text.primary,
            }}
          >
            {t('features.heading')}
          </Typography>
          <Typography
            sx={{
              m: 0,
              fontSize: { xs: 16, sm: 18 },
              lineHeight: 1.5,
              color: tokens.colors.text.muted,
            }}
          >
            {t('features.subtitle')}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            width: '100%',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: 2.5,
            
          }}
        >
          {features.map((f) => (
            <Box
              key={f.title}
              sx={{
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                p: 3,
                minHeight: 144,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${tokens.colors.primary.main}`,
                borderRadius: tokens.radius.lg,
              }}
            >
              <Typography
                component="h3"
                sx={{
                  m: 0,
                  fontFamily: tokens.fontFamily.heading,
                  fontWeight: 700,
                  fontSize: 17,
                  lineHeight: 1.4,
                  color: '#1B241E',
                }}
              >
                {f.title}
              </Typography>
              <Typography
                sx={{
                  m: 0,
                  fontSize: 14,
                  lineHeight: 1.55,
                  color: tokens.colors.text.muted,
                }}
              >
                {f.desc}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* HOW IT WORKS */}
      <Box
        id="how"
        component="section"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 3.5,
          px: { xs: 2, sm: 3, md: '85px' },
          pt: '70px',
          pb: 7,
          boxSizing: 'border-box',
        }}
      >
        <Typography
          component="h2"
          sx={{
            m: 0,
            fontFamily: tokens.fontFamily.heading,
            fontWeight: 700,
            fontSize: { xs: 26, sm: 32 },
            lineHeight: 1.25,
            color: '#1B241E',
          }}
        >
          {t('how.heading')}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: 2.5,
          }}
        >
          {steps.map((s) => (
            <Box key={s.n} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: 32,
                  height: 32,
                  borderRadius: '999px',
                  backgroundColor: tokens.colors.accent.orange,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {s.n}
              </Box>
              <Typography
                component="h3"
                sx={{
                  m: 0,
                  fontWeight: 700,
                  fontSize: { xs: 18, sm: 20 },
                  lineHeight: 1.4,
                  color: '#1B241E',
                }}
              >
                {s.title}
              </Typography>
              <Typography
                sx={{
                  m: 0,
                  fontSize: { xs: 16, sm: 18 },
                  lineHeight: 1.55,
                  color: tokens.colors.text.muted,
                }}
              >
                {s.desc}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* CTA */}
      <Box
        component="section"
        sx={{
          px: { xs: 2, md: '160px' },
          pb: 7,
          boxSizing: 'border-box',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2.25,
            py: 7,
            px: 3,
            backgroundColor: tokens.colors.background.cta,
            borderRadius: tokens.radius.xl,
            boxSizing: 'border-box',
            textAlign: 'center',
          }}
        >
          <Typography
            component="h2"
            sx={{
              m: 0,
              fontFamily: tokens.fontFamily.heading,
              fontWeight: 700,
              fontSize: { xs: 24, sm: 30 },
              lineHeight: 1.25,
              color: '#FFFFFF',
            }}
          >
            {t('cta.heading')}
          </Typography>
          <Typography
            sx={{
              m: 0,
              fontSize: 15,
              lineHeight: 1.55,
              color: tokens.colors.text.light,
            }}
          >
            {t('cta.description')}
          </Typography>
          <Button
            component={RouterLink}
            to="/register"
            sx={{
              minHeight: 47,
              px: 3.5,
              backgroundColor: '#FFFFFF',
              borderRadius: tokens.radius.md,
              color: tokens.colors.background.cta,
              fontWeight: 700,
              fontSize: 15,
              '&:hover': { backgroundColor: '#f0f0f0' },
            }}
          >
            {t('cta.button')}
          </Button>
        </Box>
      </Box>

      {/* FOOTER */}
      <Box
        component="footer"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 3,
          px: { xs: 3, md: '160px' },
          py: 3.5,
          borderTop: `1px solid ${tokens.colors.border}`,
          boxSizing: 'border-box',
        }}
      >
        <Typography sx={{ fontSize: 13, lineHeight: 1.5, color: tokens.colors.text.muted }}>
          LiMa
        </Typography>
        <Typography sx={{ fontSize: 13, lineHeight: 1.5, color: tokens.colors.text.muted }}>
          {t('footer.legal')}
        </Typography>
      </Box>
    </Box>
  );
}
