import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { getErrorMessage } from "../api/client";
import { authApi } from "../api/services";
import { AppButton } from "../components/AppButton";
import { FormField } from "../components/FormField";
import { OptionSelector } from "../components/OptionSelector";
import { ScreenContainer } from "../components/ScreenContainer";
import type { AuthStackParamList } from "../navigation/AppNavigator";
import { useAuthStore } from "../store/authStore";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

type RegisterValues = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  nic: string;
  role: "donor" | "recipient";
  district: string;
};

export const RegisterScreen = ({ navigation }: Props) => {
  const setSession = useAuthStore((state) => state.setSession);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { control, handleSubmit } = useForm<RegisterValues>({
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      phone: "",
      nic: "",
      role: "donor",
      district: "",
    },
  });

  const submit = handleSubmit(async (values) => {
    setLoading(true);
    setError("");

    try {
      const response = await authApi.register(values);
      setSession(response.token, response.user);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  });

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Register as a donor or recipient and continue into the medical profile
          flow.
        </Text>
      </View>

      <View style={styles.card}>
        <Controller
          control={control}
          name="fullName"
          render={({ field }) => (
            <FormField label="Full Name" onChangeText={field.onChange} value={field.value} />
          )}
        />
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
        <Controller
          control={control}
          name="phone"
          render={({ field }) => (
            <FormField
              keyboardType="phone-pad"
              label="Phone Number"
              onChangeText={field.onChange}
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="nic"
          render={({ field }) => (
            <FormField
              autoCapitalize="characters"
              label="NIC"
              onChangeText={field.onChange}
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="district"
          render={({ field }) => (
            <FormField label="District" onChangeText={field.onChange} value={field.value} />
          )}
        />
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <OptionSelector
              label="Register As"
              onChange={(value) => field.onChange(value as RegisterValues["role"])}
              options={["donor", "recipient"]}
              value={field.value}
            />
          )}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppButton loading={loading} onPress={submit} title="Create Account" />
      </View>

      <Pressable onPress={() => navigation.navigate("Login")} style={styles.linkWrap}>
        <Text style={styles.link}>Already have an account?</Text>
      </Pressable>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#18362D",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#4E675D",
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
