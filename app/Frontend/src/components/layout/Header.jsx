import {
  CircleHelp,
  Crown,
  Headset,
  Home,
  Layers3,
  LogOut,
  Palette,
  Plus,
  Settings,
  ShoppingBag,
  UserCog,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { useCart } from "../../hooks/useCart.js";
import { useLanguage } from "../../hooks/useLanguage.js";
import { useTheme } from "../../hooks/useTheme.js";
import Button from "../ui/Button.jsx";

const menuItems = [
  { end: true, icon: Home, key: "home", to: "/" },
  { icon: Layers3, key: "products", to: "/products" },
  { icon: Headset, key: "support", to: "/support" },
  { icon: Settings, key: "settings", to: "/settings" },
];

function getActiveClassName(baseClassName) {
  return ({ isActive }) => `${baseClassName}${isActive ? " active" : ""}`;
}

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function maskEmail(email = "") {
  const [name, domain] = email.split("@");

  if (!name || !domain) {
    return email;
  }

  const visibleStart = name.slice(0, Math.min(2, name.length));
  const visibleEnd = name.length > 4 ? name.slice(-1) : "";

  return `${visibleStart}${"•".repeat(4)}${visibleEnd}@${domain}`;
}

export default function Header() {
  const { itemCount } = useCart();
  const { isAuthenticated, logout, user } = useAuth();
  const { language, languageOptions, setLanguage, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    if (!isAccountMenuOpen) {
      return undefined;
    }

    function handleDocumentPointerDown(event) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setIsAccountMenuOpen(false);
      }
    }

    function handleDocumentKeyDown(event) {
      if (event.key === "Escape") {
        setIsAccountMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleDocumentPointerDown);
    document.addEventListener("keydown", handleDocumentKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleDocumentPointerDown);
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [isAccountMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function closeAccountMenu() {
    setIsAccountMenuOpen(false);
  }

  async function handleLogout() {
    closeAccountMenu();
    await logout();
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <NavLink className="brand" to="/">
          <span className="brand-mark">
            <Crown aria-hidden="true" />
          </span>
          <span>
            <strong>Vendora</strong>
            <small>Atelier commerce</small>
          </span>
        </NavLink>

        <div className="header-actions">
          <div className="menu-wrapper">
            <button
              aria-controls="header-menu"
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              className="menu-toggle"
              onClick={() => {
                setIsAccountMenuOpen(false);
                setIsMenuOpen((currentState) => !currentState);
              }}
              type="button"
            >
              <span />
              <span />
              <span />
            </button>
            <div className={`header-menu${isMenuOpen ? " open" : ""}`} id="header-menu">
              <div className="header-menu-title">
                <strong>{t.menu.menu}</strong>
                <button aria-label="Close menu" onClick={closeMenu} type="button">
                  <X aria-hidden="true" />
                </button>
              </div>
              <nav className="menu-links" aria-label="Menu navigation">
                {menuItems.map(({ end, icon: Icon, key, to }) => (
                  <NavLink className={getActiveClassName("menu-link")} end={end} key={to} onClick={closeMenu} to={to}>
                    <Icon aria-hidden="true" />
                    <span>{t.menu[key]}</span>
                  </NavLink>
                ))}
              </nav>
              <div className="menu-language">
                <span>{t.menu.language}</span>
                <div className="language-options" aria-label={t.menu.language}>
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
            </div>
          </div>
          <NavLink
            aria-label={`Cart with ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
            className={getActiveClassName("cart-action")}
            title="Cart"
            to="/cart"
          >
            <ShoppingBag aria-hidden="true" />
            {itemCount > 0 ? <span className="cart-count">{itemCount}</span> : null}
          </NavLink>
          {isAuthenticated ? (
            <div className="account-wrapper" ref={accountMenuRef}>
              <button
                aria-controls="account-menu"
                aria-expanded={isAccountMenuOpen}
                aria-label={`Open account menu for ${user.name}`}
                className={`profile-avatar-action account-avatar-button${isAccountMenuOpen ? " active" : ""}`}
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsAccountMenuOpen((currentState) => !currentState);
                }}
                title={user.name}
                type="button"
              >
                <span className="account-avatar-media">
                  {user.avatarUrl ? <img alt="" src={user.avatarUrl} /> : <span>{getInitials(user.name)}</span>}
                </span>
              </button>
              <div className={`account-menu${isAccountMenuOpen ? " open" : ""}`} id="account-menu">
                <div className="account-menu-profile">
                  <div className="account-menu-avatar">
                    {user.avatarUrl ? <img alt="" src={user.avatarUrl} /> : <span>{getInitials(user.name)}</span>}
                  </div>
                  <strong>{user.name}</strong>
                  <span>{maskEmail(user.email)}</span>
                </div>

                <NavLink className={getActiveClassName("account-manage-button")} onClick={closeAccountMenu} to="/profile">
                  <UserCog aria-hidden="true" />
                  <span>Manage account</span>
                </NavLink>

                <div className="account-menu-list">
                  <NavLink className={getActiveClassName("account-menu-row")} onClick={closeAccountMenu} to="/cart">
                    <ShoppingBag aria-hidden="true" />
                    <span>Cart</span>
                    <span className="account-menu-meta">{itemCount}</span>
                  </NavLink>
                  <NavLink className={getActiveClassName("account-menu-row")} onClick={closeAccountMenu} to="/settings">
                    <Settings aria-hidden="true" />
                    <span>{t.menu.settings}</span>
                  </NavLink>
                  <button className="account-menu-row" onClick={toggleTheme} type="button">
                    <Palette aria-hidden="true" />
                    <span>Theme</span>
                    <strong>{isDark ? "Dark" : "Light"}</strong>
                  </button>
                  <NavLink className={getActiveClassName("account-menu-row")} onClick={closeAccountMenu} to="/support">
                    <CircleHelp aria-hidden="true" />
                    <span>{t.menu.support}</span>
                  </NavLink>
                  <button className="account-menu-row" onClick={handleLogout} type="button">
                    <LogOut aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </div>

                <div className="account-menu-footer">
                  <NavLink className="account-add-link" onClick={closeAccountMenu} to="/signup">
                    <Plus aria-hidden="true" />
                    <span>Add account</span>
                  </NavLink>
                </div>
              </div>
            </div>
          ) : (
            <>
              <Button
                aria-label="Create account"
                as={NavLink}
                className="signup-button"
                icon={UserPlus}
                title="Sign up"
                to="/signup"
                variant="secondary"
              >
                Sign up
              </Button>
              <Button
                aria-label="Sign in"
                as={NavLink}
                icon={UserRound}
                title="Sign in"
                to="/login"
                variant="secondary"
              >
                Sign in
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
