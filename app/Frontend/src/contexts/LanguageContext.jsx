import { useEffect, useMemo, useState } from "react";
import { languageOptions, translations } from "./languageConfig.js";
import { LanguageContext } from "./languageContextValue.js";

const LANGUAGE_STORAGE_KEY = "marketly-language";

function getInitialLanguage() {
  const savedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return languageOptions.some((option) => option.code === savedLanguage) ? savedLanguage : "en";
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      languageOptions,
      setLanguage,
      t: translations[language] || translations.en,
    }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
