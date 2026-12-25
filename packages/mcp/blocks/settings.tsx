"use client";

// Experimental, so pin the exact Velkin version. @experimental-ok: vu-fieldset

import { useState } from "react";
import { VuAlert } from "@velkin/react/alert";
import { VuButton } from "@velkin/react/button";
import { VuCombobox } from "@velkin/react/combobox";
import { VuDialog } from "@velkin/react/dialog";
import { VuDivider } from "@velkin/react/divider";
import { VuFieldset } from "@velkin/react/fieldset";
import { VuForm } from "@velkin/react/form";
import { VuInput } from "@velkin/react/input";
import { VuSwitch } from "@velkin/react/switch";
import { notify } from "@velkin/ui/notification";
import "./settings.css";

export type Profile = { name: string; email: string; timeZone: string };
export type Alerts = { paid: boolean; overdue: boolean; summary: boolean };

const timeZones = [
  { value: "America/Los_Angeles", label: "Los Angeles (GMT−8)" },
  { value: "America/New_York", label: "New York (GMT−5)" },
  { value: "Europe/London", label: "London (GMT+0)" },
  { value: "Europe/Berlin", label: "Berlin (GMT+1)" },
  { value: "Asia/Kolkata", label: "Mumbai (GMT+5:30)" },
  { value: "Asia/Tokyo", label: "Tokyo (GMT+9)" },
  { value: "Australia/Sydney", label: "Sydney (GMT+11)" },
];

const alertTexts: Record<keyof Alerts, { label: string; hint: string }> = {
  paid: { label: "Payments", hint: "When a customer pays an invoice." },
  overdue: { label: "Overdue invoices", hint: "The day after an invoice was due." },
  summary: { label: "Weekly summary", hint: "Every Monday, with what came in and what is open." },
};

type SettingsProps = {
  profile: Profile;
  alerts: Alerts;
  /** These three reject when it does not work. */
  onSaveProfile: (profile: Profile) => Promise<void>;
  onAlertsChange: (alerts: Alerts) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
};

export function Settings(props: SettingsProps) {
  return (
    <div className="settings">
      <h1>Settings</h1>
      <ProfileSection {...props} />
      <VuDivider />
      <AlertsSection {...props} />
      <VuDivider />
      <DeleteSection {...props} />
    </div>
  );
}

/** Fields are saved together, with one button. */
function ProfileSection({ profile, onSaveProfile }: SettingsProps) {
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function save() {
    setSaving(true);
    setFailed(false);
    try {
      await onSaveProfile(draft);
      notify.success("Profile saved");
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <VuForm onVuSubmit={save}>
      <VuFieldset
        size="lg"
        legend="Profile"
        description="Your customers see this on every invoice."
      >
        {failed ? (
          <VuAlert
            color="danger"
            heading="Your profile was not saved"
            message="Your changes are still here. Try saving again in a moment."
          />
        ) : null}
        <VuInput
          label="Name"
          autocomplete="name"
          required
          requiredMessage="Enter your name"
          block
          value={draft.name}
          onVuChange={(event) => setDraft({ ...draft, name: String(event.detail.value) })}
        />
        <VuInput
          label="Email"
          type="email"
          autocomplete="email"
          hint="Replies to your invoices arrive here."
          required
          requiredMessage="Enter your email address"
          block
          value={draft.email}
          onVuChange={(event) => setDraft({ ...draft, email: String(event.detail.value) })}
        />
        <VuCombobox
          label="Time zone"
          hint="Decides when an invoice counts as overdue."
          options={timeZones}
          block
          value={draft.timeZone}
          onVuChange={(event) => setDraft({ ...draft, timeZone: String(event.detail.value) })}
        />
        <VuButton slot="actions" type="submit" color="primary" loading={saving}>
          Save Changes
        </VuButton>
      </VuFieldset>
    </VuForm>
  );
}

/** Switches apply at once, so there is no button. */
function AlertsSection({ alerts, onAlertsChange }: SettingsProps) {
  const [current, setCurrent] = useState(alerts);

  async function change(name: keyof Alerts, on: boolean) {
    const before = current;
    setCurrent({ ...before, [name]: on });
    try {
      await onAlertsChange({ ...before, [name]: on });
    } catch {
      setCurrent(before);
      notify.danger(`${alertTexts[name].label} could not be changed`);
    }
  }

  return (
    <VuFieldset size="lg" legend="Email alerts" description="Sent to you, never to your customers.">
      {(Object.keys(alertTexts) as Array<keyof Alerts>).map((name) => (
        <VuSwitch
          key={name}
          {...alertTexts[name]}
          checked={current[name]}
          onVuChange={(event) => change(name, event.detail.checked)}
        />
      ))}
    </VuFieldset>
  );
}

/** What cannot be undone comes last and asks first. */
function DeleteSection({ onDeleteAccount }: SettingsProps) {
  const [asking, setAsking] = useState(false);

  async function remove() {
    setAsking(false);
    try {
      await onDeleteAccount();
    } catch {
      notify.danger("Your account was not deleted");
    }
  }

  return (
    <VuFieldset
      size="lg"
      legend="Delete account"
      description="Removes all invoices, customers and products for your whole team. Download your invoices first: you may need them for your taxes."
    >
      <VuButton slot="actions" variant="soft" color="danger" onClick={() => setAsking(true)}>
        Delete Account
      </VuButton>
      <VuDialog alert open={asking} onVuClose={() => setAsking(false)}>
        <div slot="header">Delete this account?</div>
        <div slot="body">
          All invoices, customers and products are removed for your whole team. This cannot be
          undone.
        </div>
        <div slot="footer">
          <VuButton variant="ghost" color="primary" onClick={() => setAsking(false)}>
            Cancel
          </VuButton>
          <VuButton variant="ghost" color="danger" onClick={remove}>
            Delete
          </VuButton>
        </div>
      </VuDialog>
    </VuFieldset>
  );
}
