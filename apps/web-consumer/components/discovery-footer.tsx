import Image from "next/image";
import Link from "next/link";
import { AppQrCode } from "./app-qr-code";

const SOCIAL_LINKS = [
  { code: "ig", label: "Instagram", href: "https://instagram.com" },
  { code: "x", label: "X", href: "https://x.com" },
  { code: "yt", label: "YouTube", href: "https://youtube.com" },
  { code: "tg", label: "Telegram", href: "https://t.me" },
] as const;

export function DiscoveryFooter() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--border)",
        marginTop: 64,
        background: "var(--void)",
      }}
    >
      <div className="page-frame" style={{ padding: "64px 0 32px" }}>
        {/* Main 5-Column Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.6fr 1fr 1fr 1.2fr 1.6fr",
            gap: 32,
          }}
          className="footer-grid-layout"
        >
          {/* Column 1: Brand & Socials */}
          <div>
            <Link
              href="/"
              aria-label="tick8's home"
              style={{ display: "block", width: 130, height: 48, marginBottom: 20 }}
            >
              <Image
                src="/assets/brand/logo-teal.svg"
                width={130}
                height={48}
                alt="tick8's"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  objectPosition: "left center",
                }}
              />
            </Link>

            <div style={{ display: "flex", gap: 8 }}>
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.code}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 6,
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    color: "var(--muted)",
                    display: "grid",
                    placeItems: "center",
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: 12,
                    fontWeight: 600,
                    textDecoration: "none",
                    transition: "border-color 150ms ease, color 150ms ease, background 150ms ease",
                  }}
                  className="footer-social-btn"
                  aria-label={`Tick8s on ${social.label}`}
                >
                  {social.code}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Help */}
          <div>
            <h3
              className="display"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ink)",
                marginBottom: 16,
              }}
            >
              Help
            </h3>
            <div style={{ display: "grid", gap: 10 }}>
              <Link href="/help" className="footer-nav-link">Contact us</Link>
              <Link href="/help#support" className="footer-nav-link">Support desk</Link>
              <Link href="/help#faqs" className="footer-nav-link">FAQs</Link>
            </div>
          </div>

          {/* Column 3: Quick Links */}
          <div>
            <h3
              className="display"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ink)",
                marginBottom: 16,
              }}
            >
              Quick Links
            </h3>
            <div style={{ display: "grid", gap: 10 }}>
              <Link
                href="/help#organizers"
                style={{ color: "var(--mint)", fontWeight: 500 }}
                className="footer-nav-link"
              >
                List your events
              </Link>
              <Link href="/tickets" className="footer-nav-link">Offline pass vault</Link>
              <Link href="/help#media-kit" className="footer-nav-link">Media kit</Link>
            </div>
          </div>

          {/* Column 4: Useful Links */}
          <div>
            <h3
              className="display"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ink)",
                marginBottom: 16,
              }}
            >
              Useful Links
            </h3>
            <div style={{ display: "grid", gap: 10 }}>
              <Link href="/search?tag=local" className="footer-nav-link">Local events</Link>
              <Link href="/search?category=dandiya" className="footer-nav-link">Dandiya nights</Link>
              <Link href="/search?tag=new-year" className="footer-nav-link">New Year events</Link>
              <Link href="/search?tag=college" className="footer-nav-link">College fests</Link>
              <Link href="/search?tag=campus" className="footer-nav-link">Campus clubs</Link>
              <Link href="/search?offers=true" className="footer-nav-link">Pass offers</Link>
            </div>
          </div>

          {/* Column 5: Download App Card */}
          <div>
            <h3
              className="display"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ink)",
                marginBottom: 16,
              }}
            >
              Download App
            </h3>

            <div
              style={{
                background: "var(--card-glass)",
                border: "1px solid var(--border-strong)",
                borderRadius: 12,
                padding: "16px 18px",
                display: "flex",
                gap: 14,
                alignItems: "center",
              }}
            >
              <AppQrCode value="https://tick8s.in/app" />

              <div>
                <div
                  className="display"
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--ink)",
                    marginBottom: 2,
                  }}
                >
                  Scan to download
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>
                  Offline QR wallet on iOS &amp; Android
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Legal & Copyright Bottom Strip */}
        <div
          style={{
            marginTop: 48,
            paddingTop: 24,
            borderTop: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
            fontSize: 12,
            color: "var(--muted)",
          }}
        >
          <div>
            © 2026 Tick8&apos;s. All rights reserved.
            <div style={{ fontSize: 11, marginTop: 4, color: "var(--muted)" }}>
              By accessing this page, you confirm that you have read, understood, and agreed to our Terms of Service, Cookie Policy, Privacy Policy, and Content Guidelines.
            </div>
          </div>

          <div style={{ display: "flex", gap: 20 }}>
            <Link href="/terms" className="footer-nav-link">Terms &amp; Conditions</Link>
            <Link
              href="/privacy"
              style={{ color: "var(--mint)", fontWeight: 600 }}
              className="footer-nav-link"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .footer-social-btn:hover {
          background: rgba(27, 38, 59, 0.95) !important;
          border-color: rgba(255, 255, 255, 0.25) !important;
          color: #FFFFFF !important;
        }
        .footer-nav-link {
          font-size: 13px;
          color: #94A3B8;
          transition: color 150ms ease;
        }
        .footer-nav-link:hover {
          color: #FFFFFF !important;
        }
        @media (max-width: 1024px) {
          .footer-grid-layout {
            grid-template-columns: 1fr 1fr !important;
          }
          .footer-grid-layout > div:first-child {
            grid-column: 1 / -1;
          }
        }
        @media (max-width: 640px) {
          .footer-grid-layout {
            grid-template-columns: 1fr !important;
            gap: 24px;
          }
        }
      `}</style>
    </footer>
  );
}
