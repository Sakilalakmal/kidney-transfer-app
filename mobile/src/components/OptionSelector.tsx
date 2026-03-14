import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
};

export const OptionSelector = ({ label, options, value, onChange }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map((option) => {
          const selected = option === value;

          return (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              style={[styles.option, selected ? styles.selected : null]}
            >
              <Text style={[styles.optionLabel, selected ? styles.selectedLabel : null]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#26463A",
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  option: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D7E4DC",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  selected: {
    backgroundColor: "#1F6B52",
    borderColor: "#1F6B52",
  },
  optionLabel: {
    color: "#26463A",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  selectedLabel: {
    color: "#F7F4EE",
  },
});

