import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuthStore } from "../store/authStore";
import type { MatchItem } from "../types/api";
import { DashboardScreen } from "../screens/DashboardScreen";
import { DonorProfileScreen } from "../screens/DonorProfileScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { MatchDetailsScreen } from "../screens/MatchDetailsScreen";
import { MatchesScreen } from "../screens/MatchesScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { RecipientProfileScreen } from "../screens/RecipientProfileScreen";
import { RegisterScreen } from "../screens/RegisterScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { SplashScreen } from "../screens/SplashScreen";

export type AuthScreen = "Login" | "Register";
export type AppScreen =
  | "Dashboard"
  | "DonorProfile"
  | "RecipientProfile"
  | "Matches"
  | "MatchDetails"
  | "Settings";

export const AppNavigator = () => {
  const bootstrapped = useAuthStore((state) => state.bootstrapped);
  const hasCompletedOnboarding = useAuthStore((state) => state.hasCompletedOnboarding);
  const user = useAuthStore((state) => state.user);
  const [authScreen, setAuthScreen] = useState<AuthScreen>("Login");
  const [appScreen, setAppScreen] = useState<AppScreen>("Dashboard");
  const [selectedMatch, setSelectedMatch] = useState<MatchItem | null>(null);

  useEffect(() => {
    if (!user) {
      setAuthScreen("Login");
      setSelectedMatch(null);
      return;
    }

    setAppScreen("Dashboard");
    setSelectedMatch(null);
  }, [user]);

  const titleByScreen: Record<Exclude<AppScreen, "Dashboard">, string> = {
    DonorProfile: "Donor Profile",
    RecipientProfile: "Recipient Profile",
    Matches: "Matches",
    MatchDetails: "Match Details",
    Settings: "Settings",
  };

  const renderAuthenticatedScreen = () => {
    switch (appScreen) {
      case "DonorProfile":
        return <DonorProfileScreen />;
      case "RecipientProfile":
        return <RecipientProfileScreen />;
      case "Matches":
        return <MatchesScreen onOpenMatchDetails={(match) => {
          setSelectedMatch(match);
          setAppScreen("MatchDetails");
        }} />;
      case "MatchDetails":
        return selectedMatch ? <MatchDetailsScreen match={selectedMatch} /> : <MatchesScreen onOpenMatchDetails={(match) => {
          setSelectedMatch(match);
          setAppScreen("MatchDetails");
        }} />;
      case "Settings":
        return <SettingsScreen />;
      case "Dashboard":
      default:
        return (
          <DashboardScreen
            onOpenMatches={() => setAppScreen("Matches")}
            onOpenProfile={() =>
              setAppScreen(user?.role === "donor" ? "DonorProfile" : "RecipientProfile")
            }
            onOpenSettings={() => setAppScreen("Settings")}
          />
        );
    }
  };

  const handleBack = () => {
    if (appScreen === "MatchDetails") {
      setAppScreen("Matches");
      return;
    }

    setAppScreen("Dashboard");
  };

  if (!bootstrapped) {
    return <SplashScreen />;
  }

  if (!hasCompletedOnboarding) {
    return <OnboardingScreen />;
  }

  if (!user) {
    return authScreen === "Login" ? (
      <LoginScreen onShowRegister={() => setAuthScreen("Register")} />
    ) : (
      <RegisterScreen onShowLogin={() => setAuthScreen("Login")} />
    );
  }

  return (
    <View style={styles.shell}>
      {appScreen !== "Dashboard" ? (
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backLabel}>Back</Text>
          </Pressable>
          <Text style={styles.headerTitle}>
            {titleByScreen[appScreen as Exclude<AppScreen, "Dashboard">]}
          </Text>
        </View>
      ) : null}
      {renderAuthenticatedScreen()}
    </View>
  );
};

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: "#F6F4EE",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
    backgroundColor: "#F6F4EE",
  },
  backButton: {
    borderRadius: 999,
    backgroundColor: "#DCECE3",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  backLabel: {
    color: "#1F5143",
    fontWeight: "700",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#18362D",
  },
});
