"use client";

import { useState } from "react";
import { RequestError } from "@/components/ui/request-error";
import { savedChangesLabel } from "@/lib/collection-state";
import { useDiscardChanges } from "@/hooks/use-discard-changes";
import { useUnsavedLinks } from "@/hooks/use-unsaved-links";
import { occasions, packaging, styles } from "./preference-options";
import Link from "next/link";
import { giftCollectionHref, preferredPackaging } from "@/lib/gift-preference-defaults";
import {
  useGiftPreferences,
  useUpdateGiftPreferences,
} from "@/hooks/use-gift-preferences";
import type { GiftPreferences } from "@/types/account-profile";
import { LogoDrawLoader } from "@/components/ui/logo-draw-loader";
import {
  ChoiceGroup,
  PreferenceCard,
  PreferenceSwitch,
} from "./preference-controls";



export function GiftPreferencesPage() {
  const query = useGiftPreferences();

  if (query.isPending) {
    return <LogoDrawLoader label="Loading gift preferences" />;
  }
  if (!query.data) return <RequestError title="We couldn’t load your gift preferences" retry={() => query.refetch()} pending={query.isFetching} />;
  return <>
    {query.isError ? <RequestError className="mb-5" title="We couldn’t refresh preferences" message="Your current edits are still here." retry={() => query.refetch()} pending={query.isFetching} /> : null}
    <PreferencesForm initial={query.data} />
  </>;
}

function PreferencesForm({ initial }: { initial: GiftPreferences }) {
  const [values, setValues] = useState<GiftPreferences>({ ...initial, packaging: preferredPackaging(initial.packaging) ?? "recycled-box" });
  const update = useUpdateGiftPreferences();
  const [saved, setSaved] = useState(values);
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  const confirmLeave = useDiscardChanges(dirty, "gift preference", update.isPending);
  useUnsavedLinks(dirty, confirmLeave);
  const set = <K extends keyof GiftPreferences>(
    key: K,
    value: GiftPreferences[K],
  ) => setValues((current) => ({ ...current, [key]: value }));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!update.isPending) update.mutate(values, { onSuccess: () => setSaved(values) });
      }}
    >
      <header>
        <h1 className="serif text-[34px] leading-none sm:text-[40px] sm:leading-[58px]">Gift preferences</h1>
        <p className="text-[15px] text-[var(--muted)]">
          Save the details that make future gifting faster—without limiting your
          choices.
        </p>
      </header>

      <fieldset disabled={update.isPending} className="mt-5 grid min-w-0 gap-5 xl:grid-cols-2">
        <div className="grid content-start gap-5">
          <PreferenceCard
            title="Occasions you gift for"
            description="Open a matching collection below. Your saved recipients provide dated reminders."
          >
            <div className="mb-3 flex flex-wrap gap-2">{values.occasions.map(occasion => <Link className="inline-flex min-h-11 items-center rounded-lg border border-[var(--line)] px-3 py-2 text-xs" href={giftCollectionHref(occasion, values.avoidPlasticExtras)} key={occasion}>Shop {occasion.replaceAll("-", " ")}</Link>)}</div>
            <ChoiceGroup
              choices={occasions}
              multiple
              selected={values.occasions}
              setSelected={(choice) => set("occasions", choice)}
            />
          </PreferenceCard>
          <PreferenceCard title="Preferred packaging">
            <ChoiceGroup
              choices={packaging}
              selected={[values.packaging]}
              setSelected={([choice]) => choice && set("packaging", choice)}
            />
            <div className="mt-5">
              <PreferenceSwitch
                label="Prefer plastic-free gifts"
                description="Applied to the collection links in your saved preferences."
                checked={values.avoidPlasticExtras}
                onChange={(choice) => set("avoidPlasticExtras", choice)}
              />
            </div>
          </PreferenceCard>
        </div>

        <div className="grid content-start gap-5">
          <PreferenceCard
            title="Message card style"
            description="Choose a default; you can change it per gift."
          >
            <ChoiceGroup
              choices={styles}
              selected={[values.cardStyle]}
              setSelected={([choice]) => choice && set("cardStyle", choice)}
            />
          </PreferenceCard>
          <PreferenceCard title="Reminders & recommendations">
            <div className="grid gap-5">
              <PreferenceSwitch
                label="Occasion reminders"
                description="Show an account notification in the 14 days before a saved occasion."
                checked={values.occasionReminders}
                onChange={(choice) => set("occasionReminders", choice)}
              />
              <PreferenceSwitch
                label="New collection updates"
                description="Show recent catalogue additions in account notifications."
                checked={values.newCollectionUpdates}
                onChange={(choice) => set("newCollectionUpdates", choice)}
              />
              <PreferenceSwitch
                label="Impact milestones"
                description="Show account notifications when contributions are verified."
                checked={values.impactMilestones}
                onChange={(choice) => set("impactMilestones", choice)}
              />
            </div>
          </PreferenceCard>
        </div>
      </fieldset>

      <footer className="mt-7 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        <p role="status" className="text-[13px] text-[var(--muted)]">
          {savedChangesLabel(dirty, update.isSuccess, update.isPending)}
        </p>
        <button
          type="submit"
          disabled={update.isPending}
          className="min-h-12 w-full rounded-xl bg-[var(--brand)] text-sm font-semibold text-white disabled:opacity-50 sm:h-11 sm:w-40 sm:min-h-0"
        >
          {update.isPending ? "Saving..." : "Save preferences"}
        </button>
      </footer>
      {update.error && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {update.error.message}
        </p>
      )}
    </form>
  );
}
