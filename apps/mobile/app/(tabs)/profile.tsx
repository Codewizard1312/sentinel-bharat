import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Location from "expo-location";

export default function ProfileTab() {
  const [locStatus, setLocStatus] = useState("Not requested");
  const requestLoc = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocStatus(status);
  };
  return (
    <View style={styles.root}>
      <Text style={styles.title}>Profile & Location</Text>
      <Text style={styles.desc}>Foreground location permission: {locStatus}</Text>
      <Pressable style={styles.btn} onPress={() => void requestLoc()}>
        <Text style={styles.btnText}>Grant Foreground Location</Text>
      </Pressable>
      <Text style={styles.note}>Your precise coordinates are never published publicly.</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050a14", padding: 20 },
  title: { color: "#fff", fontSize: 20, fontWeight: "700" },
  desc: { color: "#94a3b8", fontSize: 13, marginTop: 8, marginBottom: 16 },
  btn: { backgroundColor: "#38bdf8", padding: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#050a14", fontWeight: "700" },
  note: { color: "#64748b", fontSize: 11, marginTop: 14 }
});