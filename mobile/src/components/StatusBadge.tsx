import { StyleSheet, Text, View } from "react-native";

type Props = {
  status: string;
};

const getPalette = (status: string) => {
  switch (status) {
    case "strong_match":
      return { backgroundColor: "#D9F5E4", color: "#13653D" };
    case "good_match":
      return { backgroundColor: "#E4F0FF", color: "#23549D" };
    case "possible_match":
      return { backgroundColor: "#FFF1D8", color: "#8C5A08" };
    case "weak_match":
      return { backgroundColor: "#F6E2DE", color: "#8B4338" };
    case "not_eligible":
      return { backgroundColor: "#F1D8D7", color: "#8A2C2C" };
    default:
      return { backgroundColor: "#E8ECEA", color: "#365047" };
  }
};

export const StatusBadge = ({ status }: Props) => {
  const palette = getPalette(status);

  return (
    <View style={[styles.badge, { backgroundColor: palette.backgroundColor }]}>
      <Text style={[styles.label, { color: palette.color }]}>
        {status.replaceAll("_", " ")}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
});
