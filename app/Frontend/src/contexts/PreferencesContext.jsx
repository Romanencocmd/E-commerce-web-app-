import { useEffect, useMemo, useState } from "react";
import { defaultPreferences, PREFERENCES_STORAGE_KEY } from "./preferencesConfig.js";
import { PreferencesContext } from "./preferencesContextValue.js";

function getInitialPreferences() {
  try {
    const savedPreferences = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);

    if (!savedPreferences) {
      return defaultPreferences;
    }

    const parsedPreferences = JSON.parse(savedPreferences);

    return {
      ...defaultPreferences,
      ...parsedPreferences,
    };
  } catch {
    return defaultPreferences;
  }
}

function setDocumentFlag(name, enabled) {
  if (enabled) {
    document.documentElement.dataset[name] = "true";
    return;
  }

  delete document.documentElement.dataset[name];
}

export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(getInitialPreferences);

  useEffect(() => {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    setDocumentFlag("compactCatalog", preferences.compactCatalog);
    setDocumentFlag("highContrast", preferences.highContrast);
    setDocumentFlag("largerText", preferences.largerText);
    setDocumentFlag("reducedMotion", preferences.reducedMotion);
  }, [preferences]);

  const value = useMemo(
    () => ({
      preferences,
      resetPreferences: () => setPreferences(defaultPreferences),
      setPreference: (key, value) =>
        setPreferences((currentPreferences) => ({
          ...currentPreferences,
          [key]: value,
        })),
      togglePreference: (key) =>
        setPreferences((currentPreferences) => ({
          ...currentPreferences,
          [key]: !currentPreferences[key],
        })),
    }),
    [preferences],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
