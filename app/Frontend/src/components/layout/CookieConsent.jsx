import { Check, Cookie, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import Button from "../ui/Button.jsx";

const COOKIE_NAME = "vendora_cookie_consent";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 180;

const defaultChoices = {
  analytics: false,
  functional: true,
  marketing: false,
  necessary: true,
};

function readCookie(name) {
  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.split("=")
    .slice(1)
    .join("=");
}

function readConsentCookie() {
  const rawCookie = readCookie(COOKIE_NAME);

  if (!rawCookie) {
    return null;
  }

  try {
    return JSON.parse(decodeURIComponent(rawCookie));
  } catch {
    return null;
  }
}

function writeConsentCookie(consent) {
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(consent))}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
}

function applyConsent(consent) {
  document.documentElement.dataset.cookieConsent = consent.status;
  document.documentElement.dataset.cookieAnalytics = String(Boolean(consent.analytics));
  document.documentElement.dataset.cookieFunctional = String(Boolean(consent.functional));
  document.documentElement.dataset.cookieMarketing = String(Boolean(consent.marketing));
  window.dispatchEvent(new CustomEvent("vendora:cookies-updated", { detail: consent }));
}

export default function CookieConsent() {
  const [choices, setChoices] = useState(defaultChoices);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const savedConsent = readConsentCookie();

    if (savedConsent) {
      applyConsent(savedConsent);
      setChoices({
        ...defaultChoices,
        ...savedConsent,
      });
      return;
    }

    setIsVisible(true);
  }, []);

  function saveConsent(nextChoices, status = "custom") {
    const consent = {
      ...defaultChoices,
      ...nextChoices,
      necessary: true,
      savedAt: new Date().toISOString(),
      status,
    };

    writeConsentCookie(consent);
    applyConsent(consent);
    setChoices(consent);
    setIsVisible(false);
    setIsCustomizing(false);
  }

  function toggleChoice(key) {
    setChoices((currentChoices) => ({
      ...currentChoices,
      [key]: !currentChoices[key],
    }));
  }

  if (!isVisible) {
    return null;
  }

  return (
    <aside className="cookie-consent" aria-label="Cookie preferences">
      <div className="cookie-consent-header">
        <span className="cookie-consent-icon">
          <Cookie aria-hidden="true" />
        </span>
        <div>
          <strong>Cookie preferences</strong>
          <p>We use essential cookies to keep the store working and optional cookies to improve shopping features</p>
        </div>
      </div>

      {isCustomizing ? (
        <div className="cookie-preferences" aria-label="Cookie categories">
          <div className="cookie-option locked">
            <div>
              <strong>Essential cookies</strong>
              <span>Required for cart, checkout, security, and account sessions</span>
            </div>
            <span className="cookie-required">Always on</span>
          </div>
          <div className="cookie-option">
            <div>
              <strong>Functional cookies</strong>
              <span>Remember display choices and smoother store preferences</span>
            </div>
            <button
              aria-label="Functional cookies"
              aria-pressed={choices.functional}
              className="theme-switch"
              onClick={() => toggleChoice("functional")}
              type="button"
            >
              <span />
            </button>
          </div>
          <div className="cookie-option">
            <div>
              <strong>Analytics cookies</strong>
              <span>Help understand catalog visits and improve product layout</span>
            </div>
            <button
              aria-label="Analytics cookies"
              aria-pressed={choices.analytics}
              className="theme-switch"
              onClick={() => toggleChoice("analytics")}
              type="button"
            >
              <span />
            </button>
          </div>
          <div className="cookie-option">
            <div>
              <strong>Marketing cookies</strong>
              <span>Support more relevant offers and campaign measurement</span>
            </div>
            <button
              aria-label="Marketing cookies"
              aria-pressed={choices.marketing}
              className="theme-switch"
              onClick={() => toggleChoice("marketing")}
              type="button"
            >
              <span />
            </button>
          </div>
        </div>
      ) : null}

      <div className="cookie-consent-actions">
        {isCustomizing ? (
          <Button icon={Check} onClick={() => saveConsent(choices)} type="button">
            Save choices
          </Button>
        ) : (
          <>
            <Button onClick={() => saveConsent({ functional: false }, "essential")} type="button" variant="secondary">
              Essential only
            </Button>
            <Button icon={SlidersHorizontal} onClick={() => setIsCustomizing(true)} type="button" variant="secondary">
              Customize
            </Button>
            <Button icon={Check} onClick={() => saveConsent({ analytics: true, functional: true, marketing: true }, "accepted")} type="button">
              Accept all
            </Button>
          </>
        )}
      </div>
    </aside>
  );
}
