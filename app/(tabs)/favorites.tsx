import { onValue, ref, remove } from "firebase/database";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, View } from "react-native";
import EventCard from "../../src/components/EventCard";
import { auth, db } from "../../src/firebase";

export default function Favorites() {
  const user = auth.currentUser!;
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const favRef = ref(db, `users/${user.uid}/favorites`);
    const evRef = ref(db, "events");
    let all: Record<string, any> = {};

    const unsub1 = onValue(evRef, (snap) => {
      all = snap.val() || {};
      setEvents((prev) => prev.map((e) => ({ id: e.id, ...all[e.id] })));
    });

    const unsub2 = onValue(favRef, (snap) => {
      const favs = snap.val() || {};
      const ids = Object.keys(favs);
      const list = ids.filter((id) => all[id]).map((id) => ({ id, ...all[id] }));
      setEvents(list);
    });

    return () => { unsub1(); unsub2(); };
  }, []);

  const removeFavorite = (eventId: string) => {
    Alert.alert("Remove Favorite", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: async () => {
        await remove(ref(db, `users/${user.uid}/favorites/${eventId}`));
      } },
    ]);
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <EventCard
            event={item}
            isMine={item.createdBy === user.uid}
            isFavorite
            onToggleFavorite={() => removeFavorite(item.id)}
          />
        )}
      />
    </View>
  );
}
