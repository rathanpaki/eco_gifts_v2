import { FormField } from "@/components/ui/form-field";
import type { FieldErrors } from "@/lib/form-errors";
import type { AddressValues } from "@/types/account-profile";

const fields = [
  { name: "label", label: "Address label", max: 40, autoComplete: "off" },
  { name: "fullName", label: "Recipient name", max: 100, autoComplete: "name" },
  { name: "line1", label: "Address line 1", max: 160, autoComplete: "address-line1", wide: true },
  { name: "line2", label: "Address line 2 (optional)", max: 160, autoComplete: "address-line2", wide: true },
  { name: "city", label: "City", max: 100, autoComplete: "address-level2" },
  { name: "region", label: "State / region (optional)", max: 80, autoComplete: "address-level1" },
  { name: "postalCode", label: "Postcode", max: 30, autoComplete: "postal-code" },
  { name: "country", label: "Country", max: 80, autoComplete: "country-name" },
  { name: "countryCode", label: "Country code", max: 2, autoComplete: "country" },
  { name: "phone", label: "Phone number", max: 24, autoComplete: "tel" },
] as const;

export function AddressEditorFields({ values, errors, onChange }: {
  values: AddressValues; errors: FieldErrors;
  onChange: (key: keyof AddressValues, value: string) => void;
}) {
  return <div className="mt-5 grid gap-4 sm:grid-cols-2">
    {fields.map(field => <FormField key={field.name} label={field.label} name={field.name}
      maxLength={field.max} autoComplete={field.autoComplete} required={!field.label.includes("optional")}
      type={field.name === "phone" ? "tel" : "text"} wide={"wide" in field}
      hint={field.name === "countryCode" ? "Two letters, for example GB." : undefined}
      value={String(values[field.name] ?? "")} error={errors[field.name]}
      onChange={event => onChange(field.name, field.name === "countryCode" ? event.target.value.toUpperCase() : event.target.value)} />)}
  </div>;
}
