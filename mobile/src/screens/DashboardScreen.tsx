import { useEffect, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { donorProfileApi, recipientProfileApi } from "../api/services";
import { AppButton } from "../components/AppButton";
import { ScreenContainer } from "../components/ScreenContainer";
import type { AppStackParamList } from "../navigation/AppNavigator";
import { useAuthStore } from "../store/authStore";

type Props = NativeStackScreenProps<AppStackParamList, "Dashboard">;

export const DashboardScreen = ({ navigation }: Props) => {
  const user = useAuthStore((state) => state.user);
  const isFocused = useIsFocused();
  const [profileState, setProfileState] = useState<"idle" | "loading" | "complete" | "missing">(
    "idle",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        return;
      }

      setProfileState("loading");
      setError("");

      try {
        if (user.role === "donor") {
          await donorProfileApi.getMine();
        } else {
          await recipientProfileApi.getMine();
        }

        setProfileState("complete");
      } catch (loadError) {
        const message =
          loadError instanceof Error ? loadError.message : "Profile is not available yet.";

        if (message.toLowerCase().includes("not found")) {
          setProfileState("missing");
          return;
        }

        setError(message);
        setProfileState("missing");
      }
    };

    if (isFocused) {
      void loadProfile();
    }
  }, [isFocused, user]);

  if (!user) {
    return null;
  }

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Text style={styles.kicker}>{user.role} dashboard</Text>
        <Text style={styles.title}>Welcome, {user.fullName}</Text>
        <Text style={styles.subtitle}>
          Keep your profile updated, generate pre-screening matches, and review the latest
          status.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Profile readiness</Text>
        {profileState === "loading" ? (
          <ActivityIndicator color="#1F6B52" />
        ) : (
          <>
            <Text style={styles.cardBody}>
              {profileState === "complete"
                ? "Your medical profile is complete and ready for matching."
                : "Your profile is still missing. Complete it before generating matches."}
            </Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </>
        )}
      </View>

      <View style={styles.actions}>
        <AppButton
          onPress={() =>
            navigation.navigate(user.role === "donor" ? "DonorProfile" : "RecipientProfile")
          }
          title={profileState === "complete" ? "Edit Profile" : "Create Profile"}
        />
        <AppButton
          onPress={() => navigation.navigate("Matches")}
          title="View Matches"
          variant="secondary"
        />
        <AppButton
          onPress={() => navigation.navigate("Settings")}
          title="Settings"
          variant="secondary"
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  hero: {
    gap: 8,
    borderRadius: 28,
    backgroundColor: "#DCECE3",
    padding: 24,
  },
  kicker: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: "#527367",
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#18362D",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#355349",
  },
  card: {
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    padding: 22,
    gap: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#18362D",
  },
  cardBody: {
    fontSize: 15,
    lineHeight: 22,
    color: "#466257",
  },
  actions: {
    gap: 12,
  },
  error: {
    color: "#9E4A40",
  },
});

