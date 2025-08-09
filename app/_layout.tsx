import { Stack, useRouter, useSegments } from "expo-router";
import React, { useEffect } from "react";
import { AuthProvider, useAuth } from "../src/auth/AuthContext";

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const segments = useSegments(); // e.g., ["auth", "sign-in"] or ["(tabs)", "dashboard"]
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    // Your folder is "auth" (no parentheses), so check for "auth"
    const inAuthGroup = segments[0] === "auth";

    if (!user && !inAuthGroup) {
      router.replace("/auth/sign-in");            // <- no parentheses
    } else if (user && inAuthGroup) {
      router.replace("/(tabs)/dashboard");        // tabs is a group, keep parentheses
    }
  }, [loading, user, segments]);

  if (loading) return null;
  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthGate>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthGate>
    </AuthProvider>
  );
}
