// src/firebase.ts
import { getApp, getApps, initializeApp } from "firebase/app";
import {
    browserLocalPersistence,
    getAuth,
    setPersistence,
    type Auth,
} from "firebase/auth";
import { getDatabase } from "firebase/database";
import { Platform } from "react-native";

// Your config (bucket fixed to appspot.com)
const firebaseConfig = {
  apiKey: "AIzaSyDIZ9aLJG5MU4kUbZWFEkMwnRdyYQ_0sds",
  authDomain: "eventorganizerapp-b56e6.firebaseapp.com",
  databaseURL: "https://eventorganizerapp-b56e6-default-rtdb.firebaseio.com",
  projectId: "eventorganizerapp-b56e6",
  storageBucket: "eventorganizerapp-b56e6.appspot.com",
  messagingSenderId: "367029829520",
  appId: "1:367029829520:web:b4646b978117a6a6487d15",
};

// Guard against re-init during Fast Refresh
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Realtime DB
export const db = getDatabase(app);

// Auth (no RN AsyncStorage persistence; web persists, native is in-memory)
let _auth: Auth = getAuth(app);
if (Platform.OS === "web") {
  void setPersistence(_auth, browserLocalPersistence);
}
export const auth = _auth;
