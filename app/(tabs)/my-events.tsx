import { useRouter } from "expo-router";
import { onValue, ref, remove } from "firebase/database";
import React, { useEffect, useState } from "react";
import { Alert, Button, FlatList, View } from "react-native";
import EventCard from "../../src/components/EventCard";
import { auth, db } from "../../src/firebase";

export default function MyEvents() {
  const user = auth.currentUser!;
  const [events, setEvents] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const evRef = ref(db, "events");
    const ueRef = ref(db, `userEvents/${user.uid}`);
    let all: Record<string, any> = {};

    const unsub1 = onValue(evRef, (snap) => {
      all = snap.val() || {};
      setEvents((prev) => prev.map((e) => ({ id: e.id, ...all[e.id] })));
    });

    const unsub2 = onValue(ueRef, (snap) => {
      const ids = Object.keys(snap.val() || {});
      const list = ids.filter((id) => all[id]).map((id) => ({ id, ...all[id] }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setEvents(list);
    });

    return () => { unsub1(); unsub2(); };
  }, []);

  const deleteEvent = (eventId: string) => {
    Alert.alert("Delete Event", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        await remove(ref(db, `events/${eventId}`));
        await remove(ref(db, `userEvents/${user.uid}/${eventId}`));
      } },
    ]);
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Button title="Create Event" onPress={() => router.push("/event-form")} />
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <EventCard
            event={item}
            isMine
            onEdit={() => router.push({ pathname: "/event-form", params: { id: item.id } })}
            onDelete={() => deleteEvent(item.id)}
          />
        )}
      />
    </View>
  );
}
