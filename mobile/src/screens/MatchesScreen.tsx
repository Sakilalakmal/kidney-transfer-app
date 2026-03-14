import { useEffect, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { getErrorMessage } from "../api/client";
import { matchApi } from "../api/services";
import { AppButton } from "../components/AppButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { StatusBadge } from "../components/StatusBadge";
import type { AppStackParamList } from "../navigation/AppNavigator";
import type { MatchItem } from "../types/api";

type Props = NativeStackScreenProps<AppStackParamList, "Matches">;

export const MatchesScreen = ({ navigation }: Props) => {
  const isFocused = useIsFocused();
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const loadMatches = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await matchApi.listMine();
      setMatches(response.matches);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      void loadMatches();
    }
  }, [isFocused]);

  const generateMatches = async () => {
    setGenerating(true);
    setError("");

    try {
      const response = await matchApi.generate();
      setMatches(response.matches);
    } catch (generateError) {
      setError(getErrorMessage(generateError));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Matches</Text>
        <Text style={styles.subtitle}>
          Generate the latest pre-screening results and inspect the reasons behind each
          score.
        </Text>
      </View>

      <AppButton loading={generating} onPress={generateMatches} title="Generate Matches" />

      {loading ? <Text style={styles.meta}>Loading matches...</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {matches.length === 0 && !loading ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No matches yet</Text>
          <Text style={styles.emptyText}>
            Complete both donor and recipient profiles, then generate matches here.
          </Text>
        </View>
      ) : null}

      {matches.map((match, index) => (
        <Pressable
          key={`${match.id ?? "generated"}-${index}`}
          onPress={() => navigation.navigate("MatchDetails", { match })}
          style={styles.card}
        >
          <View style={styles.cardTop}>
            <StatusBadge status={match.matchStatus} />
            <Text style={styles.score}>{match.compatibilityScore}/100</Text>
          </View>
          <Text style={styles.cardTitle}>
            {match.donor?.name ?? "Donor"} to {match.recipient?.name ?? "Recipient"}
          </Text>
          <Text style={styles.cardMeta}>
            {match.donor?.district ?? "Unknown"} {"->"}{" "}
            {match.recipient?.district ?? "Unknown"}
          </Text>
          <Text numberOfLines={3} style={styles.reason}>
            {match.matchReason}
          </Text>
        </Pressable>
      ))}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#18362D",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#4E675D",
  },
  meta: {
    color: "#4E675D",
  },
  error: {
    color: "#9E4A40",
    fontWeight: "600",
  },
  empty: {
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    padding: 24,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#23493C",
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: "#5D7469",
  },
  card: {
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    padding: 20,
    gap: 10,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  score: {
    fontSize: 16,
    fontWeight: "800",
    color: "#18362D",
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#23493C",
  },
  cardMeta: {
    color: "#5E756B",
  },
  reason: {
    fontSize: 14,
    lineHeight: 21,
    color: "#476157",
  },
});
