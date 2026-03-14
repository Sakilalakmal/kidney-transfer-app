import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { useAuthStore } from "../store/authStore";

export const SplashScreen = () => {
  const finishBootstrap = useAuthStore((state) => state.finishBootstrap);

  useEffect(() => {
    const timer = setTimeout(() => {
      finishBootstrap();
    }, 1200);

    return () => clearTimeout(timer);
  }, [finishBootstrap]);

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Kidney Donation Matching</Text>
      <Text style={styles.title}>Sri Lanka</Text>
      <Text style={styles.subtitle}>
        Pre-screening and coordination platform for donors and recipients.
      </Text>
      <ActivityIndicator color="#1F6B52" size="large" style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F5F7F4",
  },
  eyebrow: {
    fontSize: 16,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: "#5A6E63",
    marginBottom: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: "700",
    color: "#183A2D",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    color: "#334B40",
    maxWidth: 320,
  },
  loader: {
    marginTop: 24,
  },
});
