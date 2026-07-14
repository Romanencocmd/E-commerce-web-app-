import { Mail, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <address className="footer-contact" aria-label="Contact information">
          <a href="mailto:support@vendora.com">
            <Mail aria-hidden="true" />
            support@vendora.com
          </a>
          <a href="tel:+15550193288">
            <Phone aria-hidden="true" />
            +1 555 019 3288
          </a>
        </address>
      </div>
    </footer>
  );
}
