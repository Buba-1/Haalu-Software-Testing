import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";

export default function TestingTime() {
const now = new Date();

return (
  <View style={styles.container}>
    <Text style={styles.timeText}>{now.toLocaleTimeString()}</Text>
    <Text style={styles.timeText}>{now.getFullYear()}</Text>
    <Text style={styles.timeText}>{now.getMonth() + 1}</Text>
    <Text style={styles.timeText}>{now.getDate()}</Text>
    <Text style={styles.timeText}>{now.getHours()}</Text>
    <Text style={styles.timeText}>{now.getMinutes()}</Text>
    <Text style={styles.timeText}>{now.getSeconds()}</Text>
    <Text style={styles.timeText}>{now.toString().split(" ")[0]}</Text>
    <Text style={styles.timeText}>{now.toString().split("T")[0]}</Text>
    <Text style={styles.timeText}>{now.toString().split(" ")[1]}</Text>
    <Text style={styles.timeText}>{now.toString()}</Text>
    <Text style={styles.timeText}>{now.toDateString()}</Text>
  </View>
);
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    timeText: {
        fontSize: 24,
        fontWeight: "bold",
    },
});


