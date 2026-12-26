import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { VERIFIED_EMERGENCY_CONTACTS } from "@sentinel/shared";

export default function EmergencyTab() {
  return (
    <ScrollView style={styles.root}>
      <Text style={styles.warn}>Tapping Dial opens your phone dialler — Sentinel Bharat never auto-dials emergency services.</Text>
      {VERIFIED_EMERGENCY_CONTACTS.slice(0, 10).map((c) => (
        <View key={c.id} style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.num}>{c.number}</Text>
            <Text style={styles.name}>{c.name}</Text>
            <Text style={styles.desc}>{c.description}</Text>
          </View>
          <Pressable style={styles.dial} onPress={() => void Linking.openURL(`tel:${c.number}`)}>
            <Text style={styles.dialTxt}>Dial</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050a14", padding: 16 },
  warn: { color: "#fca5a5", fontSize: 12, marginBottom: 12 },
  card: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#0b1426", borderColor: "#1e293b", borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  num: { color: "#38bdf8", fontSize: 18, fontWeight: "800" },
  name: { color: "#fff", fontSize: 13, fontWeight: "600", marginTop: 2 },
  desc: { color: "#94a3b8", fontSize: 11, marginTop: 2 },
  dial: { backgroundColor: "#059669", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  dialTxt: { color: "#fff", fontWeight: "700", fontSize: 12 }
});