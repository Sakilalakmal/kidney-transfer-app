import { StyleSheet, Text, View } from "react-native";

import { API_BASE_URL } from "../constants/api";
import { AppButton } from "../components/AppButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { useAuthStore } from "../store/authStore";

export const SettingsScreen = () => {
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return null;
  }

  return (
    <ScreenContainer>
      <View style={styles.card}>
        <Text style={styles.title}>Account</Text>
        <Text style={styles.line}>{user.fullName}</Text>
        <Text style={styles.meta}>{user.email}</Text>
        <Text style={styles.meta}>
          {user.role} • {user.district}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>API</Text>
        <Text style={styles.meta}>{API_BASE_URL}</Text>
        <Text style={styles.help}>
          Android emulator uses `10.0.2.2`. iOS simulator and web use `localhost`.
        </Text>
      </View>

      <AppButton onPress={logout} title="Logout" />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: 8,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    padding: 22,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#18362D",
  },
  line: {
    fontSize: 16,
    fontWeight: "700",
    color: "#23493C",
  },
  meta: {
    fontSize: 15,
    color: "#4E675D",
  },
  help: {
    fontSize: 14,
    lineHeight: 21,
    color: "#60766B",
  },
});
