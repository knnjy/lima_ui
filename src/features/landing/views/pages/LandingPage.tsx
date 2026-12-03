import { Link as RouterLink } from 'react-router-dom';
<<<<<<< HEAD
import farmPhoto from '../../../../shared/assets/landing_hero_image.png';
import cattlePhoto from '../../assets/animal-cattle.jpg';
import chickenPhoto from '../../assets/animal-chicken.jpg';
import duckPhoto from '../../assets/animal-duck.jpg';
import goatPhoto from '../../assets/animal-goat.jpg';
import pigPhoto from '../../assets/animal-pig.jpg';
import farmerPhoto from '../../assets/about-farmer.jpg';
import farmersPhoto from '../../assets/about-farmers.jpg';
import pasturePhoto from '../../assets/about-pasture.jpg';
import ctaPhoto from '../../assets/cta-pasture.jpg';
=======
import { tokens } from '../../../../shared/theme/tokens';
import farmPhoto from '../../../../shared/assets/landing_hero_image.png'
import { useTranslation } from 'react-i18next';
>>>>>>> c397cdc2ed9b6dd8610b1855b1c1de82cad53011

const features = [
  { title: 'Animal records', text: 'Keep animal details, growth, and farm history together in one place.' },
  { title: 'Feed tracking', text: 'Record feed use and costs so you can plan supplies ahead.' },
  { title: 'Health reminders', text: 'Keep track of vaccinations, treatments, and upcoming checkups.' },
  { title: 'Sales and expenses', text: "Log what comes in and what goes out to understand your farm's profit." },
  { title: 'Weather warnings', text: 'Stay aware of weather changes so you can prepare your animals.' },
  { title: 'AI suggestions', text: 'Get practical suggestions to help you make sense of your farm data.' },
];

const animals = [
  { name: 'Cattle', image: cattlePhoto },
  { name: 'Pig', image: pigPhoto },
  { name: 'Goat', image: goatPhoto },
  { name: 'Duck', image: duckPhoto },
  { name: 'Chicken', image: chickenPhoto },
];

const aboutPhotos = [
  { image: farmersPhoto, alt: 'Farmers working with cattle' },
  { image: farmerPhoto, alt: 'Farmer caring for a chicken' },
  { image: pasturePhoto, alt: 'Cattle grazing on a farm' },
];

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
<<<<<<< HEAD
    <div className="landing">
      <header className="site-header">
        <RouterLink className="logo" to="/" aria-label="LiMa home">LiMa</RouterLink>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About us</a>
        </nav>
        <div className="header-actions">
          <div className="language-switch" role="group" aria-label="Language">
            <button className="language is-active" type="button" aria-pressed="true">EN</button>
            <button className="language" type="button" aria-pressed="false">FIL</button>
          </div>
          <RouterLink className="login" to="/login">Log in</RouterLink>
          <RouterLink className="create-account" to="/register">Create account</RouterLink>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> BUILT FOR YOUR HARVEST</div>
            <h1>Manage your livestock and believe in a better harvest.</h1>
            <p>Built for Filipino farm owners and workers.</p>
            <RouterLink className="hero-cta" to="/register">Get started</RouterLink>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-intro">
            <h2>What LiMa does</h2>
            <p>Everything you need to run your farm, in one simple place.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="records-section" id="how-it-works">
          <div className="records-copy">
            <span className="kicker">YOUR ANIMALS, ALL IN ONE PLACE</span>
            <h2>Record every animal you want</h2>
            <p>
              From cattle to pigs, goats, ducks, and chickens, LiMa provides a connected record system for every animal,
              tracking growth, health, feed, and farm details.
            </p>
          </div>
          <div className="animal-gallery">
            {animals.map((animal) => (
              <article className="animal-card" key={animal.name}>
                <img src={animal.image} alt={animal.name} loading="lazy" />
                <span>{animal.name}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <h2>About us</h2>
          <div className="about-content">
            <p>
              LiMa helps Filipino livestock farmers turn everyday farm records into confident decisions. By bringing
              records and daily operations into one place, LiMa provides clear insights, timely reminders, and
              AI-driven suggestions—so farmers can plan ahead and care for their livestock.
            </p>
            <div className="about-gallery">
              {aboutPhotos.map((photo) => (
                <img key={photo.alt} src={photo.image} alt={photo.alt} loading="lazy" />
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section" id="signup">
          <div className="closing-cta">
            <h2>Ready to organize your farm?</h2>
            <p>Start with simple records. Build better farm habits, one day at a time.</p>
            <RouterLink to="/register" className="closing-button">Get started</RouterLink>
          </div>
        </section>
      </main>

      <footer className="footer">
        <RouterLink className="footer-logo" to="/">LiMa</RouterLink>
        <div className="footer-links">
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
          <a href="#contact">Contact</a>
        </div>
      </footer>

      <style>{`
        .landing{--green:#193f2d;--green-dark:#163d29;--olive:#71894d;--cream:#f7f8f2;--muted:#68766a;--line:#e4e9df;color:var(--green-dark);font-family:Inter,Arial,sans-serif;background:#fff}
        .landing *{box-sizing:border-box}
        .site-header{position:absolute;top:0;left:0;z-index:2;width:100%;height:68px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 max(6vw,32px);color:#fff}
        .logo,.footer-logo{color:inherit;font-size:20px;font-weight:700;letter-spacing:-.04em;text-decoration:none}
        .main-nav{display:flex;align-items:center;gap:28px}
        .main-nav a,.login{color:rgba(255,255,255,.92);font-size:11px;text-decoration:none}
        .main-nav a:hover,.login:hover{color:#dce9c9}
        .header-actions{display:flex;justify-content:flex-end;align-items:center;gap:18px}
        .language-switch{display:flex;align-items:center;gap:4px}
        .language{padding:6px 10px;border:0;border-radius:20px;background:transparent;color:rgba(255,255,255,.92);font-size:10px;cursor:pointer;transition:transform 160ms ease,background-color 160ms ease}
        .language:hover{transform:scale(1.06);background:rgba(255,255,255,.15)}
        .language.is-active{background:#d7e89a;color:var(--green-dark)}
        .language.is-active:hover{background:#e2eeae}
        .language:focus-visible,.create-account:focus-visible,.closing-button:focus-visible{outline:2px solid #fff;outline-offset:3px}
        .create-account{padding:9px 14px;border-radius:20px;background:#eff5dd;color:var(--green-dark);font-size:10px;font-weight:600;text-decoration:none;transition:transform 180ms ease,box-shadow 180ms ease,background-color 180ms ease}
        .create-account:hover{transform:translateY(-2px) scale(1.04);background:#dfeabc;box-shadow:0 6px 16px rgba(13,36,21,.24)}
        .hero{min-height:570px;display:grid;place-items:center;padding:110px 24px 70px;background-image:linear-gradient(90deg,rgba(10,36,23,.68),rgba(10,36,23,.53)),url(${farmPhoto});background-position:center;background-size:cover;text-align:center;color:#fff}
        .hero-copy{width:min(100%,720px)}
        .eyebrow{display:flex;align-items:center;justify-content:center;gap:8px;color:#e4edcf;font-size:10px;font-weight:700;letter-spacing:.14em}
        .eyebrow span{width:6px;height:6px;border-radius:50%;background:#c9dc7b}
        .hero h1{max-width:720px;margin:18px auto 12px;font-size:clamp(38px,5.2vw,62px);font-weight:700;line-height:1.04;letter-spacing:-.045em}
        .hero-copy p{margin:0;color:rgba(255,255,255,.9);font-size:14px}
        .hero-cta,.closing-button{display:inline-flex;align-items:center;justify-content:center;min-height:36px;margin-top:22px;padding:0 20px;border-radius:20px;background:#82a84e;color:#fff;font-size:11px;font-weight:600;text-decoration:none}
        .hero-cta:hover,.closing-button:hover{background:#729641}
        .hero-cta{min-height:44px;padding:0 26px;font-size:13px;transition:transform 180ms ease,box-shadow 180ms ease,background-color 180ms ease}
        .hero-cta:hover{transform:translateY(-2px) scale(1.05);background:#91b65f;box-shadow:0 8px 18px rgba(13,36,21,.3)}
        .hero-cta:focus-visible{outline:2px solid #fff;outline-offset:3px}
        .features-section{padding:42px max(8vw,32px) 48px;background:#fff}
        .section-intro{text-align:center}
        .section-intro h2,.about-section>h2{margin:0;color:var(--green-dark);font-size:25px;font-weight:700;letter-spacing:-.035em}
        .section-intro p{margin:6px 0 0;color:#6d766d;font-size:12px}
        .feature-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 18px;max-width:1050px;margin:28px auto 0}
        .feature{position:relative;z-index:0;min-height:92px;padding:15px 16px;border:1px solid #e3e8df;border-radius:4px;background:#fff;box-shadow:0 2px 6px rgba(25,63,45,.05);transition:transform 180ms ease,box-shadow 180ms ease,border-color 180ms ease}
        .feature:hover,.feature:focus-within{z-index:1;transform:scale(1.035);border-color:#c4d2b7;box-shadow:0 10px 24px rgba(25,63,45,.12)}
        .feature h3{margin:0 0 7px;color:var(--green-dark);font-size:13px;font-weight:650}
        .feature p{max-width:270px;margin:0;color:#6f786f;font-size:10px;line-height:1.55}
        .records-section{display:grid;grid-template-columns:minmax(190px,.75fr) minmax(0,2.25fr);align-items:center;gap:30px;padding:36px max(6vw,32px);background:#f4f6ee}
        .records-copy{max-width:290px}
        .kicker{color:#607b43;font-size:8px;font-weight:700;letter-spacing:.1em}
        .records-copy h2{margin:9px 0;color:var(--green-dark);font-size:25px;line-height:1.08;letter-spacing:-.035em}
        .records-copy p{margin:0;color:#657064;font-size:10px;line-height:1.6}
        .animal-gallery{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;min-width:0}
        .animal-card{position:relative;z-index:0;min-width:0;height:250px;overflow:hidden;background:#dce5d2;transition:transform 180ms ease,box-shadow 180ms ease}
        .animal-card:hover{z-index:1;transform:scale(1.025);box-shadow:0 10px 24px rgba(17,38,23,.18)}
        .animal-card img{display:block;width:100%;height:100%;object-fit:cover;transition:transform 200ms ease}
        .animal-card:hover img{transform:scale(1.04)}
        .animal-card:after{position:absolute;inset:45% 0 0;background:linear-gradient(transparent,rgba(17,38,23,.55));content:""}
        .animal-card span{position:absolute;z-index:1;right:8px;bottom:9px;left:8px;color:#fff;font-size:11px;font-weight:650;text-align:center}
        .about-section{padding:28px max(9vw,36px) 34px;background:#fff}
        .about-section>h2{width:max-content;margin:0 auto 16px;padding-bottom:4px;border-bottom:1px solid #738b55;font-size:23px}
        .about-content{display:grid;grid-template-columns:.9fr 1.1fr;align-items:center;gap:34px;max-width:820px;margin:0 auto}
        .about-content>p{max-width:390px;margin:0;color:#435144;font-size:11px;line-height:1.65;text-align:center}
        .about-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:center;gap:9px;height:190px}
        .about-gallery img{position:relative;z-index:0;width:100%;height:82%;border-radius:11px;object-fit:cover;transition:transform 180ms ease,box-shadow 180ms ease}
        .about-gallery img:hover{z-index:1;transform:scale(1.05);box-shadow:0 10px 24px rgba(25,63,45,.2)}
        .about-gallery img:first-child{height:68%}
        .about-gallery img:nth-child(2){height:100%}
        .about-gallery img:last-child{height:76%}
        .closing-section{padding:18px max(8vw,32px);background:var(--cream)}
        .closing-cta{position:relative;display:flex;min-height:190px;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;padding:32px 20px;border-radius:12px;background-image:linear-gradient(rgba(18,54,30,.76),rgba(18,54,30,.76)),url(${ctaPhoto});background-position:center;background-size:cover;color:#fff;text-align:center;transition:transform 300ms ease,box-shadow 300ms ease}
        .closing-cta:hover,.closing-cta:focus-within{transform:scale(1.02);box-shadow:0 12px 30px rgba(13,36,21,.2)}
        .closing-cta h2{margin:0;font-size:25px;letter-spacing:-.035em}
        .closing-cta p{margin:7px 0 0;color:rgba(255,255,255,.88);font-size:10px}
        .closing-button{min-height:30px;margin-top:12px;background:#fff;color:var(--green-dark);font-size:10px;transition:transform 180ms ease,box-shadow 180ms ease,background-color 180ms ease}
        .closing-button:hover{background:#e8efda;color:var(--green-dark);transform:translateY(-2px) scale(1.05);box-shadow:0 7px 16px rgba(13,36,21,.2)}
        .footer{min-height:54px;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:12px max(6vw,32px);background:#fff}
        .footer-logo{color:var(--green-dark);font-size:12px}
        .footer-links{display:flex;gap:15px}
        .footer-links a{color:#596558;font-size:8px;text-decoration:none}
        @media(max-width:850px){.site-header{padding:0 24px}.main-nav{gap:16px}.header-actions{gap:10px}.records-section{grid-template-columns:1fr;gap:20px}.records-copy{max-width:500px}.animal-card{height:230px}.about-content{gap:22px}}
        @media(max-width:600px){.site-header{height:auto;min-height:64px;grid-template-columns:auto 1fr;padding:10px 18px}.logo{font-size:17px}.main-nav{grid-column:1/-1;grid-row:2;justify-content:center;gap:20px;padding-top:7px}.main-nav a,.login{font-size:10px}.header-actions{gap:10px}.create-account{padding:8px 10px;font-size:9px}.hero{min-height:500px;padding:130px 22px 65px}.hero h1{font-size:40px}.hero-copy p{font-size:12px}.features-section{padding:36px 18px}.section-intro h2,.about-section>h2{font-size:22px}.feature-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:22px}.feature{min-height:100px;padding:12px}.feature h3{font-size:12px}.feature p{font-size:9px}.records-section{padding:32px 18px}.records-copy h2{font-size:24px}.animal-gallery{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.animal-card{height:185px}.animal-card:last-child{grid-column:span 2;height:170px}.about-section{padding:28px 20px}.about-content{grid-template-columns:1fr;gap:18px}.about-content>p{max-width:440px;margin:auto}.about-gallery{height:175px}.closing-section{padding:16px}.closing-cta{min-height:175px}.closing-cta h2{font-size:21px}.footer{padding:12px 18px}.footer-links{gap:10px}}
        @media(prefers-reduced-motion:reduce){.feature,.animal-card,.animal-card img,.about-gallery img,.hero-cta,.create-account,.language,.closing-button,.closing-cta{transition:none}.feature:hover,.feature:focus-within,.animal-card:hover,.about-gallery img:hover,.hero-cta:hover,.create-account:hover,.language:hover,.closing-button:hover,.closing-cta:hover,.closing-cta:focus-within{transform:none}.animal-card:hover,.about-gallery img:hover,.create-account:hover,.closing-button:hover,.closing-cta:hover,.closing-cta:focus-within{box-shadow:none}.animal-card:hover img{transform:none}}
        @media(max-width:370px){.main-nav{gap:13px}.main-nav a{font-size:9px}.header-actions{gap:7px}.login{display:none}.hero h1{font-size:35px}}
      `}</style>
    </div>
=======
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
>>>>>>> c397cdc2ed9b6dd8610b1855b1c1de82cad53011
  );
}
