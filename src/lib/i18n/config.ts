/**
 * i18n Configuration
 * Replaces @ngx-translate/core
 */
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enTranslations from "@/assets/i18n/en.json";
import frTranslations from "@/assets/i18n/fr.json";
import arTranslations from "@/assets/i18n/ar.json";

const resources = {
  en: {
    translation: enTranslations,
  },
  fr: {
    translation: frTranslations,
  },
  ar: {
    translation: arTranslations,
  },
};

// Only initialize if not already initialized
if (!i18n.isInitialized) {
  i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: typeof window !== "undefined" ? localStorage.getItem("lang") || "en" : "en",
      fallbackLng: "en",
      interpolation: {
        escapeValue: false, // React already escapes
      },
      detection: {
        order: ["localStorage", "navigator"],
        caches: ["localStorage"],
      },
    });
}

export default i18n;

