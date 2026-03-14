import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "../components/AppButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { useAuthStore } from "../store/authStore";

export const OnboardingScreen = () => {
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Sri Lanka MVP</Text>
        <Text style={styles.title}>Kidney donation pre-screening, kept simple.</Text>
        <Text style={styles.copy}>
          This app helps donors, recipients, and coordinators organize the first
          matching step. Final decisions remain with hospitals, doctors, and legal
          authorities.
        </Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>What you can do here</Text>
        <Text style={styles.point}>Register as a donor or recipient.</Text>
        <Text style={styles.point}>Complete your medical profile.</Text>
        <Text style={styles.point}>Generate ranked pre-screening matches.</Text>
      </View>

      <AppButton onPress={completeOnboarding} title="Get Started" />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  hero: {
    gap: 12,
    borderRadius: 30,
    backgroundColor: "#15392E",
    padding: 28,
  },
  eyebrow: {
    color: "#A6C5B7",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  title: {
    color: "#F7F4EE",
    fontSize: 34,
    fontWeight: "700",
    lineHeight: 40,
  },
  copy: {
    color: "#D0E0D7",
    fontSize: 16,
    lineHeight: 24,
  },
  panel: {
    gap: 12,
    borderRadius: 24,
    backgroundColor: "#E7EEE8",
    padding: 22,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#18362D",
  },
  point: {
    fontSize: 15,
    lineHeight: 22,
    color: "#345046",
  },
});

