"use client";

import { useId, useState } from "react";
import { Send } from "lucide-react";
import { HostButton, HostSelect } from "@tick8s/ui";
import {
  PREBUILT_DEPARTMENTS,
  type CanonicalDepartmentSlug,
} from "@tick8s/types";
import { usePortalStore } from "../../lib/portal-store";
import { BentoModal, FieldGroup } from "../ui/Primitives";

const PING_CATEGORIES = [
  "General Help",
  "Medical / First Aid",
  "Crowd / Gate Support",
  "Power / Sound Issue",
  "Supplies Needed",
  "Safety / Permit Issue",
] as const;

export function CrossDeptPingButton({
  fromDeptSlug,
  label = "Ask a Team",
  compactOnMobile = false,
}: {
  fromDeptSlug: CanonicalDepartmentSlug;
  label?: string;
  compactOnMobile?: boolean;
}) {
  const { sendCrossDeptPing } = usePortalStore();
  const [open, setOpen] = useState(false);
  const [toDeptSlug, setToDeptSlug] = useState<CanonicalDepartmentSlug>(
    fromDeptSlug === "security" ? "medical" : "security",
  );
  const [category, setCategory] = useState<string>(PING_CATEGORIES[0]);
  const [priority, setPriority] = useState<"normal" | "urgent" | "critical">(
    "urgent",
  );
  const [zoneLabel, setZoneLabel] = useState("Gate 1");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const formId = useId();
  const targetOptions = PREBUILT_DEPARTMENTS.filter(
    (d) => d.slug !== fromDeptSlug,
  ).map((d) => ({ value: d.slug, label: d.name }));

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      setErrorMsg("Enter both a clear ping title and location context.");
      return;
    }
    setErrorMsg(null);
    sendCrossDeptPing({
      fromDeptSlug,
      toDeptSlug,
      category,
      priority,
      zoneLabel: zoneLabel.trim() || "Main Ground",
      title: title.trim(),
      summary: summary.trim(),
    });
    const destName =
      PREBUILT_DEPARTMENTS.find((d) => d.slug === toDeptSlug)?.name ?? toDeptSlug;
    setFeedback(`Dispatched ${priority.toUpperCase()} ping to ${destName}.`);
    setTitle("");
    setSummary("");
    window.setTimeout(() => {
      setOpen(false);
      setFeedback(null);
    }, 900);
  }

  return (
    <>
      <HostButton
        variant="secondary"
        aria-label={label}
        className={
          compactOnMobile
            ? "min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5"
            : "min-h-[44px]"
        }
        onClick={() => setOpen(true)}
      >
        <Send className="h-4 w-4 text-[var(--host-mint)]" aria-hidden="true" />
        <span className={compactOnMobile ? "hidden sm:inline" : undefined}>
          {label}
        </span>
      </HostButton>

      <BentoModal
        open={open}
        title="Ask Another Team for Help"
        onClose={() => setOpen(false)}
      >
        <form onSubmit={handleSend} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-to`} label="Which Team?">
              <HostSelect
                id={`${formId}-to`}
                value={toDeptSlug}
                onChange={(val) => setToDeptSlug(val as CanonicalDepartmentSlug)}
                options={targetOptions}
              />
            </FieldGroup>

            <FieldGroup htmlFor={`${formId}-cat`} label="Type of Help">
              <HostSelect
                id={`${formId}-cat`}
                value={category}
                onChange={setCategory}
                options={PING_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
            </FieldGroup>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-prio`} label="How Urgent?">
              <HostSelect
                id={`${formId}-prio`}
                value={priority}
                onChange={(val) =>
                  setPriority(val as "normal" | "urgent" | "critical")
                }
                options={[
                  { value: "normal", label: "Normal" },
                  { value: "urgent", label: "Urgent (Within 5 mins)" },
                  { value: "critical", label: "Emergency (Right Now)" },
                ]}
              />
            </FieldGroup>

            <FieldGroup htmlFor={`${formId}-zone`} label="Where Is Help Needed?">
              <input
                id={`${formId}-zone`}
                type="text"
                value={zoneLabel}
                onChange={(e) => setZoneLabel(e.target.value)}
                placeholder="e.g. Gate 2 Entrance"
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm text-[var(--host-text-primary)]"
              />
            </FieldGroup>
          </div>

          <FieldGroup htmlFor={`${formId}-title`} label="Short Title">
            <input
              id={`${formId}-title`}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Need ambulance near Gate 2"
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm text-[var(--host-text-primary)]"
            />
          </FieldGroup>

          <FieldGroup htmlFor={`${formId}-summary`} label="Details & Instructions">
            <textarea
              id={`${formId}-summary`}
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Tell the team how many people or what items are needed..."
              className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3 text-sm text-[var(--host-text-primary)]"
            />
          </FieldGroup>

          {errorMsg ? (
            <p className="text-xs font-medium text-[var(--host-crimson-text)]">
              {errorMsg}
            </p>
          ) : null}

          {feedback ? (
            <p className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3 py-2 text-xs font-semibold text-[var(--host-mint)]">
              {feedback}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 pt-1">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Send Request</span>
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </>
  );
}
