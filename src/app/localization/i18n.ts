import i18n from "i18next";
import { initReactI18next } from "react-i18next";

void i18n.use(initReactI18next).init({
  resources: {
    en: {
      landing: {
        nav: {
          home: "LiMa home",
          mainNavigation: "Main navigation",
          language: "Language",
          about: "About us",
          features: "Features",
          howItWorks: "How it works",
          signIn: "Sign in",
          createAccount: "Create account",
        },
        languages: {
          english: "English",
          filipino: "Filipino",
        },
        auth: {
          close: "Close",
          signUpTitle: "Create your account",
          signInTitle: "Welcome back",
          signUpDescription: "Start with your email and a secure password. Verify your email before your account is created.",
          signInDescription: "Sign in to continue to your farm.",
          email: "Email address",
          emailPlaceholder: "Enter your email address",
          password: "Password",
          createPasswordPlaceholder: "Create a password",
          enterPasswordPlaceholder: "Enter your password",
          passwordHint: "At least 8 characters",
          confirmPassword: "Confirm password",
          agreeToTerms: "I agree to the",
          terms: "Terms",
          and: "and",
          privacyPolicy: "Privacy Policy",
          createAccount: "Create account",
          haveAccount: "Already have an account?",
          signIn: "Sign in",
          newToLima: "New to LiMa?",
          signUp: "Sign up",
          forgotPassword: "Forgot password?",
          showPassword: "Show password",
          hidePassword: "Hide password",
        },
        hero: {
          imageAlt: "Farm with a barn and crop fields",
          eyebrow: "BUILT FOR YOUR HARVEST",
          title: "Manage your livestock and believe in a better harvest.",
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
        records: {
          kicker: "YOUR ANIMALS, ALL IN ONE PLACE",
          heading: "Record every animal you want",
          description: "From cattle to pigs, goats, ducks, and chickens, LiMa provides a connected record system for every animal, tracking growth, health, feed, and farm details.",
        },
        animals: {
          cattle: "Cattle",
          pig: "Pig",
          goat: "Goat",
          duck: "Duck",
          chicken: "Chicken",
        },
        about: {
          heading: "About us",
          description: "LiMa helps Filipino livestock farmers turn everyday farm records into confident decisions. By bringing records and daily operations into one place, LiMa provides clear insights, timely reminders, and AI-driven suggestions—so farmers can plan ahead and care for their livestock.",
          photos: {
            farmers: "Farmers working with cattle",
            farmer: "Farmer caring for a chicken",
            pasture: "Cattle grazing on a farm",
          },
        },
        cta: {
          heading: "Ready to organize your farm?",
          description: "Start with simple records. Build better farm habits.",
          button: "Get started",
        },
        footer: {
          privacy: "Privacy",
          terms: "Terms",
          contact: "Contact",
        },
      },
    },
    tl: {
      landing: {
        nav: {
          home: "Tahanan ng LiMa",
          mainNavigation: "Pangunahing nabigasyon",
          language: "Wika",
          about: "Tungkol sa amin",
          features: "Mga Features",
          howItWorks: "Paano Gamitin",
          signIn: "Mag-sign in",
          createAccount: "Magsimula",
        },
        languages: {
          english: "Ingles",
          filipino: "Filipino",
        },
        auth: {
          close: "Isara",
          signUpTitle: "Gumawa ng iyong account",
          signInTitle: "Maligayang pagbabalik",
          signUpDescription: "Ilagay ang iyong email at gumawa ng ligtas na password. I-verify ang iyong email bago malikha ang account.",
          signInDescription: "Mag-sign in upang magpatuloy sa iyong bukid.",
          email: "Email address",
          emailPlaceholder: "Ilagay ang iyong email address",
          password: "Password",
          createPasswordPlaceholder: "Gumawa ng password",
          enterPasswordPlaceholder: "Ilagay ang iyong password",
          passwordHint: "Hindi bababa sa 8 character",
          confirmPassword: "Kumpirmahin ang password",
          agreeToTerms: "Sumasang-ayon ako sa",
          terms: "Mga Tuntunin",
          and: "at",
          privacyPolicy: "Patakaran sa Privacy",
          createAccount: "Gumawa ng account",
          haveAccount: "May account ka na ba?",
          signIn: "Mag-sign in",
          newToLima: "Bago ka sa LiMa?",
          signUp: "Mag-sign up",
          forgotPassword: "Nakalimutan ang password?",
          showPassword: "Ipakita ang password",
          hidePassword: "Itago ang password",
        },
        hero: {
          imageAlt: "Bukid na may kamalig at mga taniman",
          eyebrow: "KASANGGA NG BAWAT MAGHAHAYOP",
          title: "Mas maayos na pag-aalaga, mas siguradong kita sa hayupan.",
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
        records: {
          kicker: "LAHAT NG MGA ALAGA, NASA ISANG LUGAR",
          heading: "Itala ang bawat hayop",
          description: "Mula sa baka hanggang baboy, kambing, pato, at manok, nagbibigay ang LiMa ng magkakaugnay na rekord para sa bawat hayop upang masubaybayan ang paglaki, kalusugan, pagkain, at iba pang detalye sa bukid.",
        },
        animals: {
          cattle: "Baka",
          pig: "Baboy",
          goat: "Kambing",
          duck: "Pato",
          chicken: "Manok",
        },
        about: {
          heading: "Tungkol sa amin",
          description: "Tinutulungan ng LiMa ang mga Filipino livestock farmer na gawing kumpiyansang desisyon ang pang-araw-araw na tala ng bukid. Sa pamamagitan ng pagsasama ng rekord at pang-araw-araw na gawain sa isang lugar, nagbibigay ang LiMa ng malinaw na insight, napapanahong paalala, at mga mungkahi ng AI para makaplano at maalagaan nang maayos ang mga hayop.",
          photos: {
            farmers: "Mga magsasaka na nag-aalaga ng baka",
            farmer: "Magsasaka na nag-aalaga ng manok",
            pasture: "Mga bakang nanginginain sa bukid",
          },
        },
        cta: {
          heading: "Handa ka na bang palaguin ang iyong hayupan?",
          description: "Magsimula sa simpleng paglilista. Gawing mas pulido at mas kumikita ang bawat alaga.",
          button: "Magsimula Na",
        },
        footer: {
          privacy: "Pribasiya",
          terms: "Mga Tuntunin",
          contact: "Makipag-ugnayan",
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