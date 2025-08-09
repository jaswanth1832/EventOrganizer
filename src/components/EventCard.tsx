import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { theme } from "../theme";

export default function EventCard({ event, isMine, isFavorite, onEdit, onDelete, onToggleFavorite }: {
  event: any; isMine?: boolean; isFavorite?: boolean;
  onEdit?: () => void; onDelete?: () => void; onToggleFavorite?: () => void;
}) {
  return (
    <View style={{
      borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: theme.border,
      backgroundColor: theme.card, marginBottom: 14
    }}>
      <LinearGradient
        colors={[theme.accent, theme.primary]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={{ height: 4 }}
      />
      <View style={{ padding: 14, gap: 8 }}>
        <Text style={{ color: theme.text, fontSize: 18, fontWeight: "700" }}>{event.title}</Text>
        <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
          <Badge icon="calendar-outline" text={`${event.dateISO} • ${event.time}`} />
          <Badge icon="location-outline" text={event.location} />
          {event.createdBy && <Badge icon="person-circle-outline" text={isMine ? "You" : "By user"} />}
        </View>
        {event.description ? (
          <Text style={{ color: theme.mutetext, marginTop: 4 }}>{event.description}</Text>
        ) : null}

        <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
          {onToggleFavorite && (
            <RoundIcon onPress={onToggleFavorite} icon={isFavorite ? "heart" : "heart-outline"}
              tint={isFavorite ? theme.primary : theme.mutetext} />
          )}
          {isMine && onEdit && <RoundIcon onPress={onEdit} icon="create-outline" />}
          {isMine && onDelete && <RoundIcon onPress={onDelete} icon="trash-outline" tint={theme.danger} />}
        </View>
      </View>
    </View>
  );
}

function Badge({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={{
      flexDirection: "row", alignItems: "center", gap: 6,
      backgroundColor: "#0b1220", borderColor: theme.border, borderWidth: 1,
      paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999
    }}>
      <Ionicons name={icon} size={14} color={theme.mutetext} />
      <Text style={{ color: theme.mutetext, fontSize: 12 }}>{text}</Text>
    </View>
  );
}

function RoundIcon({ icon, onPress, tint = theme.text }: { icon: any; onPress?: () => void; tint?: string }) {
  return (
    <Pressable onPress={onPress} style={{
      height: 40, width: 40, borderRadius: 20, justifyContent: "center", alignItems: "center",
      backgroundColor: "#0b1220", borderWidth: 1, borderColor: theme.border
    }}>
      <Ionicons name={icon as any} size={20} color={tint} />
    </Pressable>
  );
}
