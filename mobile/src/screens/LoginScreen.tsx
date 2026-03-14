import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { getErrorMessage } from "../api/client";
import { authApi } from "../api/services";
import { AppButton } from "../components/AppButton";
import { FormField } from "../components/FormField";
import { ScreenContainer } from "../components/ScreenContainer";
import type { AuthStackParamList } from "../navigation/AppNavigator";
import { useAuthStore } from "../store/authStore";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

type LoginValues = {
  email: string;
  password: string;
};

export const LoginScreen = ({ navigation }: Props) => {
  const setSession = useAuthStore((state) => state.setSession);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { control, handleSubmit } = useForm<LoginValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const submit = handleSubmit(async (values) => {
    setLoading(true);
    setError("");

    try {
      const response = await authApi.login(values);
      setSession(response.token, response.user);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  });

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Kidney Donation Matching</Text>
        <Text style={styles.title}>Sign In</Text>
        <Text style={styles.subtitle}>
          Continue to your donor or recipient dashboard and manage your
          pre-screening flow.
        </Text>
      </View>

      <View style={styles.card}>
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <FormField
              autoCapitalize="none"
              keyboardType="email-address"
              label="Email"
              onChangeText={field.onChange}
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <FormField
              autoCapitalize="none"
              label="Password"
              onChangeText={field.onChange}
              secureTextEntry
              value={field.value}
            />
          )}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppButton loading={loading} onPress={submit} title="Login" />
      </View>

      <Pressable
        onPress={() => navigation.navigate("Register")}
        style={styles.linkWrap}
      >
        <Text style={styles.link}>Create a new account</Text>
      </Pressable>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  hero: {
    gap: 8,
    borderRadius: 28,
    backgroundColor: "#E6EFE8",
    padding: 24,
  },
  kicker: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.1,
    color: "#567165",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#18362D",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#476157",
  },
  card: {
    gap: 16,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    padding: 22,
  },
  error: {
    color: "#9E4A40",
    fontWeight: "600",
  },
  linkWrap: {
    alignItems: "center",
    paddingVertical: 8,
  },
  link: {
    color: "#1F6B52",
    fontSize: 15,
    fontWeight: "700",
  },
});
