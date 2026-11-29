"use client";

import { useEffect, useRef, useState } from "react";
import { Check, DownloadSimple, Printer, X } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  SELLER_DETAILS,
  computeGstBreakdown,
  type ProfileOrder,
  type UserProfile,
} from "./profile-types";

interface GstInvoiceModalProps {
  order: ProfileOrder;
  profile: UserProfile;
  onCached?: (orderId: string) => void;
  onClose: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function GstInvoiceModal({
  order,
  profile,
  onCached,
  onClose,
}: GstInvoiceModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCachedRef = useRef(onCached);
  onCachedRef.current = onCached;
  const [downloadedFile, setDownloadedFile] = useState(false);

  const breakdown = computeGstBreakdown(order);
  const orderedDateLabel = new Date(order.orderedAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  useEffect(() => {
    onCachedRef.current?.(order.id);
  }, [order.id]);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", handleKeyDown);
    const raf = requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      cancelAnimationFrame(raf);
    };
  }, []);

  function handleDownloadReceiptHtml() {
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Tick8s Tax Invoice ${escapeHtml(order.id)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 32px; color: #0f172a; }
  .head { display: flex; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 14px; }
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 14px 0; border-bottom: 1px solid #cbd5e1; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
  th { text-align: left; border-bottom: 1px solid #94a3b8; padding: 8px 4px; font-size: 11px; color: #475569; }
  td { padding: 10px 4px; border-bottom: 1px solid #e2e8f0; }
  .totals { max-width: 280px; margin-left: auto; margin-top: 14px; font-size: 13px; }
  .row { display: flex; justify-content: space-between; padding: 3px 0; }
  .grand { border-top: 2px solid #000; padding-top: 8px; margin-top: 6px; font-weight: 800; font-size: 15px; }
  .foot { margin-top: 20px; border-top: 1px dashed #cbd5e1; padding-top: 10px; font-size: 11px; color: #475569; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <strong>tick8's</strong><br/>
      ${escapeHtml(SELLER_DETAILS.legalName)}<br/>
      ${escapeHtml(SELLER_DETAILS.address)}<br/>
      GSTIN: ${escapeHtml(SELLER_DETAILS.gstin)}
    </div>
    <div style="text-align:right">
      <strong>TAX INVOICE</strong><br/>
      Order ${escapeHtml(order.id)}<br/>
      Issued ${escapeHtml(orderedDateLabel)}<br/>
      Status: ${escapeHtml(order.status)}
    </div>
  </div>
  <div class="parties">
    <div>
      <small>BILLED TO</small><br/>
      <strong>${escapeHtml(profile.fullName)}</strong><br/>
      ${escapeHtml(profile.phone)} · ${escapeHtml(profile.homeDistrict)}, Bihar<br/>
      ${escapeHtml(profile.email)}
    </div>
    <div>
      <small>PLACE OF SUPPLY</small><br/>
      <strong>${escapeHtml(SELLER_DETAILS.stateCode)}</strong><br/>
      Payment Mode: ${escapeHtml(order.paymentMode)}<br/>
      Reverse Charge: No
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>SAC</th>
        <th style="text-align:right">Taxable</th>
        <th style="text-align:right">GST (18%)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${escapeHtml(order.title)} (${escapeHtml(order.tierName)} x ${order.quantity})<br/><small>Event pass admission (exempt pass-through)</small></td>
        <td>${SELLER_DETAILS.sac}</td>
        <td style="text-align:right">Rs ${breakdown.admissionNetInr.toLocaleString("en-IN")}</td>
        <td style="text-align:right">Rs 0</td>
      </tr>
      <tr>
        <td>Tick8's Platform Convenience Fee (2.5%)<br/><small>Digital issuance, offline vault &amp; gate support</small></td>
        <td>${SELLER_DETAILS.sac}</td>
        <td style="text-align:right">Rs ${breakdown.platformFeeInr.toLocaleString("en-IN")}</td>
        <td style="text-align:right">Rs ${breakdown.gstInr.toLocaleString("en-IN")}</td>
      </tr>
    </tbody>
  </table>
  <div class="totals">
    <div class="row"><span>Ticket subtotal</span><span>Rs ${breakdown.grossInr.toLocaleString("en-IN")}</span></div>
    ${breakdown.discountInr > 0 ? `<div class="row"><span>Squad discount</span><span>-Rs ${breakdown.discountInr.toLocaleString("en-IN")}</span></div>` : ""}
    <div class="row"><span>Platform fee (2.5%)</span><span>Rs ${breakdown.platformFeeInr.toLocaleString("en-IN")}</span></div>
    <div class="row"><span>CGST @ 9%</span><span>Rs ${breakdown.cgstInr.toLocaleString("en-IN")}</span></div>
    <div class="row"><span>SGST @ 9%</span><span>Rs ${breakdown.sgstInr.toLocaleString("en-IN")}</span></div>
    <div class="row grand"><span>Total Paid</span><span>Rs ${breakdown.totalInr.toLocaleString("en-IN")}</span></div>
  </div>
  <div class="foot">
    Declared under SAC 9996 (services supporting live event admission). System-generated receipt from your Tick8's order ledger.
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tick8s-gst-invoice-${order.id}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadedFile(true);
    window.setTimeout(() => setDownloadedFile(false), 2400);
  }

  return (
    <div
      className="gst-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`GST tax invoice for ${order.id}`}
        tabIndex={-1}
        className="gst-panel"
      >
        <div className="gst-toolbar">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => window.print()}
            >
              <Printer size={15} weight="bold" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </Button>
            <Button
              type="button"
              variant="default"
              size="lg"
              onClick={handleDownloadReceiptHtml}
            >
              {downloadedFile ? (
                <>
                  <Check size={15} weight="bold" aria-hidden="true" />
                  <span>Saved receipt</span>
                </>
              ) : (
                <>
                  <DownloadSimple size={15} weight="bold" aria-hidden="true" />
                  <span>Download offline copy</span>
                </>
              )}
            </Button>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="icon-lg"
            aria-label="Close invoice"
            onClick={onClose}
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </Button>
        </div>

        <div className="gst-doc" id="gst-invoice-doc">
          <div className="gst-doc-head">
            <div>
              <div className="gst-brand display">tick8&apos;s</div>
              <div className="gst-seller">{SELLER_DETAILS.legalName}</div>
              <div className="gst-seller">{SELLER_DETAILS.address}</div>
              <div className="gst-seller tabular">GSTIN {SELLER_DETAILS.gstin}</div>
            </div>
            <div className="gst-doc-meta tabular">
              TAX INVOICE
              <span>Order {order.id}</span>
              <span>Issued {orderedDateLabel}</span>
              <span>Status: {order.status}</span>
            </div>
          </div>

          <div className="gst-parties">
            <div>
              <div className="gst-party-label">Billed to</div>
              <div className="gst-party-name">{profile.fullName}</div>
              <div className="gst-party-line tabular">
                {profile.phone} · {profile.homeDistrict}, Bihar
              </div>
              <div className="gst-party-line">{profile.email}</div>
            </div>
            <div>
              <div className="gst-party-label">Place of supply</div>
              <div className="gst-party-name">{SELLER_DETAILS.stateCode}</div>
              <div className="gst-party-line">Payment: {order.paymentMode}</div>
              <div className="gst-party-line">Reverse charge: No</div>
            </div>
          </div>

          <table className="gst-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>SAC</th>
                <th style={{ textAlign: "right" }}>Taxable</th>
                <th style={{ textAlign: "right" }}>GST</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  {order.title} ({order.tierName} × {order.quantity})
                  <span className="gst-line-sub">
                    Event admission pass (Pass #{order.serial} · Exempt pass-through)
                  </span>
                </td>
                <td className="tabular">{SELLER_DETAILS.sac}</td>
                <td style={{ textAlign: "right" }} className="tabular">
                  ₹{breakdown.admissionNetInr.toLocaleString("en-IN")}
                </td>
                <td style={{ textAlign: "right" }} className="tabular">
                  ₹0
                </td>
              </tr>
              <tr>
                <td>
                  Platform Convenience Fee (2.5%)
                  <span className="gst-line-sub">
                    Digital pass vault, TOTP issuance &amp; gate telemetry
                  </span>
                </td>
                <td className="tabular">{SELLER_DETAILS.sac}</td>
                <td style={{ textAlign: "right" }} className="tabular">
                  ₹{breakdown.platformFeeInr.toLocaleString("en-IN")}
                </td>
                <td style={{ textAlign: "right" }} className="tabular">
                  ₹{breakdown.gstInr.toLocaleString("en-IN")}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="gst-totals tabular">
            <div className="gst-total-row">
              <span>Ticket face value</span>
              <span>₹{breakdown.grossInr.toLocaleString("en-IN")}</span>
            </div>
            {breakdown.discountInr > 0 && (
              <div className="gst-total-row" style={{ color: "#047857" }}>
                <span>Squad discount</span>
                <span>−₹{breakdown.discountInr.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="gst-total-row">
              <span>Platform fee (2.5%)</span>
              <span>₹{breakdown.platformFeeInr.toLocaleString("en-IN")}</span>
            </div>
            <div className="gst-total-row">
              <span>CGST @ 9%</span>
              <span>₹{breakdown.cgstInr.toLocaleString("en-IN")}</span>
            </div>
            <div className="gst-total-row">
              <span>SGST @ 9%</span>
              <span>₹{breakdown.sgstInr.toLocaleString("en-IN")}</span>
            </div>
            <div className="gst-total-row gst-grand">
              <span>Total Paid</span>
              <span>₹{breakdown.totalInr.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="gst-foot">
            Declared under SAC 9996 (services supporting live event admission). Cached locally for
            offline verification. System-generated tax receipt valid without physical signature.
          </div>
        </div>
      </div>
    </div>
  );
}
