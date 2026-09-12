"use client";
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { apiMutation } from "./client-api";
import { clearOwnerDrafts } from "@/lib/clear-owner-drafts";

export async function deleteOwnAccount(input: { uid: string; email: string; password: string; google: boolean }) {
  const auth = await getFirebaseAuth();
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const credential = input.google ? await signInWithPopup(auth, provider)
      : await signInWithEmailAndPassword(auth, input.email, input.password);
    if (credential.user.uid !== input.uid) throw new Error("Choose the Google account you are currently signed in with.");
    const idToken = await credential.user.getIdToken(true);
    await apiMutation("/account", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, confirmation: "DELETE" }),
    });
    try {
      clearOwnerDrafts(input.uid);
    } catch { /* Browser storage may be unavailable; the account is already deleted. */ }
  } finally {
    await signOut(auth).catch(() => undefined);
  }
}
