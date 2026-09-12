import { Circle } from "lucide-react";
import type { AccountAddress } from "@/types/account-profile";

export function AddressCard(props: {
  address: AccountAddress;
  pending?: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { address } = props;
  return (
    <article
      className={`min-h-[168px] rounded-2xl border p-[18px] ${
        address.primary
          ? "border-[1.5px] border-[var(--brand)] bg-[#eef4ee]"
          : "border-[var(--line)] bg-[var(--page)]"
      }`}
    >
      <div className="flex h-[26px] items-center">
        <h3 className="min-w-0 flex-1 text-sm font-semibold">
          {address.label}
        </h3>
        {address.primary && (
          <span className="flex items-center gap-2 rounded-full bg-[var(--subtle)] px-3 py-2 text-xs font-semibold text-[#616861]">
            <Circle aria-hidden="true" fill="currentColor" size={8} /> Primary
          </span>
        )}
      </div>
      <address className="mt-2.5 text-xs not-italic leading-[1.45] text-[#616861]">
        {address.fullName}
        <br />
        {address.line1}
        <br />
        {address.line2 && (
          <>
            {address.line2}
            <br />
          </>
        )}
        {address.city} · {address.postalCode}
        <br />
        {address.country}
      </address>
      <div className="mt-2 flex gap-[18px] text-[11px] font-semibold">
        <button
          type="button"
          onClick={props.onEdit}
          aria-label={`Edit ${address.label} address`} disabled={props.pending}
          className="min-h-11 px-2 text-[var(--brand)]"
        >
          Edit address
        </button>
        <button
          type="button"
          onClick={props.onRemove}
          aria-label={`Remove ${address.label} address`} disabled={props.pending}
          className="min-h-11 px-2 text-[#9d443e]"
        >
          Remove address
        </button>
      </div>
    </article>
  );
}
