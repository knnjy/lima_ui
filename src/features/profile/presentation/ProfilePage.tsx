import { useNavigate } from "react-router-dom";
import i18n from "../../../app/localization/i18n";
import { signOut } from "../../authentication/model/auth_model";
import { UserProfileView } from "./view/UserProfileView";

interface Props {
  workspaceLayout?: boolean;
}

const translations = {
  en: {
    title: "User profile",
    subtitle: "Manage your personal information and preferences in one place.",
    profileBreadcrumb: "Account / User profile",
    yourFarms: "Your farms",
    notifications: "Notifications",
    personalAccount: "Personal account",
    profilePhoto: "Profile photo",
    yourProfile: "Your profile",
    photoHint: "JPG or PNG. Max 5 MB.",
    changePhoto: "Change photo",
    removePhoto: "Remove",
    photoTypeError: "Choose a JPG or PNG image under 5 MB.",
    photoReadError: "This photo could not be opened.",
    oneAccountTitle: "One account, all your farms",
    oneAccountBody:
      "Your personal details follow your account. Farm settings stay with each farm.",
    personalInformation: "Personal information",
    requiredFields: "* Required fields",
    edit: "Edit",
    notProvided: "N/A",
    firstName: "First name",
    lastName: "Last name",
    middleName: "Middle name (optional)",
    suffix: "Suffix (optional)",
    birthDate: "Birth date (optional)",
    gender: "Gender (optional)",
    requiredField: "This field is required.",
    futureBirthDate: "Birth date cannot be in the future.",
    selectGender: "Select gender",
    female: "Female",
    male: "Male",
    preferNotToSay: "Prefer not to say",
    personalDetailsNote:
      "Your personal details help identify your account across your farms.",
    language: "Language",
    timezone: "Time is fixed to Philippine time (UTC+08:00).",
    english: "English",
    tagalog: "Tagalog",
    cancel: "Cancel",
    save: "Save changes",
    requiredNamesMessage:
      "Please enter both your first name and your last name before saving.",
    saved: "Profile changes saved.",
    storageError: "Profile storage issue:",
    storageWriteError: "Profile data could not be saved in this browser.",
    profileLoadError: "Profile could not be loaded:",
    profileUpdateError: "Profile could not be updated:",
    partialProfileUpdateError:
      "Some profile details were saved, but the language preference was not:",
    languagePreferenceError:
      "The default language is active, but the account preference could not be saved:",
    languagePreferenceFallbackError:
      "The account language preference could not be saved.",
    profileCouldNotBeLoaded: "Profile could not be loaded.",
    saving: "Saving...",
    loadingProfile: "Loading profile",
  },
  tl: {
    title: "Profile ng user",
    subtitle:
      "Pamahalaan ang iyong personal na impormasyon at mga preference sa iisang lugar.",
    profileBreadcrumb: "Account / Profile ng user",
    yourFarms: "Mga bukid mo",
    notifications: "Mga abiso",
    personalAccount: "Personal na account",
    profilePhoto: "Larawan sa profile",
    yourProfile: "Iyong profile",
    photoHint: "JPG o PNG. Hanggang 5 MB.",
    changePhoto: "Palitan ang larawan",
    removePhoto: "Alisin",
    photoTypeError: "Pumili ng JPG o PNG na larawan na mas mababa sa 5 MB.",
    photoReadError: "Hindi mabuksan ang larawang ito.",
    oneAccountTitle: "Isang account, lahat ng bukid mo",
    oneAccountBody:
      "Nakasunod sa account mo ang personal na detalye. Nananatili sa bawat bukid ang mga setting nito.",
    personalInformation: "Personal na impormasyon",
    requiredFields: "* Mga kinakailangang field",
    edit: "I-edit",
    notProvided: "Wala",
    firstName: "Pangalan",
    lastName: "Apelyido",
    middleName: "Gitnang pangalan (opsyonal)",
    suffix: "Suffix (opsyonal)",
    birthDate: "Araw ng kapanganakan (opsyonal)",
    gender: "Kasarian (opsyonal)",
    requiredField: "Kinakailangan ang field na ito.",
    futureBirthDate: "Hindi maaaring nasa hinaharap ang petsa ng kapanganakan.",
    selectGender: "Pumili ng kasarian",
    female: "Babae",
    male: "Lalaki",
    preferNotToSay: "Mas gustong hindi sabihin",
    personalDetailsNote:
      "Tumutulong ang iyong personal na detalye na makilala ang account mo sa lahat ng bukid mo.",
    language: "Wika",
    timezone: "Nakatakda ang oras sa Pilipinas (UTC+08:00).",
    english: "Ingles",
    tagalog: "Tagalog",
    cancel: "Kanselahin",
    save: "I-save ang mga pagbabago",
    requiredNamesMessage:
      "Ilagay ang iyong pangalan at apelyido bago mag-save.",
    saved: "Na-save ang mga pagbabago sa profile.",
    storageError: "Problema sa pag-save ng profile:",
    storageWriteError: "Hindi na-save ang profile sa browser na ito.",
    profileLoadError: "Hindi ma-load ang profile:",
    profileUpdateError: "Hindi ma-update ang profile:",
    partialProfileUpdateError:
      "Na-save ang ilang detalye ng profile, pero hindi ang wika:",
    languagePreferenceError:
      "Gumagana ang default na wika, pero hindi na-save ang preference sa account:",
    languagePreferenceFallbackError:
      "Hindi na-save ang preference sa wika ng account.",
    profileCouldNotBeLoaded: "Hindi ma-load ang profile.",
    saving: "Nagse-save...",
    loadingProfile: "Nilo-load ang profile",
  },
} as const;

i18n.addResourceBundle("en", "userProfile", translations.en, true, true);
i18n.addResourceBundle("tl", "userProfile", translations.tl, true, true);

export default function ProfilePage({ workspaceLayout = false }: Props) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await signOut();
    if (error) throw error;
    navigate("/login", { replace: true });
  };

  return (
    <UserProfileView
      onLogout={handleLogout}
      workspaceLayout={workspaceLayout}
    />
  );
}
