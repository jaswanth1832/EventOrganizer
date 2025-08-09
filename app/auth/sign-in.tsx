import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import React, { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { auth } from "../../src/firebase";
import { theme as t } from "../../src/theme";

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!email.includes("@")) e.email = "Enter a valid email";
    if (password.length < 6) e.password = "Min 6 characters";
    return e;
  }, [email, password]);

  const canSubmit = Object.keys(errors).length === 0;

  const onSignIn = async () => {
    if (!canSubmit) return;
    await signInWithEmailAndPassword(auth, email.trim(), password);
    router.replace("/(tabs)/dashboard");
  };

  const onForgot = async () => {
    if (!email.includes("@")) return;
    try {
      await sendPasswordResetEmail(auth, email.trim());
      alert("Password reset email sent.");
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "Sign In",
          headerShown: true,
          headerStyle: { backgroundColor: t.bg },
          headerTitleStyle: { color: t.text },
          headerTintColor: t.primary,
        }}
      />
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ flex: 1, padding: 20, gap: 18, justifyContent: "center" }}>
          <Text style={{ color: t.text, fontSize: 28, fontWeight: "800" }}>Welcome back</Text>
          <Text style={{ color: t.mutetext }}>Sign in to manage and discover events.</Text>

          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="you@example.com"
            leftIcon="mail-outline"
            onBlur={() => setTouched(s => ({ ...s, email: true }))}
            error={touched.email ? errors.email : ""}
          />

          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPw}
            placeholder="••••••••"
            leftIcon="lock-closed-outline"
            rightIcon={showPw ? "eye-off-outline" : "eye-outline"}
            onRightIconPress={() => setShowPw(v => !v)}
            onBlur={() => setTouched(s => ({ ...s, password: true }))}
            error={touched.password ? errors.password : ""}
          />

          <Pressable onPress={onForgot} style={{ alignSelf: "flex-end" }}>
            <Text style={{ color: t.primary, fontWeight: "600" }}>Forgot password?</Text>
          </Pressable>

          <PrimaryButton title="Sign In" disabled={!canSubmit} onPress={onSignIn} />

          <Text style={{ color: t.mutetext, textAlign: "center" }}>
            New here?{" "}
            <Text style={{ color: t.primary, fontWeight: "700" }} onPress={() => router.push("/auth/sign-up")}>
              Create an account
            </Text>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

/* ---------- tiny UI helpers (same style as EventForm) ---------- */
function Field({
  label, error, leftIcon, rightIcon, onRightIconPress, style, ...props
}: any) {
  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? <Text style={{ color: t.text, fontWeight: "700" }}>{label}</Text> : null}
      <View style={{
        flexDirection: "row", alignItems: "center",
        borderWidth: 1, borderColor: error ? t.danger : t.border,
        backgroundColor: "#0b1220", borderRadius: 12,
        paddingHorizontal: 12, paddingVertical: 10, gap: 8
      }}>
        {leftIcon ? <Ionicons name={leftIcon} size={18} color={t.mutetext} /> : null}
        <TextInput
          {...props}
          placeholderTextColor={t.mutetext}
          style={{ color: t.text, flex: 1, paddingVertical: 2 }}
        />
        {rightIcon ? (
          <Pressable onPress={onRightIconPress}>
            <Ionicons name={rightIcon} size={20} color={t.mutetext} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={{ color: t.danger, fontSize: 12 }}>{error}</Text> : null}
    </View>
  );
}

function PrimaryButton({ title, disabled, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: disabled ? "#164e63" : t.primary,
        paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 2, opacity: disabled ? 0.7 : 1
      }}
    >
      <Text style={{ color: "#001219", fontWeight: "800", fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}
