import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import AuthDialog, { type AuthDialogMode } from '../../../authentication/views/components/AuthDialog';
import PrivacyModal from '../components/PrivacyModal';
import TermsModal from '../components/TermsModal';
import farmPhoto from '../../../../shared/assets/landing_hero_image.png';
import limaLogo from '../../../../shared/assets/lima-logo.png';
import cattlePhoto from '../../assets/animal-cattle.jpg';
import chickenPhoto from '../../assets/animal-chicken.jpg';
import duckPhoto from '../../assets/animal-duck.jpg';
import goatPhoto from '../../assets/animal-goat.jpg';
import pigPhoto from '../../assets/animal-pig.jpg';
import farmerPhoto from '../../assets/about-farmer.jpg';
import farmersPhoto from '../../assets/about-farmers.jpg';
import pasturePhoto from '../../assets/about-pasture.jpg';
import ctaPhoto from '../../assets/cta-pasture.jpg';

export default function LandingPage() {
  const { t, i18n } = useTranslation('landing');
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const currentLanguage = i18n.resolvedLanguage?.startsWith('tl') ? 'tl' : 'en';
  const authQuery = searchParams.get('auth');
  const authMode: AuthDialogMode | null =
    authQuery === 'sign-in' || authQuery === 'sign-up' ? authQuery : null;

  const updateAuthMode = (mode: AuthDialogMode | null) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    if (mode) {
      nextSearchParams.set('auth', mode);
    } else {
      nextSearchParams.delete('auth');
    }
    setSearchParams(nextSearchParams, { replace: mode === null });
  };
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
  const animals = [
    { name: t('animals.cattle'), image: cattlePhoto },
    { name: t('animals.pig'), image: pigPhoto },
    { name: t('animals.goat'), image: goatPhoto },
    { name: t('animals.duck'), image: duckPhoto },
    { name: t('animals.chicken'), image: chickenPhoto },
  ];
  const aboutPhotos = [
    { image: farmersPhoto, alt: t('about.photos.farmers') },
    { image: farmerPhoto, alt: t('about.photos.farmer') },
    { image: pasturePhoto, alt: t('about.photos.pasture') },
  ];

  return (
    <div className="landing">
      <header className="site-header">
        <RouterLink className="logo" to="/" aria-label={t('nav.home')}>
          <img src={limaLogo} alt="" aria-hidden="true" />
          LiMa
        </RouterLink>
        <nav className="main-nav" aria-label={t('nav.mainNavigation')}>
          <a href="#features">{t('nav.features')}</a>
          <a href="#how-it-works">{t('nav.howItWorks')}</a>
          <a href="#about">{t('nav.about')}</a>
        </nav>
        <div className="header-actions">
          <div className="language-switch" role="group" aria-label={t('nav.language')}>
            <button
              className={`language${currentLanguage === 'en' ? ' is-active' : ''}`}
              type="button"
              aria-pressed={currentLanguage === 'en'}
              aria-label={t('languages.english')}
              onClick={() => void i18n.changeLanguage('en')}
            >
              {t('languages.english')}
            </button>
            <button
              className={`language${currentLanguage === 'tl' ? ' is-active' : ''}`}
              type="button"
              aria-pressed={currentLanguage === 'tl'}
              aria-label={t('languages.filipino')}
              onClick={() => void i18n.changeLanguage('tl')}
            >
              {t('languages.filipino')}
            </button>
          </div>
          <RouterLink className="login" to="/?auth=sign-in">{t('nav.signIn')}</RouterLink>
          <RouterLink className="create-account" to="/?auth=sign-up">{t('nav.createAccount')}</RouterLink>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> {t('hero.eyebrow')}</div>
            <h1>{t('hero.title')}</h1>
            <p>{t('hero.description')}</p>
            <RouterLink className="hero-cta" to="/?auth=sign-up">{t('hero.getStarted')}</RouterLink>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-intro">
            <h2>{t('features.heading')}</h2>
            <p>{t('features.subtitle')}</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="records-section" id="how-it-works">
          <div className="records-copy">
            <span className="kicker">{t('records.kicker')}</span>
            <h2>{t('records.heading')}</h2>
            <p>{t('records.description')}</p>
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
          <h2>{t('about.heading')}</h2>
          <div className="about-content">
            <p>{t('about.description')}</p>
            <div className="about-gallery">
              {aboutPhotos.map((photo) => (
                <img key={photo.alt} src={photo.image} alt={photo.alt} loading="lazy" />
              ))}
             </div>
          </div>
        </section>

        <section className="closing-section" id="signup">
          <div className="closing-cta">
            <h2>{t('cta.heading')}</h2>
            <p>{t('cta.description')}</p>
            <RouterLink to="/?auth=sign-up" className="closing-button">{t('cta.button')}</RouterLink>
          </div>
        </section>
      </main>

      <footer className="footer">
        <RouterLink className="footer-logo" to="/">
          <img src={limaLogo} alt="" aria-hidden="true" />
          LiMa
        </RouterLink>
        <div className="footer-links">
          <button type="button" onClick={() => setLegalModal('privacy')}>{t('footer.privacy')}</button>
          <button type="button" onClick={() => setLegalModal('terms')}>{t('footer.terms')}</button>
          <a href="#contact">{t('footer.contact')}</a>
        </div>
      </footer>

      <PrivacyModal open={legalModal === 'privacy'} onClose={() => setLegalModal(null)} />
      <TermsModal open={legalModal === 'terms'} onClose={() => setLegalModal(null)} />

      <AuthDialog
        mode={authMode}
        onClose={() => updateAuthMode(null)}
        onSwitchMode={updateAuthMode}
      />

      <style>{`
        .landing{--green:#193f2d;--green-dark:#163d29;--olive:#71894d;--cream:#f7f8f2;--muted:#68766a;--line:#e4e9df;color:var(--green-dark);font-family:Inter,Arial,sans-serif;background:#fff}
        .landing *{box-sizing:border-box}
        .site-header{position:absolute;top:0;left:0;z-index:2;width:100%;height:68px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 max(6vw,32px);background:linear-gradient(180deg,rgba(255,255,255,.94) 0%,rgba(255,255,255,.76) 58%,rgba(255,255,255,0) 100%);color:var(--green-dark)}
        .logo,.footer-logo{display:inline-flex;align-items:center;gap:6px;color:inherit;font-size:20px;font-weight:700;letter-spacing:-.04em;text-decoration:none}
        .logo{gap:8px;font-size:25px}
        .logo img{width:42px;height:42px;object-fit:contain;flex:none}
        .footer-logo img{width:20px;height:20px;object-fit:contain;flex:none}
        .main-nav{display:flex;align-items:center;gap:28px}
        .main-nav a,.login{color:rgba(25,63,45,.92);font-size:11px;text-decoration:none}
        .main-nav a:hover,.login:hover{color:#607b43}
        .header-actions{display:flex;justify-content:flex-end;align-items:center;gap:18px}
        .language-switch{display:flex;align-items:center;gap:4px}
        .language{padding:6px 10px;border:0;border-radius:20px;background:transparent;color:rgba(25,63,45,.92);font-size:10px;cursor:pointer;transition:transform 160ms ease,background-color 160ms ease}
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
        .footer-links a,.footer-links button{padding:0;border:0;background:transparent;color:#596558;font:inherit;font-size:8px;text-decoration:none;cursor:pointer}
        .footer-links a:hover,.footer-links button:hover{text-decoration:underline}
        @media(max-width:850px){.site-header{padding:0 24px}.main-nav{gap:16px}.header-actions{gap:10px}.records-section{grid-template-columns:1fr;gap:20px}.records-copy{max-width:500px}.animal-card{height:230px}.about-content{gap:22px}}
        @media(max-width:600px){.site-header{height:auto;min-height:64px;grid-template-columns:auto 1fr;padding:10px 18px}.logo{gap:6px;font-size:20px}.logo img{width:34px;height:34px}.main-nav{grid-column:1/-1;grid-row:2;justify-content:center;gap:20px;padding-top:7px}.main-nav a,.login{font-size:10px}.header-actions{gap:10px}.create-account{padding:8px 10px;font-size:9px}.hero{min-height:500px;padding:130px 22px 65px}.hero h1{font-size:40px}.hero-copy p{font-size:12px}.features-section{padding:36px 18px}.section-intro h2,.about-section>h2{font-size:22px}.feature-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:22px}.feature{min-height:100px;padding:12px}.feature h3{font-size:12px}.feature p{font-size:9px}.records-section{padding:32px 18px}.records-copy h2{font-size:24px}.animal-gallery{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.animal-card{height:185px}.animal-card:last-child{grid-column:span 2;height:170px}.about-section{padding:28px 20px}.about-content{grid-template-columns:1fr;gap:18px}.about-content>p{max-width:440px;margin:auto}.about-gallery{height:175px}.closing-section{padding:16px}.closing-cta{min-height:175px}.closing-cta h2{font-size:21px}.footer{padding:12px 18px}.footer-links{gap:10px}}
        @media(prefers-reduced-motion:reduce){.feature,.animal-card,.animal-card img,.about-gallery img,.hero-cta,.create-account,.language,.closing-button,.closing-cta{transition:none}.feature:hover,.feature:focus-within,.animal-card:hover,.about-gallery img:hover,.hero-cta:hover,.create-account:hover,.language:hover,.closing-button:hover,.closing-cta:hover,.closing-cta:focus-within{transform:none}.animal-card:hover,.about-gallery img:hover,.create-account:hover,.closing-button:hover,.closing-cta:hover,.closing-cta:focus-within{box-shadow:none}.animal-card:hover img{transform:none}}
        @media(max-width:370px){.main-nav{gap:13px}.main-nav a{font-size:9px}.header-actions{gap:7px}.login{display:none}.hero h1{font-size:35px}}
      `}</style>
    </div>
  );
}
