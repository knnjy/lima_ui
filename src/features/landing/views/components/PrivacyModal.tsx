import { Box, Button, Dialog, IconButton, Stack, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../../../../app/localization/i18n";

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
  onReadComplete?: () => void;
}

const translations = {
  en: {
    title: "Privacy",
    close: "Close privacy policy",
    lastUpdated: "Last updated: December 6, 2026",
    
    introTitle: "Your privacy matters",
    intro: "LiMa helps you keep your livestock registry and health records in one place. This policy explains what information we collect, how we use it, and the choices you have.",
    collectTitle: "What we collect",
    account: "Account: your name and email address. Your password is handled by our sign-in provider.",
    farm: "Farm details: your farm name, location, species raised, and the members of your farm.",
    livestock: "Livestock registry: the animals and animal groups you register, including species and identifying details.",
    health: "Health records: observations, treatments, vaccinations, and medicines you record.",
    invitations: "Invitations: the email address of anyone you invite to your farm, used only to send the invitation.",
    activity: "Activity: sign-in times and who recorded or changed a record, so a farm can see its history.",
    preferences: "Preferences: your language, units, and notification choices.",
    useTitle: "How we use it",
    use: "We use this information to run your registry and health records, show reminders such as vaccination due dates, and help members work together on their farm.",
    visibilityTitle: "Who can see your data",
    visibility: "Only members of your farm can see its data, and only what their role allows. The farm owner decides who is invited and what role they receive.",
    sharingTitle: "Sharing",
    sharing: "We do not sell your data. We use service providers for hosting, the database, and sign-in so LiMa can operate.",
    securityTitle: "Security",
    security: "Access is limited by account and farm membership, and data travels over an encrypted connection. No online service can guarantee absolute security.",
    retentionTitle: "How long we keep it",
    retention: "We keep data for as long as your account is active. You can ask us to delete your data, except where we must keep it by law.",
    rightsTitle: "Your rights",
    rights: "Under the Data Privacy Act of 2012 (RA 10173), you have the right to be informed, access your data, request corrections, and raise concerns about its processing.",
    storageTitle: "Browser storage",
    storage: "LiMa stores small amounts of data in your browser, such as your session and settings, to keep you signed in and remember your preferences.",
    childrenTitle: "Children",
    children: "LiMa is not meant for anyone under 18.",
    questionsTitle: "Changes and questions",
    questions: "We will update this page when things change. Contact us at [privacy email].",
    footer: "Scroll to read the full privacy policy",
    back: "Back to LiMa",
    scrollToContinue: "Scroll to continue",
    continue: "Continue",
  },
  tl: {
    title: "Pribasiya",
    close: "Isara ang patakaran sa privacy",
    lastUpdated: "Huling na-update: Disyembre 6, 2026",
    introTitle: "Mahalaga sa amin ang iyong privacy",
    
    intro: "Tinutulungan ka ng LiMa na panatilihin sa iisang lugar ang tala ng mga hayop at rekord sa kalusugan. Ipinapaliwanag ng patakarang ito kung anong impormasyon ang kinokolekta namin, paano ito ginagamit, at kung anong mga pagpipilian ang mayroon ka.",
    collectTitle: "Ano ang kinokolekta namin",
    account: "Account: pangalan at email address mo. Ang provider namin sa pag-sign in ang humahawak sa password mo.",
    farm: "Detalye ng bukid: pangalan at lokasyon ng bukid, mga inaalagaang species, at mga miyembro nito.",
    livestock: "Tala ng alagang hayop: mga hayop at grupo ng hayop na itinatala mo, kasama ang species at mga detalye ng pagkakakilanlan.",
    health: "Rekord sa kalusugan: mga obserbasyon, gamutan, bakuna, at gamot na itinatala mo.",
    invitations: "Mga imbitasyon: email address ng mga iniimbitahan mo sa bukid, para lamang maipadala ang imbitasyon.",
    activity: "Aktibidad: oras ng pag-sign in at kung sino ang nagtala o nagbago ng rekord, upang makita ng bukid ang kasaysayan nito.",
    preferences: "Mga preference: wika, yunit ng sukat, at mga pinili mong notification.",
    useTitle: "Paano namin ito ginagamit",
    use: "Ginagamit namin ang impormasyong ito upang patakbuhin ang mga tala at rekord sa kalusugan, magpakita ng mga paalala gaya ng takdang bakuna, at tulungan ang mga miyembro na magtulungan sa bukid.",
    visibilityTitle: "Sino ang makakakita ng iyong datos",
    visibility: "Mga miyembro lang ng bukid ang makakakita ng datos nito, ayon sa pahintulot ng kanilang tungkulin. Nagpapasya ang may-ari kung sino ang iimbitahan at anong tungkulin ang ibibigay.",
    sharingTitle: "Pagbabahagi",
    sharing: "Hindi namin ibinebenta ang datos mo. Gumagamit kami ng mga service provider para sa hosting, database, at pag-sign in upang mapatakbo ang LiMa.",
    securityTitle: "Seguridad",
    security: "Nililimitahan ng account at membership sa bukid ang access, at naka-encrypt ang koneksyon sa pagpapadala ng datos. Walang online service na makakagarantiya ng ganap na seguridad.",
    retentionTitle: "Gaano katagal namin ito itinatago",
    retention: "Itinatago namin ang datos habang aktibo ang account mo. Maaari mong hilinging burahin ito, maliban kung kailangan namin itong panatilihin ayon sa batas.",
    rightsTitle: "Iyong mga karapatan",
    rights: "Sa ilalim ng Data Privacy Act of 2012 (RA 10173), may karapatan kang malaman, makita ang datos mo, humiling ng pagwawasto, at magpahayag ng alalahanin tungkol sa pagproseso nito.",
    storageTitle: "Storage sa browser",
    storage: "Nag-iimbak ang LiMa ng kaunting datos sa browser mo, gaya ng session at settings, upang manatili kang naka-sign in at matandaan ang mga preference mo.",
    childrenTitle: "Mga bata",
    children: "Hindi inilaan ang LiMa para sa mga wala pang 18 taong gulang.",
    questionsTitle: "Mga pagbabago at tanong",
    questions: "Ia-update namin ang pahinang ito kapag may pagbabago. Makipag-ugnayan sa [privacy email].",
    footer: "Mag-scroll para mabasa ang buong patakaran sa privacy",
    back: "Bumalik sa LiMa",
    scrollToContinue: "Mag-scroll para magpatuloy",
    continue: "Magpatuloy",
  },
} as const;

i18n.addResourceBundle("en", "landing", { legal: { privacy: translations.en } }, true, true);
i18n.addResourceBundle("tl", "landing", { legal: { privacy: translations.tl } }, true, true);

const collectKeys = [
  "account",
  "farm",
  "livestock",
  "health",
  "invitations",
  "activity",
  "preferences",
] as const;

const sections = [
  ["useTitle", "use"],
  ["visibilityTitle", "visibility"],
  ["sharingTitle", "sharing"],
  ["securityTitle", "security"],
  ["retentionTitle", "retention"],
  ["rightsTitle", "rights"],
  ["storageTitle", "storage"],
  ["childrenTitle", "children"],
  ["questionsTitle", "questions"],
] as const;

export default function PrivacyModal({
  open,
  onClose,
  onReadComplete,
}: PrivacyModalProps) {
  const { t } = useTranslation("landing");
  const contentRef = useRef<HTMLDivElement>(null);
  const [hasReachedEnd, setHasReachedEnd] = useState(false);

  const updateReadProgress = (content: HTMLDivElement) => {
    if (content.clientHeight === 0 || content.scrollHeight === 0) {
      setHasReachedEnd(false);
      return;
    }

    const remainingScroll =
      content.scrollHeight - content.clientHeight - content.scrollTop;
    setHasReachedEnd(remainingScroll <= 64);
  };

  useEffect(() => {
    if (!open) {
      setHasReachedEnd(false);
      return;
    }

    const content = contentRef.current;
    if (!content) return;

    const frame = window.requestAnimationFrame(() =>
      updateReadProgress(content),
    );
    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [open]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      aria-labelledby="privacy-modal-title"
      PaperProps={{
        sx: {
          display: "grid",
          width: "min(906px, calc(100vw - 40px))",
          maxWidth: 906,
          height: "min(760px, calc(100dvh - 40px))",
          gridTemplateRows: "88px minmax(0, 1fr) 82px",
          overflow: "hidden",
          borderRadius: "20px",
          backgroundColor: "#FFFFFF",
          "@media (max-width:600px)": {
            width: "calc(100vw - 24px)",
            height: "calc(100dvh - 24px)",
            gridTemplateRows: "72px minmax(0, 1fr) auto",
            borderRadius: "14px",
          },
        },
      }}
      BackdropProps={{ sx: { backgroundColor: "rgba(11, 33, 23, 0.52)" } }}
    >
      <Box
        component="header"
        sx={{
          display: "flex",
          minWidth: 0,
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2.5,
          px: { xs: 2, sm: "32px" },
          py: 2.5,
          borderBottom: "1px solid #E1E7DC",
        }}
      >
        <Typography id="privacy-modal-title" component="h2" sx={{ m: 0, color: "#193F2D", fontSize: { xs: 22, sm: 26 }, fontWeight: 700, lineHeight: "34px" }}>
          {t("legal.privacy.title")}
        </Typography>
        <IconButton
          aria-label={t("legal.privacy.close")}
          onClick={onClose}
          size="small"
          sx={{ width: 34, height: 40, flex: "none", borderRadius: "7px", backgroundColor: "#EDF2E6", color: "#193F2D" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box
        ref={contentRef}
        onScroll={(event) => updateReadProgress(event.currentTarget)}
        sx={{ minHeight: 0, overflowY: "auto", overscrollBehavior: "contain" }}
      >
        <Stack spacing={3} sx={{ px: { xs: 2.25, sm: 4 }, pt: 1, pb: 3.5, color: "#193F2D" }}>
          <Stack component="section" spacing={1}>
            <Typography component="h3" sx={{ m: 0, color: "#193F2D", fontSize: 18, fontWeight: 600, lineHeight: "22px" }}>
              {t("legal.privacy.introTitle")}
            </Typography>
            <Typography sx={{ m: 0, color: "#626F60", fontSize: 13, lineHeight: "22px" }}>
              {t("legal.privacy.lastUpdated")}
            </Typography>
            <Typography sx={{ m: 0, color: "#193F2D", fontSize: 14, lineHeight: "22px" }}>
              {t("legal.privacy.intro")}
            </Typography>
          </Stack>
          <Stack component="section" spacing={1}>
            <Typography component="h3" sx={{ m: 0, color: "#193F2D", fontSize: 18, fontWeight: 600, lineHeight: "22px" }}>
              {t("legal.privacy.collectTitle")}
            </Typography>
            <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: "none" }}>
              {collectKeys.map((key) => (
                <Typography
                  component="li"
                  key={key}
                  sx={{
                    position: "relative",
                    pl: 1.75,
                    color: "#193F2D",
                    fontSize: 14,
                    lineHeight: "22px",
                    "&::before": { position: "absolute", left: 0, content: '"•"' },
                  }}
                >
                  {t(`legal.privacy.${key}`)}
                </Typography>
              ))}
            </Stack>
          </Stack>
          {sections.map(([heading, body]) => (
            <Stack component="section" key={heading} spacing={1}>
              <Typography component="h3" sx={{ m: 0, color: "#193F2D", fontSize: 18, fontWeight: 600, lineHeight: "22px" }}>
                {t(`legal.privacy.${heading}`)}
              </Typography>
              <Typography sx={{ m: 0, color: "#193F2D", fontSize: 14, lineHeight: "22px" }}>
                {t(`legal.privacy.${body}`)}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      <Box
        component="footer"
        sx={{
          display: "flex",
          minWidth: 0,
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          px: 4,
          py: 2.25,
          backgroundColor: "#F7F8F2",
          "@media (max-width:600px)": {
            alignItems: "stretch",
            flexDirection: "column",
            px: 2.25,
            py: 1.75,
          },
        }}
      >
        <Typography sx={{ color: "#626F60", fontSize: 12, fontWeight: 500, lineHeight: "22px", "@media (max-width:600px)": { textAlign: "center" } }}>
          {t("legal.privacy.footer")}
        </Typography>
        <Button
          onClick={() => {
            onReadComplete?.();
            onClose();
          }}
          disabled={Boolean(onReadComplete) && !hasReachedEnd}
          variant="contained"
          sx={{ minHeight: 44, flex: "none", px: 2.25, borderRadius: "7px", backgroundColor: "#193F2D", fontSize: 14, fontWeight: 600, textTransform: "none", "&:hover": { backgroundColor: "#163D29" } }}
        >
          {onReadComplete
            ? hasReachedEnd
              ? t("legal.privacy.continue")
              : t("legal.privacy.scrollToContinue")
            : t("legal.privacy.back")}
        </Button>
      </Box>
    </Dialog>
  );
}
