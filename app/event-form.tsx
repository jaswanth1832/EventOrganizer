import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { child, get, push, ref, set, update } from "firebase/database";
import React, { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { auth, db } from "../src/firebase";
import { theme as t } from "../src/theme"; // Fallback if you didn't add theme.ts: replace `t.` with hardcoded colors

export default function EventForm() {
  const user = auth.currentUser!;
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [dateISO, setDateISO] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (editing && id) {
      get(child(ref(db), `events/${id}`)).then((snap) => {
        const ev = snap.val();
        if (ev) {
          setTitle(ev.title ?? "");
          setDateISO(ev.dateISO ?? "");
          setTime(ev.time ?? "");
          setLocation(ev.location ?? "");
          setDescription(ev.description ?? "");
        }
      });
    }
  }, [editing, id]);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "Title is required";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) e.dateISO = "Use YYYY-MM-DD";
    if (!/^\d{2}:\d{2}$/.test(time)) e.time = "Use HH:MM (24h)";
    if (!location.trim()) e.location = "Location is required";
    return e;
  }, [title, dateISO, time, location]);

  const canSave = Object.keys(errors).length === 0;

  const onSave = async () => {
    if (!canSave) return; // extra guard
    try {
      if (editing && id) {
        await update(ref(db, `events/${id}`), { title, dateISO, time, location, description });
      } else {
        const newRef = push(ref(db, "events"));
        await set(newRef, {
          title,
          dateISO,
          time,
          location,
          description,
          createdBy: user.uid,
          createdAt: Date.now(),
        });
        await set(ref(db, `userEvents/${user.uid}/${newRef.key}`), true);
      }
      router.back();
    } catch (e: any) {
      // You can swap for a toast if you have one
      console.warn("Save failed:", e?.message);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: editing ? "Edit Event" : "Create Event",
          headerStyle: { backgroundColor: t.bg },
          headerTitleStyle: { color: t.text },
          headerTintColor: t.primary,
        }}
      />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
          <Field
            label="Title"
            value={title}
            onChangeText={setTitle}
            onBlur={() => setTouched((s) => ({ ...s, title: true }))}
            error={touched.title ? errors.title : ""}
            placeholder="e.g., Tech Meetup"
          />
          <Row>
            <Field
              label="Date"
              value={dateISO}
              onChangeText={setDateISO}
              onBlur={() => setTouched((s) => ({ ...s, dateISO: true }))}
              error={touched.dateISO ? errors.dateISO : ""}
              placeholder="YYYY-MM-DD"
              style={{ flex: 1 }}
              leftIcon="calendar-outline"
            />
            <View style={{ width: 12 }} />
            <Field
              label="Time"
              value={time}
              onChangeText={setTime}
              onBlur={() => setTouched((s) => ({ ...s, time: true }))}
              error={touched.time ? errors.time : ""}
              placeholder="HH:MM"
              style={{ width: 130 }}
              leftIcon="time-outline"
            />
          </Row>
          <Field
            label="Location"
            value={location}
            onChangeText={setLocation}
            onBlur={() => setTouched((s) => ({ ...s, location: true }))}
            error={touched.location ? errors.location : ""}
            placeholder="e.g., Downtown Library"
            leftIcon="location-outline"
          />
          <Field
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Add agenda, speakers, or notes…"
            multiline
            numberOfLines={4}
          />

          <Pressable
            onPress={onSave}
            disabled={!canSave}
            style={{
              backgroundColor: canSave ? t.primary : "#164e63",
              paddingVertical: 14,
              borderRadius: 12,
              alignItems: "center",
              marginTop: 4,
              opacity: canSave ? 1 : 0.6,
            }}
          >
            <Text style={{ color: "#001219", fontWeight: "800", fontSize: 16 }}>
              {editing ? "Update Event" : "Create Event"}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

/* ---------- tiny UI helpers ---------- */

function Field({
  label,
  error,
  leftIcon,
  style,
  ...props
}: any) {
  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? <Text style={{ color: t.text, fontWeight: "700" }}>{label}</Text> : null}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderColor: error ? t.danger : t.border,
          backgroundColor: "#0b1220",
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 10,
          gap: 8,
        }}
      >
        {leftIcon ? <Ionicons name={leftIcon} size={18} color={t.mutetext} /> : null}
        <TextInput
          {...props}
          placeholderTextColor={t.mutetext}
          style={{ color: t.text, flex: 1, paddingVertical: 2 }}
        />
      </View>
      {error ? <Text style={{ color: t.danger, fontSize: 12 }}>{error}</Text> : null}
    </View>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: "row", alignItems: "flex-start" }}>{children}</View>;
}
