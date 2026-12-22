"use client";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { firebaseApp, firestore } from "@/lib/firebase";

export const firebaseAuth = getAuth(firebaseApp);

export async function signInAdmin(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return credential.user;
}

export function signOutAdmin(): Promise<void> {
  return signOut(firebaseAuth);
}

// The allow-list lives in Firestore (admins/{uid}) and is enforced by
// firestore.rules. This check only decides what the dashboard displays.
export async function isAuthorisedAdmin(user: User): Promise<boolean> {
  if (user.email?.toLowerCase() !== "greencentrewebsite@gmail.com") return false;
  const snapshot = await getDoc(doc(firestore, "admins", user.uid));
  return snapshot.exists();
}
