// src/store.js
// Baca & simpan data user (trades, theme, dll) dalam satu dokumen
// Firestore: users/{uid}. Dipakai oleh App.jsx.

import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export async function loadUserData(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  if (snap.exists()) {
    const data = snap.data();
    return {
      emailjs: data.emailjs || null,
      trades: data.trades || [],
      theme: data.theme || "light",
    };
  }
  return { trades: [], theme: "light", emailjs: null };
}

export async function saveUserData(uid, partial) {
  await setDoc(doc(db, "users", uid), partial, { merge: true });
}
