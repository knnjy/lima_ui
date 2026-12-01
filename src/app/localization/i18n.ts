import i18n from "i18next";
import { initReactI18next } from "react-i18next";

void i18n.use(initReactI18next).init({
  resources: {
    en: {
      landing: {
        nav: {
          features: "Features",
          howItWorks: "How it works",
          signIn: "Sign in",
          createAccount: "Create account",
        },
        hero: {
          imageAlt: "Farm with a barn and crop fields",
          eyebrow: "• BUILT FOR YOUR HARVEST",
          titleLine1: "Manage your livestock",
          titleLine2: "and believe in a better",
          titleHighlight: "harvest.",
          description: "Built for Filipino farm owners and workers.",
          getStarted: "Get started",
        },
        features: {
          heading: "What LiMa does",
          subtitle: "Everything you need to run your farm, in one simple place.",
          animalRecords: {
            title: "Animal records",
            description: "Keep animal details, growth, and farm history in one place.",
          },
          feedTracking: {
            title: "Feed tracking",
            description: "Record feed use and costs so you can plan supplies ahead.",
          },
          healthReminders: {
            title: "Health reminders",
            description: "Keep track of vaccinations, treatments, and upcoming checkups.",
          },
          salesExpenses: {
            title: "Sales and expenses",
            description: "Log what comes in and what goes out to understand your farm's profit.",
          },
          weatherWarnings: {
            title: "Weather warnings",
            description: "Stay aware of weather changes so you can prepare your animals.",
          },
          aiSuggestions: {
            title: "AI suggestions",
            description: "Get practical suggestions to help you make sense of your farm data.",
          },
        },
        how: {
          heading: "How it works",
          createFarm: {
            title: "Create your farm",
            description: "Set up your farm profile and choose your preferred language.",
          },
          addAnimals: {
            title: "Add your animals",
            description: "Start with your livestock details, feed, and health records.",
          },
          trackDay: {
            title: "Track your day",
            description: "Log farm activities and check reminders and summaries.",
          },
        },
        cta: {
          heading: "Ready to organize your farm?",
          description: "Start with simple records. Build better farm habits.",
          button: "Get started",
        },
        footer: {
          legal: "Privacy · Terms · Contact",
        },
      },
    },
    tl: {
      landing: {
        nav: {
          features: "Mga Features",
          howItWorks: "Paano Gamitin",
          signIn: "Sign in",
          createAccount: "Magsimula",
        },
        hero: {
          imageAlt: "Bukid na may kamalig at mga taniman",
          eyebrow: "• KASANGGA NG BAWAT MAGHAHAYOP",
          titleLine1: "Mas maayos na pag-aalaga,",
          titleLine2: "mas siguradong",
          titleHighlight: "kita sa hayupan.",
          description: "Ginawa para sa mga Filipino livestock owners, backyard raisers, at katiwala.",
          getStarted: "Simulan Na",
        },
        features: {
          heading: "Paano nakakatulong ang LiMa?",
          subtitle: "Lahat ng kailangan sa pagpapatakbo ng iyong hayupan, nasa iisang app na.",
          animalRecords: {
            title: "Rekord ng Bawat Hayop",
            description: "I-save ang breed, timbang, paglaki, at history ng bawat alaga sa iisang lugar.",
          },
          feedTracking: {
            title: "Monitoring sa Feeds at Patuka",
            description: "I-track ang konsumo at gastos sa pakain para maiwasan ang biglaang ubos ng suplay.",
          },
          healthReminders: {
            title: "Paalala sa Bakuna at Gamutan",
            description: "Huwag palampasin ang schedule ng bakuna, deworming, at checkup para iwas-sakit.",
          },
          salesExpenses: {
            title: "Benta at Gastusin",
            description: "Ilista ang puhunan, gastos, at benta para kitang-kita agad ang tunay na tubo.",
          },
          weatherWarnings: {
            title: "Alerto sa Panahon",
            description: "Maging handa sa matinding init o bagyo para maprotektahan ang kalusugan ng mga alaga.",
          },
          aiSuggestions: {
            title: "Smart Tips mula sa AI",
            description: "Makatanggap ng praktikal na rekomendasyon base sa mismong data ng iyong hayupan.",
          },
        },
        how: {
          heading: "Paano ito gumagana?",
          createFarm: {
            title: "I-set up ang iyong farm",
            description: "Gawin ang profile ng iyong hayupan at piliin ang wikang komportable ka.",
          },
          addAnimals: {
            title: "I-encode ang mga alaga",
            description: "Ilagay ang detalye ng iyong mga hayop, kasalukuyang feeds, at health records.",
          },
          trackDay: {
            title: "I-track ang araw-araw",
            description: "I-log ang daily tasks at silipin ang mga paalala at summary ng kita.",
          },
        },
        cta: {
          heading: "Handa ka na bang palaguin ang iyong hayupan?",
          description: "Magsimula sa simpleng paglilista. Gawing mas pulido at mas kumikita ang bawat alaga.",
          button: "Magsimula Na",
        },
        footer: {
          legal: "Privacy · Mga Tuntunin · Makipag-ugnayan",
        },
      },
    },
  },
  lng: "tl",
  fallbackLng: "en",
  defaultNS: "landing",
  ns: ["landing"],
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;