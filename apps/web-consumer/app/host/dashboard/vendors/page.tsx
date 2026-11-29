"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Building2, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import type { EventVendorDto } from "@tick8s/types";
import { useHostOsModules } from "@/components/host-dashboard/host-os-modules-context";
import {
  CountUp,
  Magnetic,
  MotionCard,
  ViewHead,
  viewV,
} from "@/components/host-dashboard/host-motion";
import {
  HostDialog,
  HostEmptyState,
  HostSelect,
  HostStatusBadge,
  formatInr,
} from "@/components/host-dashboard/host-ui";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<EventVendorDto["category"], string> = {
  sound_lights: "Sound & Lights",
  stage_truss: "Stage & Truss",
  security: "Security & Bouncers",
  bar_catering: "Food & Beverages",
  medical_fire: "Medical & Fire",
  other: "Other Ops",
};

const STATUS_CYCLE: EventVendorDto["status"][] = [
  "shortlisted",
  "booked",
  "on_site",
  "settled",
];

export default function VendorsPage() {
  const { vendors, addVendor, updateVendor, updateVendorStatus, deleteVendor } =
    useHostOsModules();
  const [catFilter, setCatFilter] = useState<string>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editingVendor, setEditingVendor] = useState<EventVendorDto | null>(null);
  const [editQuoted, setEditQuoted] = useState("");
  const [editAdvance, setEditAdvance] = useState("");
  const [editContact, setEditContact] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const [vendorName, setVendorName] = useState("");
  const [category, setCategory] =
    useState<EventVendorDto["category"]>("sound_lights");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [gstin, setGstin] = useState("");
  const [quotedInr, setQuotedInr] = useState("45000");
  const [advancePaidInr, setAdvancePaidInr] = useState("15000");
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (catFilter === "all") return vendors;
    return vendors.filter((v) => v.category === catFilter);
  }, [vendors, catFilter]);

  const totalQuoted = vendors.reduce((acc, v) => acc + v.quotedInr, 0);
  const totalAdvance = vendors.reduce((acc, v) => acc + v.advancePaidInr, 0);
  const balanceDue = Math.max(0, totalQuoted - totalAdvance);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (vendorName.trim().length < 2 || contactName.trim().length < 2) {
      setFormError("Enter the vendor business name and contact person.");
      return;
    }
    if (!contactPhone.trim()) {
      setFormError("Enter a phone number for show-day coordination.");
      return;
    }
    const cleanGstin = gstin.trim().toUpperCase();
    if (
      cleanGstin &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
        cleanGstin,
      )
    ) {
      setFormError("Enter a valid 15-character Indian GSTIN, or leave blank.");
      return;
    }
    const quoted = Math.max(0, Number(quotedInr || 0));
    const advance = Math.max(0, Number(advancePaidInr || 0));
    if (advance > quoted) {
      setFormError("Advance paid cannot exceed the quoted contract amount.");
      return;
    }

    await addVendor({
      vendorName: vendorName.trim(),
      category,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      gstin: cleanGstin || null,
      quotedInr: quoted,
      advancePaidInr: advance,
      status: "booked",
    });
    setVendorName("");
    setContactName("");
    setContactPhone("");
    setGstin("");
    setShowAdd(false);
  };

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Vendor Network"
        id="host-h-vendors"
        sub="Manage production suppliers, GSTIN records, advances, and show-day settlements."
      >
        <Magnetic className="host-fy-primary" onClick={() => setShowAdd((v) => !v)}>
          <Plus size={16} aria-hidden="true" />
          {showAdd ? "Close Form" : "Add Vendor"}
        </Magnetic>
      </ViewHead>

      {/* 3-Card Bento Vendor Spend */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MotionCard as="article" lift className="host-fy-hero border-0 flex flex-col justify-between min-h-[132px]">
          <span className="text-[13px] font-medium text-[#d8f3e3]">Total Vendor Contracts</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] host-tabular">
            <CountUp value={totalQuoted} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[#b9e6cb]">
            {vendors.length} booked suppliers for show day
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[132px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Advances Paid</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--fy-text)] host-tabular">
            <CountUp value={totalAdvance} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            Booking deposits cleared
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[132px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Balance Due Post-Show</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--host-amber)] host-tabular">
            <CountUp value={balanceDue} prefix="₹" indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            Payable after load-out inspection
          </span>
        </MotionCard>
      </div>

      {/* Filter & Add Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter vendors by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={catFilter === "all"}
            onClick={() => setCatFilter("all")}
            className={cn(
              "h-9 rounded-lg border px-3 text-[12px] font-medium transition-colors",
              catFilter === "all"
                ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]",
            )}
          >
            All Vendors ({vendors.length})
          </button>
          {(Object.keys(CATEGORY_LABELS) as EventVendorDto["category"][]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={catFilter === cat}
                onClick={() => setCatFilter(cat)}
                className={cn(
                  "h-9 rounded-lg border px-3 text-[12px] font-medium transition-colors",
                  catFilter === cat
                    ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                    : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]",
                )}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAdd((s) => !s);
            setFormError(null);
          }}
          aria-expanded={showAdd}
          className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-display text-[13px] font-semibold"
        >
          <Plus size={14} strokeWidth={2.5} aria-hidden="true" />
          <span>Add Vendor</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={(e) => void handleAdd(e)}
          noValidate
          className="host-card rounded-xl p-4 sm:p-5 space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label
                htmlFor="vendor-name-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Business name
              </label>
              <input
                id="vendor-name-input"
                required
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                placeholder="Rohtas Gensets"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="vendor-category-select"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Category
              </label>
              <HostSelect
                id="vendor-category-select"
                size="sm"
                ariaLabel="Category"
                value={category}
                onChange={(val) =>
                  setCategory(val as EventVendorDto["category"])
                }
                options={(
                  Object.keys(CATEGORY_LABELS) as EventVendorDto["category"][]
                ).map((cat) => ({
                  value: cat,
                  label: CATEGORY_LABELS[cat],
                }))}
              />
            </div>
            <div>
              <label
                htmlFor="vendor-contact-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Contact person
              </label>
              <input
                id="vendor-contact-input"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Point of contact"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="vendor-phone-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Phone number
              </label>
              <input
                id="vendor-phone-input"
                required
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 98350 00000"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="vendor-gstin-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                GSTIN (optional)
              </label>
              <input
                id="vendor-gstin-input"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="10AAAAA0000A1Z5"
                maxLength={15}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="vendor-quoted-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Quoted amount (INR)
              </label>
              <input
                id="vendor-quoted-input"
                type="number"
                min={0}
                value={quotedInr}
                onChange={(e) => setQuotedInr(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="vendor-advance-input"
                className="block text-[11.5px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Advance paid (INR)
              </label>
              <input
                id="vendor-advance-input"
                type="number"
                min={0}
                value={advancePaidInr}
                onChange={(e) => setAdvancePaidInr(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <button
              type="submit"
              className="host-fy-primary h-10 rounded-full px-5 font-display text-[13px] font-semibold"
            >
              Save Vendor
            </button>
          </div>
          {formError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {formError}
            </p>
          )}
        </form>
      )}

      {/* Vendor Table */}
      <section aria-label="Vendor directory" className="host-card rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-5">
            <HostEmptyState
              icon={<Building2 size={18} />}
              title="No vendors in this category"
              description="Reset the category filter or add a supplier for this workstream."
              action={
                <div className="flex flex-wrap items-center gap-2">
                  {catFilter !== "all" && (
                    <button
                      type="button"
                      onClick={() => setCatFilter("all")}
                      className="h-9 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 text-[12px] font-medium text-[var(--host-text-primary)]"
                    >
                      Show all vendors
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowAdd(true)}
                    className="host-fy-primary h-9 rounded-full px-4 font-display text-[12.5px] font-semibold"
                  >
                    Add Vendor
                  </button>
                </div>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[11px] font-medium text-[var(--host-text-dim)]">
                  <th className="py-3 pl-5 pr-3">Supplier</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">POC &amp; GSTIN</th>
                  <th className="py-3 px-3 text-right">Quoted</th>
                  <th className="py-3 px-3 text-right">Advance</th>
                  <th className="py-3 px-3 text-right">Balance Due</th>
                  <th className="py-3 pl-3 pr-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--host-border-subtle)]">
                {filtered.map((v) => {
                  const due = Math.max(0, v.quotedInr - v.advancePaidInr);
                  const nextStatus =
                    STATUS_CYCLE[
                      (STATUS_CYCLE.indexOf(v.status) + 1) % STATUS_CYCLE.length
                    ]!;
                  const tone =
                    v.status === "settled"
                      ? "mint"
                      : v.status === "on_site"
                        ? "blue"
                        : "amber";

                  return (
                    <tr
                      key={v.id}
                      className="transition-colors hover:bg-[var(--host-bg-raised)]"
                    >
                      <td className="py-3.5 pl-5 pr-3 max-w-[240px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <Building2
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-[var(--host-mint)]"
                          />
                          <span className="truncate font-semibold text-[var(--host-text-primary)]">
                            {v.vendorName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-[var(--host-text-secondary)] whitespace-nowrap">
                        {CATEGORY_LABELS[v.category]}
                      </td>
                      <td className="py-3.5 px-3 min-w-[200px]">
                        <div className="text-[var(--host-text-primary)]">{v.contactName}</div>
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-[var(--host-text-dim)]">
                          <span className="inline-flex items-center gap-1">
                            <Phone size={10} aria-hidden="true" />
                            {v.contactPhone}
                          </span>
                          {v.gstin && <span>· {v.gstin}</span>}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[var(--host-text-primary)] host-tabular whitespace-nowrap">
                        {formatInr(v.quotedInr)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[var(--host-mint)] host-tabular whitespace-nowrap">
                        {formatInr(v.advancePaidInr)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[var(--host-amber)] host-tabular whitespace-nowrap">
                        {formatInr(due)}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateVendorStatus(v.id, nextStatus)}
                            title="Click to cycle vendor status"
                            aria-label={`${v.vendorName} status: ${v.status.replace("_", " ")}. Click to advance.`}
                          >
                            <HostStatusBadge tone={tone} className="capitalize">
                              {v.status.replace("_", " ")}
                            </HostStatusBadge>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingVendor(v);
                              setEditQuoted(String(v.quotedInr));
                              setEditAdvance(String(v.advancePaidInr));
                              setEditContact(v.contactName);
                              setEditPhone(v.contactPhone);
                              setEditError(null);
                            }}
                            aria-label={`Edit ${v.vendorName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                          >
                            <Pencil size={12} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteVendor(v.id)}
                            aria-label={`Delete ${v.vendorName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                          >
                            <Trash2 size={12} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <HostDialog
        open={Boolean(editingVendor)}
        onClose={() => setEditingVendor(null)}
        title={editingVendor ? `Edit ${editingVendor.vendorName}` : "Edit Vendor"}
        subtitle="Update contact details, quoted amount, or advance paid"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editingVendor) return;
            setEditError(null);
            const quoted = Math.max(0, Number(editQuoted || 0));
            const advance = Math.max(0, Number(editAdvance || 0));
            if (advance > quoted) {
              setEditError("Advance paid cannot exceed quoted amount.");
              return;
            }
            void updateVendor(editingVendor.id, {
              contactName: editContact.trim() || editingVendor.contactName,
              contactPhone: editPhone.trim() || editingVendor.contactPhone,
              quotedInr: quoted,
              advancePaidInr: advance,
            });
            setEditingVendor(null);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-vnd-contact" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Contact person
              </label>
              <input
                id="edit-vnd-contact"
                value={editContact}
                onChange={(e) => setEditContact(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label htmlFor="edit-vnd-phone" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Phone
              </label>
              <input
                id="edit-vnd-phone"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label htmlFor="edit-vnd-quoted" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Quoted (INR)
              </label>
              <input
                id="edit-vnd-quoted"
                type="number"
                min={0}
                value={editQuoted}
                onChange={(e) => setEditQuoted(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label htmlFor="edit-vnd-advance" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Advance paid (INR)
              </label>
              <input
                id="edit-vnd-advance"
                type="number"
                min={0}
                value={editAdvance}
                onChange={(e) => setEditAdvance(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
          </div>
          {editError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {editError}
            </p>
          )}
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditingVendor(null)}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold"
            >
              Save Changes
            </button>
          </div>
        </form>
      </HostDialog>
    </motion.div>
  );
}
