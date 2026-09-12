"use client";

import { type FormEvent, useState } from "react";
import { ModalPortal } from "@/components/ui/modal-portal";
import { useDiscardChanges } from "@/hooks/use-discard-changes";
import { useFormValidation } from "@/hooks/use-form-validation";
import { addressInputSchema } from "@/lib/schemas/profile-input.schema";
import type { AccountAddress, AddressValues } from "@/types/account-profile";
import { AddressEditorFields } from "./address-editor-fields";

const emptyAddress: AddressValues = {
  label: "Home", fullName: "", line1: "", line2: "", city: "", region: "",
  postalCode: "", country: "United Kingdom", countryCode: "GB", phone: "", primary: false,
};

type Props = {
  address?: AccountAddress;
  error?: string;
  onCancel: () => void;
  onSave: (values: AddressValues) => void;
  pending: boolean;
};

export function AddressEditor(props: Props) {
  const [initial] = useState(() => props.address ? fromAddress(props.address) : emptyAddress);
  const [values, setValues] = useState<AddressValues>(initial);
  const validation = useFormValidation();
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const confirmLeave = useDiscardChanges(dirty, "address", props.pending);
  const cancel = () => { void confirmLeave(props.onCancel); };
  const set = (key: keyof AddressValues, value: string | boolean) => {
    validation.clear(key);
    setValues(current => ({ ...current, [key]: value }));
  };
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (props.pending) return;
    const data = validation.validate(addressInputSchema, values, event.currentTarget);
    if (data) props.onSave(data);
  }

  return (
    <ModalPortal onClose={cancel} pending={props.pending}>
      <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/50 p-4">
        <form onSubmit={submit} noValidate className="glass-panel my-6 w-full max-w-[720px] rounded-3xl p-6"
          role="dialog" aria-modal="true" aria-labelledby="address-editor-title">
          <h2 id="address-editor-title" className="serif text-[28px]">
            {props.address ? "Edit saved address" : "Add new address"}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Save delivery details to use again at checkout. Optional fields are marked.</p>
          <fieldset disabled={props.pending}>
            <AddressEditorFields values={values} errors={validation.errors} onChange={set} />
            <label className="mt-5 flex min-h-11 items-center gap-3 text-sm font-medium">
              <input type="checkbox" checked={values.primary} onChange={event => set("primary", event.target.checked)} className="size-4 accent-[var(--brand)]" />
              Use as my primary delivery address
            </label>
          </fieldset>
          {props.error ? <p className="mt-3 text-sm text-red-700" role="alert">{props.error}</p> : null}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={cancel} disabled={props.pending} className="h-11 rounded-xl border border-[var(--line)] px-5 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={props.pending} className="premium-action h-11 rounded-xl bg-[var(--brand)] px-6 text-sm font-semibold text-white disabled:opacity-50">{props.pending ? "Saving..." : "Save address"}</button>
          </div>
        </form>
      </div>
    </ModalPortal>
  );
}

function fromAddress(address: AccountAddress): AddressValues {
  return {
    label: address.label, fullName: address.fullName, line1: address.line1,
    line2: address.line2 ?? "", city: address.city, region: address.region ?? "",
    postalCode: address.postalCode, country: address.country, countryCode: address.countryCode,
    phone: address.phone ?? "", primary: address.primary,
  };
}
