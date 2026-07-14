import {
  BadgePercent,
  Bell,
  CreditCard,
  Eye,
  Languages,
  Mail,
  Megaphone,
  Moon,
  PackageCheck,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Type,
  UserCheck,
  Zap,
} from "lucide-react";
import { useLanguage } from "../hooks/useLanguage.js";
import { usePreferences } from "../hooks/usePreferences.js";
import { useTheme } from "../hooks/useTheme.js";

function SettingsSection({ children, description, title }) {
  return (
    <div className="settings-section">
      <div className="settings-section-header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function SettingsToggle({ checked, icon: Icon, label, onToggle, summary }) {
  return (
    <div className="settings-control">
      <div>
        <Icon aria-hidden="true" />
        <div>
          <strong>{label}</strong>
          <span>{summary}</span>
        </div>
      </div>
      <button
        aria-label={label}
        aria-pressed={checked}
        className="theme-switch"
        onClick={onToggle}
        type="button"
      >
        <span />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { language, languageOptions, setLanguage, t } = useLanguage();
  const { preferences, togglePreference } = usePreferences();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="page settings-page">
      <div className="section-header">
        <div>
          <p className="eyebrow">{t.settings.settings}</p>
          <h1>{t.settings.settings}</h1>
          <p>Manage display preferences for this store</p>
        </div>
      </div>

      <section className="settings-panel" aria-label="Store settings">
        <SettingsSection
          description="Change the way the store looks and behaves on this device"
          title="Display"
        >
          <div className="settings-control">
            <div>
              <Languages aria-hidden="true" />
              <div>
                <strong>{t.settings.language}</strong>
                <span>{languageOptions.find((option) => option.code === language)?.label}</span>
              </div>
            </div>
            <div className="language-options" aria-label={t.settings.language}>
              {languageOptions.map((option) => (
                <button
                  aria-pressed={language === option.code}
                  className={`language-option${language === option.code ? " active" : ""}`}
                  key={option.code}
                  onClick={() => setLanguage(option.code)}
                  type="button"
                >
                  {option.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="settings-control">
            <div>
              <Moon aria-hidden="true" />
              <div>
                <strong>{t.settings.theme}</strong>
                <span>{isDark ? "Dark" : "Light"}</span>
              </div>
            </div>
            <button
              aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
              aria-pressed={isDark}
              className="theme-switch"
              onClick={toggleTheme}
              type="button"
            >
              <span />
            </button>
          </div>

          <SettingsToggle
            checked={preferences.reducedMotion}
            icon={Sparkles}
            label="Reduce motion"
            onToggle={() => togglePreference("reducedMotion")}
            summary="Soften animations and moving interface details"
          />
          <SettingsToggle
            checked={preferences.largerText}
            icon={Type}
            label="Larger text"
            onToggle={() => togglePreference("largerText")}
            summary="Increase interface text size across the store"
          />
          <SettingsToggle
            checked={preferences.highContrast}
            icon={Eye}
            label="High contrast"
            onToggle={() => togglePreference("highContrast")}
            summary="Strengthen borders and text contrast for easier reading"
          />
          <SettingsToggle
            checked={preferences.compactCatalog}
            icon={Zap}
            label="Compact catalog"
            onToggle={() => togglePreference("compactCatalog")}
            summary="Show product grids with tighter spacing"
          />
        </SettingsSection>

        <SettingsSection
          description="Choose which messages should reach you after checkout"
          title="Notifications"
        >
          <SettingsToggle
            checked={preferences.orderUpdates}
            icon={PackageCheck}
            label="Order updates"
            onToggle={() => togglePreference("orderUpdates")}
            summary="Receive status changes for shipping and delivery"
          />
          <SettingsToggle
            checked={preferences.emailReceipts}
            icon={Mail}
            label="Email receipts"
            onToggle={() => togglePreference("emailReceipts")}
            summary="Send a purchase receipt after every payment"
          />
          <SettingsToggle
            checked={preferences.marketingEmails}
            icon={Megaphone}
            label="Store news"
            onToggle={() => togglePreference("marketingEmails")}
            summary="Get occasional drops, offers, and collection notes"
          />
          <SettingsToggle
            checked={preferences.priceDropAlerts}
            icon={BadgePercent}
            label="Price drop alerts"
            onToggle={() => togglePreference("priceDropAlerts")}
            summary="Notify when saved products become cheaper"
          />
          <SettingsToggle
            checked={preferences.backInStockAlerts}
            icon={PackageSearch}
            label="Back in stock alerts"
            onToggle={() => togglePreference("backInStockAlerts")}
            summary="Send a notice when sold-out products return"
          />
          <SettingsToggle
            checked={preferences.deliverySmsAlerts}
            icon={Smartphone}
            label="Delivery SMS"
            onToggle={() => togglePreference("deliverySmsAlerts")}
            summary="Use text messages for delivery changes and pickup windows"
          />
        </SettingsSection>

        <SettingsSection
          description="Tune checkout behavior for faster repeat orders"
          title="Checkout"
        >
          <SettingsToggle
            checked={preferences.expressCheckout}
            icon={CreditCard}
            label="Express checkout"
            onToggle={() => togglePreference("expressCheckout")}
            summary="Prefer the quickest available payment route"
          />
          <SettingsToggle
            checked={preferences.autoApplyOffers}
            icon={BadgePercent}
            label="Auto-apply offers"
            onToggle={() => togglePreference("autoApplyOffers")}
            summary="Apply eligible discounts before payment"
          />
          <SettingsToggle
            checked={preferences.securityEmails}
            icon={ShieldCheck}
            label="Security emails"
            onToggle={() => togglePreference("securityEmails")}
            summary="Send account and payment security confirmations"
          />
        </SettingsSection>

        <SettingsSection
          description="Control personalization and account convenience"
          title="Privacy and security"
        >
          <SettingsToggle
            checked={preferences.personalizedRecommendations}
            icon={Bell}
            label="Personal recommendations"
            onToggle={() => togglePreference("personalizedRecommendations")}
            summary="Use browsing and cart activity to improve product picks"
          />
          <SettingsToggle
            checked={preferences.rememberDevice}
            icon={UserCheck}
            label="Remember this device"
            onToggle={() => togglePreference("rememberDevice")}
            summary="Keep checkout and account preferences on this browser"
          />
        </SettingsSection>
      </section>
    </div>
  );
}
