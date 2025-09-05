import React, { useState, useEffect } from "react";
import { Text, View, StyleSheet } from "react-native";

const TypewriterText = ({ text, speed = 100 }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(index));
      index++;
      if (index === text.length) {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <Text style={styles.typingText}>
      {displayedText}
      <Text style={styles.cursor}>|</Text>
    </Text>
  );
};

const styles = StyleSheet.create({
  typingText: {
    fontSize: 20,
    fontFamily: "monospace",
    color: "#fff",
  },
  cursor: {
    color: "#888",
  },
});

export default function App() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#000",
      }}
    >
      <TypewriterText text="Hello there, welcome to the app!" speed={80} />
    </View>
  );
}
