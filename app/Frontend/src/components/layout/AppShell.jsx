import CookieConsent from "./CookieConsent.jsx";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";

export default function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Header />
      <main>{children}</main>
      <Footer />
      <CookieConsent />
    </div>
  );
}
