import { StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { ScreenContainer } from "../components/ScreenContainer";
import { StatusBadge } from "../components/StatusBadge";
import type { AppStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<AppStackParamList, "MatchDetails">;

export const MatchDetailsScreen = ({ route }: Props) => {
  const { match } = route.params;

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <StatusBadge status={match.matchStatus} />
        <Text style={styles.score}>{match.compatibilityScore}/100</Text>
        <Text style={styles.subtitle}>
          Pre-screening score only. Final review belongs to hospitals.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Donor</Text>
        <Text style={styles.rowText}>{match.donor?.name ?? "Unknown donor"}</Text>
        <Text style={styles.rowMeta}>
          {match.donor?.district ?? "Unknown district"} •{" "}
          {match.donor?.bloodGroup ?? "Unknown blood group"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Recipient</Text>
        <Text style={styles.rowText}>{match.recipient?.name ?? "Unknown recipient"}</Text>
        <Text style={styles.rowMeta}>
          {match.recipient?.district ?? "Unknown district"} •{" "}
          {match.recipient?.bloodGroup ?? "Unknown blood group"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Score Explanation</Text>
        <Text style={styles.reason}>{match.matchReason}</Text>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  hero: {
    gap: 10,
    borderRadius: 28,
    backgroundColor: "#15392E",
    padding: 24,
  },
  score: {
    fontSize: 34,
    fontWeight: "800",
    color: "#F7F4EE",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#C4D7CC",
  },
  card: {
    gap: 8,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    padding: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#18362D",
  },
  rowText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#23493C",
  },
  rowMeta: {
    fontSize: 15,
    color: "#60766B",
  },
  reason: {
    fontSize: 15,
    lineHeight: 24,
    color: "#355349",
  },
});

