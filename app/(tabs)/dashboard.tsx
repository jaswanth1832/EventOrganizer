import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { onValue, ref, remove, set } from "firebase/database";
import React, { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import EventCard from "../../src/components/EventCard";
import { auth, db } from "../../src/firebase";
import { theme } from "../../src/theme";

export default function Dashboard() {
  const user = auth.currentUser!;
  const [events, setEvents] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<Record<string, true>>({});
  const router = useRouter();

  useEffect(() => {
    const ev = onValue(ref(db, "events"), (snap) => {
      const data = snap.val() || {};
      const list = Object.keys(data).map((id) => ({ id, ...data[id] }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setEvents(list);
    });
    const fav = onValue(ref(db, `users/${user.uid}/favorites`), (s) => setFavorites(s.val() || {}));
    return () => { ev(); fav(); };
  }, []);

  const toggleFavorite = async (id: string, isFav: boolean) => {
    if (isFav) await remove(ref(db, `users/${user.uid}/favorites/${id}`));
    else await set(ref(db, `users/${user.uid}/favorites/${id}`), true);
  };

  const deleteEvent = async (id: string) => {
    // (you still have a confirm dialog elsewhere—keeping it lean here)
    await remove(ref(db, `events/${id}`));
    await remove(ref(db, `userEvents/${user.uid}/${id}`));
  };

  const Empty = () => (
    <View style={{ paddingTop: 60, alignItems: "center" }}>
      <Ionicons name="calendar-clear-outline" size={56} color={theme.mutetext} />
      <Text style={{ color: theme.mutetext, marginTop: 10 }}>No events yet</Text>
      <Text style={{ color: theme.mutetext }}>Tap the + to create one</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <FlatList
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        data={events}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Empty />}
        renderItem={({ item }) => (
          <EventCard
            event={item}
            isMine={item.createdBy === user.uid}
            isFavorite={!!favorites[item.id]}
            onToggleFavorite={() => toggleFavorite(item.id, !!favorites[item.id])}
            onEdit={() => router.push({ pathname: "/event-form", params: { id: item.id } })}
            onDelete={() => deleteEvent(item.id)}
          />
        )}
      />
      {/* FAB */}
      <Pressable
        onPress={() => router.push("/event-form")}
        style={{
          position: "absolute", right: 20, bottom: 30, height: 60, width: 60, borderRadius: 30,
          justifyContent: "center", alignItems: "center",
          backgroundColor: theme.primary, shadowColor: "#000", shadowOpacity: 0.3,
          shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6
        }}
      >
        <Ionicons name="add" size={28} color="#001219" />
      </Pressable>
    </View>
  );
}
