import React from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { API_BASE_URL } from "../../src/lib/config";

export default function MapTab() {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>Live India Disaster Map</Text>
      <Text style={styles.desc}>Open the full interactive MapLibre geospatial radar with OpenFreeMap / OSM attribution.</Text>
      <Pressable style={styles.btn} onPress={() => void Linking.openURL(`${API_BASE_URL}/map`)}>
        <Text style={styles.btnText}>Open Interactive Map</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050a14", padding: 20, justifyContent: "center" },
  title: { color: "#fff", fontSize: 20, fontWeight: "700" },
  desc: { color: "#94a3b8", fontSize: 13, marginTop: 8, marginBottom: 18 },
  btn: { backgroundColor: "#38bdf8", padding: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#050a14", fontWeight: "700" }
});