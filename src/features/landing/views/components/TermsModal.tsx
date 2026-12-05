import { Box, Button, Dialog, IconButton, Stack, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../../../../app/localization/i18n";

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
  onReadComplete?: () => void;
}

const translations = {
  en: {
    title: "Terms",
    close: "Close terms",
    lastUpdated: "Last updated: December 6, 2026",
    introTitle: "Terms and conditions",
    intro: "By creating an account or using LiMa, you agree to these terms. If you do not agree, do not use the service.",
    section1Title: "1. What LiMa does",
    section1: "LiMa is a tool for keeping a livestock registry and health records for your farm. It helps you organize information and reminders; it does not replace professional veterinary advice.",
    section2Title: "2. Your account",
    section2: "Give accurate information, keep your password private, and do not share your account. You are responsible for activity under your account.",
    section3Title: "3. Farms, roles, and invitations",
    section3: "An owner manages the farm, its settings, members, and invitations. A worker may use the farm according to the access granted by its owner. Only invite people who are allowed to access the farm.",
    section4Title: "4. Your data",
    section4: "Your farm records belong to you. You allow LiMa to store and process them only to provide and improve the service.",
    section5Title: "5. Acceptable use",
    section5: "Do not use LiMa unlawfully, try to reach another farm’s data, enter false or harmful information, or disrupt the service.",
    section6Title: "6. Accuracy of records and reminders",
    section6: "LiMa shows what you and your members enter. Reminders and due dates, such as vaccination dates, depend on the information you provide and should be checked.",
    section7Title: "7. Health information",
    section7: "Health records and reminders in LiMa are for record keeping and general guidance. They are not a diagnosis, prescription, or substitute for a veterinarian.",
    section8Title: "8. Service availability",
    section8: "We try to keep LiMa available, but we do not promise it will always be uninterrupted or error-free. Features may change as the service develops.",
    section9Title: "9. Limitation of liability",
    section9: "To the extent allowed by law, LiMa and its team are not liable for losses from using the service, including decisions based on incomplete or incorrect records.",
    section10Title: "10. Suspending or ending access",
    section10: "You can stop using LiMa and ask us to close your account. We may suspend access when these terms are violated or when needed to protect the service.",
    section11Title: "11. Ownership",
    section11: "The LiMa name, design, and software belong to [project or organization name]. The records you enter remain yours.",
    section12Title: "12. Governing law",
    section12: "These terms follow the laws of the Republic of the Philippines.",
    section13Title: "13. Changes and contact",
    section13: "We may update these terms and will show the new date. Questions: [support email].",
    footer: "Scroll to read the full terms and conditions",
    back: "Back to LiMa",
    scrollToContinue: "Scroll to continue",
    continue: "Continue",
  },
  tl: {
    title: "Mga Tuntunin",
    close: "Isara ang mga tuntunin",
    lastUpdated: "Huling na-update: Disyembre 6, 2026",
    introTitle: "Mga tuntunin at kondisyon",
  
    intro: "Sa paggawa ng account o paggamit sa LiMa, sumasang-ayon ka sa mga tuntuning ito. Kung hindi ka sumasang-ayon, huwag gamitin ang serbisyo.",
    section1Title: "1. Ano ang ginagawa ng LiMa",
    section1: "Tool ang LiMa para sa tala ng mga hayop at rekord sa kalusugan ng bukid mo. Tinutulungan ka nitong ayusin ang impormasyon at mga paalala; hindi nito pinapalitan ang propesyonal na payo ng beterinaryo.",
    section2Title: "2. Iyong account",
    section2: "Magbigay ng tamang impormasyon, panatilihing pribado ang password, at huwag ipagamit ang account mo. Responsable ka sa aktibidad sa ilalim ng account mo.",
    section3Title: "3. Mga bukid, tungkulin at imbitasyon",
    section3: "Pinamamahalaan ng may-ari ang bukid, mga setting, miyembro at imbitasyon. Maaaring gamitin ng manggagawa ang bukid ayon sa access na ibinigay ng may-ari. Mag-imbita lamang ng mga taong pinahihintulutang makakita ng bukid.",
    section4Title: "4. Iyong datos",
    section4: "Pag-aari mo ang mga tala ng bukid. Pinahihintulutan mo ang LiMa na itago at iproseso ang mga ito para lamang maibigay at mapahusay ang serbisyo.",
    section5Title: "5. Katanggap-tanggap na paggamit",
    section5: "Huwag gamitin ang LiMa sa labag sa batas, subukang kunin ang datos ng ibang bukid, maglagay ng mali o mapaminsalang impormasyon, o gambalain ang serbisyo.",
    section6Title: "6. Katumpakan ng tala at paalala",
    section6: "Ipinapakita ng LiMa ang inilagay mo at ng mga miyembro mo. Nakabatay sa impormasyong ibinigay mo ang mga paalala at takdang petsa gaya ng bakuna, kaya tiyaking tama ang mga ito.",
    section7Title: "7. Impormasyon sa kalusugan",
    section7: "Para sa pagtatala at pangkalahatang gabay ang mga rekord at paalala sa kalusugan sa LiMa. Hindi ito diagnosis, reseta, o kapalit ng beterinaryo.",
    section8Title: "8. Pagkakaroon ng serbisyo",
    section8: "Sinisikap naming mapanatiling available ang LiMa, ngunit hindi namin ipinapangakong tuloy-tuloy o walang error ito. Maaaring magbago ang mga feature habang pinauunlad ang serbisyo.",
    section9Title: "9. Limitasyon ng pananagutan",
    section9: "Hangga't pinahihintulutan ng batas, walang pananagutan ang LiMa at team nito sa pagkalugi mula sa paggamit ng serbisyo, kabilang ang mga desisyong batay sa kulang o maling tala.",
    section10Title: "10. Pagsuspinde o pagtatapos ng access",
    section10: "Maaari mong ihinto ang paggamit sa LiMa at hilinging isara ang account mo. Maaari naming suspindihin ang access kapag nilabag ang mga tuntuning ito o para maprotektahan ang serbisyo.",
    section11Title: "11. Pagmamay-ari",
    section11: "Pag-aari ng [project or organization name] ang pangalan, disenyo, at software ng LiMa. Mananatiling sa iyo ang mga tala na inilagay mo.",
    section12Title: "12. Batas na namamahala",
    section12: "Saklaw ng mga batas ng Republika ng Pilipinas ang mga tuntuning ito.",
    section13Title: "13. Mga pagbabago at pakikipag-ugnayan",
    section13: "Maaari naming baguhin ang mga tuntuning ito at ilalagay namin ang bagong petsa. Mga tanong: [support email].",
    footer: "Mag-scroll para mabasa ang buong mga tuntunin at kondisyon",
    back: "Bumalik sa LiMa",
    scrollToContinue: "Mag-scroll para magpatuloy",
    continue: "Magpatuloy",
  },
} as const;

i18n.addResourceBundle("en", "landing", { legal: { terms: translations.en } }, true, true);
i18n.addResourceBundle("tl", "landing", { legal: { terms: translations.tl } }, true, true);

const sections = Array.from({ length: 13 }, (_, index) => {
  const sectionNumber = index + 1;
  return [`section${sectionNumber}Title`, `section${sectionNumber}`] as const;
});

export default function TermsModal({
  open,
  onClose,
  onReadComplete,
}: TermsModalProps) {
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
      aria-labelledby="terms-modal-title"
      PaperProps={{
        sx: {
          display: "grid",
          width: "min(800px, calc(100vw - 40px))",
          maxWidth: 800,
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
        <Typography id="terms-modal-title" component="h2" sx={{ m: 0, color: "#193F2D", fontSize: { xs: 22, sm: 26 }, fontWeight: 700, lineHeight: "34px" }}>
          {t("legal.terms.title")}
        </Typography>
        <IconButton
          aria-label={t("legal.terms.close")}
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
            <Typography component="h3" sx={{ m: 0, color: "#193F2D", fontSize: 18, fontWeight: 600, lineHeight: "28px" }}>
              {t("legal.terms.introTitle")}
            </Typography>
            <Typography sx={{ m: 0, color: "#626F60", fontSize: 13, lineHeight: "22px" }}>
              {t("legal.terms.lastUpdated")}
            </Typography>
            <Typography sx={{ m: 0, color: "#193F2D", fontSize: 14, lineHeight: "22px" }}>
              {t("legal.terms.intro")}
            </Typography>
          </Stack>
          {sections.map(([heading, body]) => (
            <Stack component="section" key={heading} spacing={1}>
              <Typography component="h3" sx={{ m: 0, color: "#193F2D", fontSize: 18, fontWeight: 600, lineHeight: "28px" }}>
                {t(`legal.terms.${heading}`)}
              </Typography>
              <Typography sx={{ m: 0, color: "#193F2D", fontSize: 14, lineHeight: "22px" }}>
                {t(`legal.terms.${body}`)}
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
          {t("legal.terms.footer")}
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
              ? t("legal.terms.continue")
              : t("legal.terms.scrollToContinue")
            : t("legal.terms.back")}
        </Button>
      </Box>
    </Dialog>
  );
}
