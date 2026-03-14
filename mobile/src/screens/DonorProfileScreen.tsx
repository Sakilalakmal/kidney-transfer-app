import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { getErrorMessage } from "../api/client";
import { donorProfileApi } from "../api/services";
import { AppButton } from "../components/AppButton";
import { FormField } from "../components/FormField";
import { OptionSelector } from "../components/OptionSelector";
import { ScreenContainer } from "../components/ScreenContainer";
import { useAuthStore } from "../store/authStore";

type DonorFormValues = {
  fullName: string;
  age: string;
  gender: string;
  district: string;
  bloodGroup: "O" | "A" | "B" | "AB";
  donorType: string;
  healthStatus: "excellent" | "good" | "fair" | "poor" | "unfit";
  hlaData: "high" | "medium" | "low" | "unknown";
  crossmatchStatus: "negative" | "pending" | "positive";
  kidneyFunctionStatus: string;
  infectionScreeningStatus: string;
  consentStatus: "true" | "false";
  hospitalName: string;
  availabilityStatus: "available" | "pending" | "unavailable";
  phone: string;
};

const defaultValues: DonorFormValues = {
  fullName: "",
  age: "",
  gender: "male",
  district: "",
  bloodGroup: "O",
  donorType: "living_related",
  healthStatus: "good",
  hlaData: "medium",
  crossmatchStatus: "negative",
  kidneyFunctionStatus: "normal",
  infectionScreeningStatus: "clear",
  consentStatus: "true",
  hospitalName: "",
  availabilityStatus: "available",
  phone: "",
};

export const DonorProfileScreen = () => {
  const user = useAuthStore((state) => state.user);
  const [existingId, setExistingId] = useState<number | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { control, handleSubmit, reset } = useForm<DonorFormValues>({
    defaultValues: {
      ...defaultValues,
      fullName: user?.fullName ?? "",
      district: user?.district ?? "",
      phone: user?.phone ?? "",
    },
  });

  useEffect(() => {
    const load = async () => {
      setLoadingProfile(true);
      setError("");

      try {
        const profile = await donorProfileApi.getMine();
        setExistingId(profile.id);
        reset({
          fullName: profile.fullName,
          age: String(profile.age),
          gender: profile.gender,
          district: profile.district,
          bloodGroup: profile.bloodGroup,
          donorType: profile.donorType,
          healthStatus: profile.healthStatus,
          hlaData: profile.hlaData,
          crossmatchStatus: profile.crossmatchStatus,
          kidneyFunctionStatus: profile.kidneyFunctionStatus,
          infectionScreeningStatus: profile.infectionScreeningStatus,
          consentStatus: profile.consentStatus ? "true" : "false",
          hospitalName: profile.hospitalName,
          availabilityStatus: profile.availabilityStatus,
          phone: profile.phone,
        });
      } catch (loadError) {
        setExistingId(null);
        const messageText = getErrorMessage(loadError);

        if (!messageText.toLowerCase().includes("not found")) {
          setError(messageText);
        }
      } finally {
        setLoadingProfile(false);
      }
    };

    void load();
  }, [reset]);

  const submit = handleSubmit(async (values) => {
    setSubmitting(true);
    setMessage("");
    setError("");

    const payload = {
      fullName: values.fullName.trim(),
      age: Number(values.age),
      gender: values.gender,
      district: values.district.trim(),
      bloodGroup: values.bloodGroup,
      donorType: values.donorType.trim(),
      healthStatus: values.healthStatus,
      hlaData: values.hlaData,
      crossmatchStatus: values.crossmatchStatus,
      kidneyFunctionStatus: values.kidneyFunctionStatus.trim(),
      infectionScreeningStatus: values.infectionScreeningStatus.trim(),
      consentStatus: values.consentStatus === "true",
      hospitalName: values.hospitalName.trim(),
      availabilityStatus: values.availabilityStatus,
      phone: values.phone.trim(),
    };

    try {
      const profile = existingId
        ? await donorProfileApi.updateMine(payload)
        : await donorProfileApi.createMine(payload);

      setExistingId(profile.id);
      setMessage(existingId ? "Donor profile updated." : "Donor profile created.");
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  });

  if (loadingProfile) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator color="#1F6B52" size="large" />
      </View>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Donor Profile</Text>
        <Text style={styles.subtitle}>
          Keep this profile medically useful but simple enough for MVP screening.
        </Text>
      </View>

      {message ? <Text style={styles.success}>{message}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Controller
        control={control}
        name="fullName"
        render={({ field }) => (
          <FormField label="Full Name" onChangeText={field.onChange} value={field.value} />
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
        name="district"
        render={({ field }) => (
          <FormField label="District" onChangeText={field.onChange} value={field.value} />
        )}
      />
      <Controller
        control={control}
        name="age"
        render={({ field }) => (
          <FormField
            keyboardType="numeric"
            label="Age"
            onChangeText={field.onChange}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="gender"
        render={({ field }) => (
          <OptionSelector
            label="Gender"
            onChange={field.onChange}
            options={["male", "female"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="bloodGroup"
        render={({ field }) => (
          <OptionSelector
            label="Blood Group"
            onChange={(value) => field.onChange(value as DonorFormValues["bloodGroup"])}
            options={["O", "A", "B", "AB"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="donorType"
        render={({ field }) => (
          <OptionSelector
            label="Donor Type"
            onChange={field.onChange}
            options={["living_related", "living_unrelated"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="healthStatus"
        render={({ field }) => (
          <OptionSelector
            label="Health Status"
            onChange={(value) => field.onChange(value as DonorFormValues["healthStatus"])}
            options={["excellent", "good", "fair", "poor", "unfit"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="hlaData"
        render={({ field }) => (
          <OptionSelector
            label="HLA Match Data"
            onChange={(value) => field.onChange(value as DonorFormValues["hlaData"])}
            options={["high", "medium", "low", "unknown"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="crossmatchStatus"
        render={({ field }) => (
          <OptionSelector
            label="Crossmatch Status"
            onChange={(value) => field.onChange(value as DonorFormValues["crossmatchStatus"])}
            options={["negative", "pending", "positive"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="kidneyFunctionStatus"
        render={({ field }) => (
          <FormField
            label="Kidney Function Status"
            onChangeText={field.onChange}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="infectionScreeningStatus"
        render={({ field }) => (
          <FormField
            label="Infection Screening Status"
            onChangeText={field.onChange}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="consentStatus"
        render={({ field }) => (
          <OptionSelector
            label="Consent Status"
            onChange={(value) => field.onChange(value as DonorFormValues["consentStatus"])}
            options={["true", "false"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="hospitalName"
        render={({ field }) => (
          <FormField label="Hospital Name" onChangeText={field.onChange} value={field.value} />
        )}
      />
      <Controller
        control={control}
        name="availabilityStatus"
        render={({ field }) => (
          <OptionSelector
            label="Availability"
            onChange={(value) =>
              field.onChange(value as DonorFormValues["availabilityStatus"])
            }
            options={["available", "pending", "unavailable"]}
            value={field.value}
          />
        )}
      />

      <AppButton
        loading={submitting}
        onPress={submit}
        title={existingId ? "Update Profile" : "Create Profile"}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F6F4EE",
  },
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
  success: {
    color: "#0F6A3D",
    fontWeight: "600",
  },
  error: {
    color: "#9E4A40",
    fontWeight: "600",
  },
});

