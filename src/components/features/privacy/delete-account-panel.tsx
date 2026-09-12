"use client";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCurrentSession } from "@/hooks/use-current-session";
import { readableAuthError } from "@/hooks/use-auth-action";
import { deleteOwnAccount } from "@/services/account-deletion.service";

export function DeleteAccountPanel() {
  const session = useCurrentSession();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  const deleting = useRef(false);
  const [error, setError] = useState("");
  async function remove(google: boolean) {
    const user = session.data;
    if (!user || confirmation !== "DELETE" || deleting.current) return;
    deleting.current = true;
    setPending(true); setError("");
    try {
      await deleteOwnAccount({ uid: user.uid, email: user.email ?? "", password, google });
      client.clear();
      toast.success("Your account has been deleted", { description: "Your saved profile and sign-in access have been removed." });
      window.location.replace("/sign-in?accountDeleted=true");
    } catch (reason) {
      setError(readableAuthError(reason));
      setPending(false);
    } finally { setPassword(""); deleting.current = false; }
  }
  function submit(event: FormEvent) { event.preventDefault(); void remove(false); }
  if (session.data?.role === "ADMIN") return null;
  if (!session.data) return <Link href="/sign-in?next=/account/privacy" className="premium-secondary min-h-11 rounded-xl px-4 py-3 text-sm">Sign in to manage or delete your account</Link>;
  return <div className="rounded-xl border border-red-200 bg-red-50/40 p-4">
    <h3 className="text-sm font-semibold">Delete my account</h3>
    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Delete your account yourself. No administrator approval is needed.</p>
    {!open ? <button type="button" className="premium-action mt-3 rounded-xl border border-red-300 px-4 py-3 text-sm font-semibold text-red-800" onClick={() => setOpen(true)}>Delete account</button> :
      <form onSubmit={submit} className="mt-4"><fieldset disabled={pending} className="grid min-w-0 gap-4">
        <p className="text-sm leading-6">This permanently removes your login, profile, addresses, saved cards, gift profiles, wishlist, reviews and unused rewards. It cannot be undone.</p>
        <p className="text-xs leading-5 text-[var(--muted)]">Existing orders are not cancelled. Order/impact records remain for fulfilment and records. Active orders keep delivery contact details and artwork; already completed orders have their contact details removed. Download your data first if you need a copy.</p>
        <label className="grid gap-2 text-sm">Type DELETE to confirm
          <input required autoComplete="off" value={confirmation} onChange={event => setConfirmation(event.target.value)} className="rounded-lg border border-[var(--line)] bg-white px-3 py-2" />
        </label>
        <label className="grid gap-2 text-sm">Your password
          <input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="rounded-lg border border-[var(--line)] bg-white px-3 py-2" />
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending || !password || confirmation !== "DELETE"} className="rounded-xl bg-red-800 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Deleting account..." : "Confirm and delete"}</button>
          <button type="button" disabled={pending || confirmation !== "DELETE"} onClick={() => void remove(true)} className="rounded-xl border border-[var(--line)] px-4 py-3 text-sm disabled:opacity-50">Confirm with Google</button>
          <button type="button" disabled={pending} onClick={() => { setOpen(false); setPassword(""); setConfirmation(""); setError(""); }} className="rounded-xl px-4 py-3 text-sm">Keep my account</button>
        </div>
        {error ? <p role="alert" className="text-sm text-red-800">{error}</p> : null}
      </fieldset></form>}
  </div>;
}
