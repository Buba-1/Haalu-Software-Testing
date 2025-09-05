import React from "react";
import { View, Text, StyleSheet } from "react-native"; // ✅ Fixed import

export default function Logopage() {
  return (
    <View style={styles.container}>
      <Text style={styles.haalu}>haalu AI</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // ✅ Capital 'S' in StyleSheet
  container: {
    flex: 1,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },

  haalu: {
    color: "black",
    fontSize: 50,
    fontWeight:300
  },
});
