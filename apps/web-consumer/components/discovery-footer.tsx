import Image from "next/image";
import Link from "next/link";
import { AppQrCode } from "./app-qr-code";

interface SocialLink {
  id: string;
  label: string;
  href: string;
  icon: string;
  /** Scales icons with transparent outer margins so every circular badge has the same visual weight. */
  scale?: number;
}

const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: "instagram",
    label: "Instagram",
    href: "https://instagram.com",
    icon: "/assets/social/instagram.png",
    scale: 1.13,
  },
  {
    id: "x",
    label: "X",
    href: "https://x.com",
    icon: "/assets/social/x.png",
  },
  {
    id: "youtube",
    label: "YouTube",
    href: "https://youtube.com",
    icon: "/assets/social/youtube.png",
  },
  {
    id: "reddit",
    label: "Reddit",
    href: "https://reddit.com",
    icon: "/assets/social/reddit.png",
  },
];

export function DiscoveryFooter() {
  return (
    <footer
      className="t8-site-footer"
      style={{
        borderTop: "1px solid var(--border)",
        marginTop: 64,
        background: "var(--void)",
      }}
    >
      <div className="page-frame footer-frame-inner" style={{ padding: "64px 0 32px" }}>
        {/* Main 5-Column Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.9fr 1fr 1fr 1.1fr 1.5fr",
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

            <div className="footer-social-list">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label={`Tick8's on ${social.label}`}
                  title={social.label}
                >
                  <Image
                    src={social.icon}
                    alt=""
                    width={22}
                    height={22}
                    aria-hidden="true"
                    style={{
                      width: 22,
                      height: 22,
                      objectFit: "contain",
                      display: "block",
                      transform: social.scale ? `scale(${social.scale})` : undefined,
                    }}
                  />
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
                href="/host"
                style={{ color: "var(--mint)", fontWeight: 500 }}
                className="footer-nav-link"
              >
                List your events
              </Link>
              <Link href="/host/dashboard" className="footer-nav-link">
                Host Dashboard
              </Link>
              <Link href="/profile?tab=orders" className="footer-nav-link">Offline pass vault</Link>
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

          {/* Column 5: Download App Card (Desktop QR, Mobile Direct Vault Shortcut) */}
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
              Offline Pass Vault
            </h3>

            <div className="footer-qr-desktop">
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

            <Link href="/profile?tab=orders" className="footer-mobile-vault-card">
              <div>
                <div className="display" style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>
                  Open 0 kbps Pass Vault
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                  Access cached Ed25519 QR gate passes offline
                </div>
              </div>
              <span className="tabular" style={{ fontSize: 12, fontWeight: 700, color: "var(--mint)" }}>
                Open
              </span>
            </Link>
          </div>
        </div>

        {/* Legal & Copyright Bottom Strip */}
        <div
          className="footer-legal-strip"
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

          <div className="footer-legal-links">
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
        .footer-qr-desktop {
          display: block;
        }
        .footer-mobile-vault-card {
          display: none;
        }
        .footer-legal-links {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }
        .footer-social-list {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }
        .footer-social-btn {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          background: #121a2b;
          border: 1px solid rgba(255, 255, 255, 0.1);
          display: grid;
          place-items: center;
          overflow: hidden;
          text-decoration: none;
          transition:
            border-color 150ms cubic-bezier(0.2, 0, 0, 1),
            background-color 150ms cubic-bezier(0.2, 0, 0, 1),
            transform 120ms cubic-bezier(0.2, 0, 0, 1);
        }
        @media (hover: hover) and (pointer: fine) {
          .footer-social-btn:hover {
            background: #1b263b;
            border-color: rgba(0, 255, 163, 0.42);
          }
          .footer-nav-link:hover {
            color: #FFFFFF !important;
          }
        }
        .footer-social-btn:active {
          transform: scale(0.96);
        }
        .footer-nav-link {
          font-size: 13px;
          color: #94A3B8;
          transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
        }
        @media (max-width: 1024px) {
          .footer-grid-layout {
            grid-template-columns: 1fr 1fr !important;
          }
          .footer-grid-layout > div:first-child {
            grid-column: 1 / -1;
          }
        }
        @media (max-width: 768px) {
          .t8-site-footer {
            margin-top: 32px !important;
          }
          .footer-frame-inner {
            padding: 36px 0 24px !important;
          }
          .footer-qr-desktop {
            display: none;
          }
          .footer-mobile-vault-card {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            min-height: 56px;
            padding: 14px 16px;
            border-radius: 12px;
            background: #0e1624;
            border: 1px solid rgba(0, 255, 163, 0.25);
            text-decoration: none;
          }
          .footer-nav-link {
            min-height: 44px;
            display: inline-flex;
            align-items: center;
            font-size: 14px;
          }
          .footer-legal-strip {
            margin-top: 28px !important;
            padding-top: 20px !important;
          }
          .footer-social-list {
            gap: 8px;
          }
          .footer-social-btn {
            width: 44px;
            height: 44px;
          }
        }
        @media (max-width: 640px) {
          .footer-grid-layout {
            grid-template-columns: 1fr !important;
            gap: 24px;
          }
        }
        @media (max-width: 430px) {
          .footer-social-list {
            gap: 10px;
            max-width: 240px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .footer-social-btn,
          .footer-nav-link {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </footer>
  );
}
