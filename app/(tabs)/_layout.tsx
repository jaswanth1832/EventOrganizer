import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { signOut } from "firebase/auth";
import React from "react";
import { Pressable, Text } from "react-native";
import { auth } from "../../src/firebase";
import { theme } from "../../src/theme";

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="dashboard"
      screenOptions={{
        headerStyle: { backgroundColor: theme.bg },
        headerTitleStyle: { color: theme.text, fontSize: 18, fontWeight: "700" },
        headerTitleAlign: "center",
        headerRight: () => (
          <Pressable onPress={() => signOut(auth)} style={{ paddingRight: 12 }}>
            <Text style={{ color: theme.primary, fontWeight: "700" }}>Logout</Text>
          </Pressable>
        ),
        tabBarStyle: { backgroundColor: theme.bg, borderTopColor: theme.border, height: 70 },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.mutetext,
        tabBarLabelStyle: { fontSize: 12, marginBottom: 8 },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="my-events"
        options={{
          title: "My Events",
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favorites",
          tabBarIcon: ({ color, size }) => <Ionicons name="heart-outline" size={size} color={color} />,
        }}
      />

      {/* Hide template leftovers if they exist */}
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
