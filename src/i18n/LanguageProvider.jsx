import { useState, useEffect, useCallback } from "react";
import translations from "./translations";
import { LanguageContext } from "./LanguageContext";

const LANG_KEY = "moviehub_language";
const DEFAULT_LANG = "en";

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved || DEFAULT_LANG;
  });

  // Update document direction and lang attribute
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem(LANG_KEY, language);
  }, [language]);

  const setLanguage = useCallback((lang) => {
    if (translations[lang]) {
      setLanguageState(lang);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === "en" ? "ar" : "en"));
  }, []);

  /**
   * Get translation by key path (e.g., 'nav.home' or 'loading')
   */
  const t = useCallback(
    (key, replacements = {}) => {
      const keys = key.split(".");
      let value = translations[language];

      for (const k of keys) {
        if (value && typeof value === "object") {
          value = value[k];
        } else {
          // Fallback to English if key not found
          value = undefined;
          break;
        }
      }

      // Fallback to English
      if (value === undefined) {
        value = translations.en;
        for (const k of keys) {
          if (value && typeof value === "object") {
            value = value[k];
          } else {
            value = key; // Return key itself if not found
            break;
          }
        }
      }

      // Handle replacements like {name}
      if (typeof value === "string" && Object.keys(replacements).length > 0) {
        Object.entries(replacements).forEach(([k, v]) => {
          value = value.replace(`{${k}}`, v);
        });
      }

      return value || key;
    },
    [language],
  );

  const value = {
    language,
    setLanguage,
    toggleLanguage,
    t,
    isRTL: language === "ar",
    isArabic: language === "ar",
    isEnglish: language === "en",
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export default LanguageProvider;
