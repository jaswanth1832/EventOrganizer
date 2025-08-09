import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import React, { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { auth, db } from "../../src/firebase";
import { theme as t } from "../../src/theme";

export default function SignUp() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!email.includes("@")) e.email = "Enter a valid email";
    if (pw.length < 6) e.pw = "Min 6 characters";
    if (confirm !== pw) e.confirm = "Passwords do not match";
    return e;
  }, [email, pw, confirm]);

  const canSubmit = Object.keys(errors).length === 0;

  const onSignUp = async () => {
    if (!canSubmit) return;
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pw);
    await set(ref(db, `users/${cred.user.uid}`), { email: cred.user.email });
    router.replace("/(tabs)/dashboard");
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "Create Account",
          headerShown: true,
          headerStyle: { backgroundColor: t.bg },
          headerTitleStyle: { color: t.text },
          headerTintColor: t.primary,
        }}
      />
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ flex: 1, padding: 20, gap: 18, justifyContent: "center" }}>
          <Text style={{ color: t.text, fontSize: 28, fontWeight: "800" }}>Join Event Organizer</Text>
          <Text style={{ color: t.mutetext }}>Create your account to host and save events.</Text>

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
            value={pw}
            onChangeText={setPw}
            secureTextEntry={!showPw}
            placeholder="••••••••"
            leftIcon="lock-closed-outline"
            rightIcon={showPw ? "eye-off-outline" : "eye-outline"}
            onRightIconPress={() => setShowPw(v => !v)}
            onBlur={() => setTouched(s => ({ ...s, pw: true }))}
            error={touched.pw ? errors.pw : ""}
          />

          <Field
            label="Confirm Password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry={!showConfirm}
            placeholder="••••••••"
            leftIcon="shield-checkmark-outline"
            rightIcon={showConfirm ? "eye-off-outline" : "eye-outline"}
            onRightIconPress={() => setShowConfirm(v => !v)}
            onBlur={() => setTouched(s => ({ ...s, confirm: true }))}
            error={touched.confirm ? errors.confirm : ""}
          />

          <PrimaryButton title="Create Account" disabled={!canSubmit} onPress={onSignUp} />

          <Text style={{ color: t.mutetext, textAlign: "center" }}>
            Already have an account?{" "}
            <Text style={{ color: t.primary, fontWeight: "700" }} onPress={() => router.push("/auth/sign-in")}>
              Sign in
            </Text>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

/* ---- same small helpers as sign-in ---- */
function Field({ label, error, leftIcon, rightIcon, onRightIconPress, style, ...props }: any) {
  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? <Text style={{ color: t.text, fontWeight: "700" }}>{label}</Text> : null}
      <View style={{
        flexDirection: "row", alignItems: "center",
        borderWidth: 1, borderColor: error ? t.danger : t.border,
        backgroundColor: "#0b1220", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 8
      }}>
        {leftIcon ? <Ionicons name={leftIcon} size={18} color={t.mutetext} /> : null}
        <TextInput {...props} placeholderTextColor={t.mutetext} style={{ color: t.text, flex: 1, paddingVertical: 2 }} />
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
