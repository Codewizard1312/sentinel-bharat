import React, { useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import type { DisasterEvent } from "@sentinel/shared";
import { API_BASE_URL } from "../../src/lib/config";

export default function HomeScreen() {
  const [events, setEvents] = useState<DisasterEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/disasters?limit=20`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setEvents(json.events ?? []);
    } catch {
      setError("Offline or server unreachable. Emergency guides remain available offline.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  return (
    <ScrollView style={styles.root} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} tintColor="#38bdf8" />}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>Independent disaster monitor — NOT an official govt. warning service. Dial 112 in emergencies.</Text>
      </View>
      <Text style={styles.heading}>Sentinel Bharat</Text>
      <Text style={styles.sub}>Detect Early. Alert Instantly. Protect Lives.</Text>
      {error ? <Text style={styles.err}>{error}</Text> : null}
      {events.map((ev) => (
        <View key={ev.id} style={styles.card}>
          <Text style={styles.badge}>{ev.alertLevel.toUpperCase()} • {ev.verificationStatus.replaceAll("_", " ")}</Text>
          <Text style={styles.title}>{ev.title}</Text>
          <Text style={styles.meta}>{ev.state ?? "India Region"} • {ev.primarySource.sourceName}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050a14", padding: 16 },
  banner: { backgroundColor: "rgba(245,158,11,0.12)", borderColor: "rgba(245,158,11,0.3)", borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 14 },
  bannerText: { color: "#fcd34d", fontSize: 11, lineHeight: 15 },
  heading: { color: "#f8fafc", fontSize: 26, fontWeight: "800" },
  sub: { color: "#38bdf8", fontSize: 13, marginBottom: 16 },
  err: { color: "#fca5a5", backgroundColor: "rgba(239,68,68,0.12)", padding: 12, borderRadius: 10, marginBottom: 12, fontSize: 12 },
  card: { backgroundColor: "#0b1426", borderColor: "#1e293b", borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  badge: { color: "#fbbf24", fontSize: 10, fontWeight: "700", marginBottom: 4 },
  title: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  meta: { color: "#94a3b8", fontSize: 11, marginTop: 4 }
});