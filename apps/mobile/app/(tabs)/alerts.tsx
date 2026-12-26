import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Notifications from "expo-notifications";

export default function AlertsTab() {
  const [status, setStatus] = useState("Unknown");
  const request = async () => {
    const { status: s } = await Notifications.requestPermissionsAsync();
    setStatus(s);
  };
  return (
    <View style={styles.root}>
      <Text style={styles.title}>Alert Permissions</Text>
      <Text style={styles.desc}>Notification status: {status}. Note: OS Silent Mode / Do Not Disturb policies apply; iOS critical alerts require Apple entitlement.</Text>
      <Pressable style={styles.btn} onPress={() => void request()}>
        <Text style={styles.btnText}>Enable Push Notifications</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050a14", padding: 20 },
  title: { color: "#fff", fontSize: 20, fontWeight: "700" },
  desc: { color: "#94a3b8", fontSize: 13, marginTop: 8, marginBottom: 18, lineHeight: 20 },
  btn: { backgroundColor: "#f59e0b", padding: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#050a14", fontWeight: "700" }
});