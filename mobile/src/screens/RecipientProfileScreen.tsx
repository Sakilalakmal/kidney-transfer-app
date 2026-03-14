import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { getErrorMessage } from "../api/client";
import { recipientProfileApi } from "../api/services";
import { AppButton } from "../components/AppButton";
import { FormField } from "../components/FormField";
import { OptionSelector } from "../components/OptionSelector";
import { ScreenContainer } from "../components/ScreenContainer";
import { useAuthStore } from "../store/authStore";

type RecipientFormValues = {
  fullName: string;
  age: string;
  gender: string;
  district: string;
  bloodGroup: "O" | "A" | "B" | "AB";
  urgencyLevel: "critical" | "high" | "medium" | "low";
  hlaData: "high" | "medium" | "low" | "unknown";
  crossmatchStatus: "negative" | "pending" | "positive";
  dialysisStatus: string;
  waitingTimeMonths: string;
  medicalReadinessStatus: "fit" | "pending" | "unfit";
  hospitalName: string;
  phone: string;
};

const defaultValues: RecipientFormValues = {
  fullName: "",
  age: "",
  gender: "female",
  district: "",
  bloodGroup: "A",
  urgencyLevel: "medium",
  hlaData: "medium",
  crossmatchStatus: "pending",
  dialysisStatus: "active",
  waitingTimeMonths: "0",
  medicalReadinessStatus: "fit",
  hospitalName: "",
  phone: "",
};

export const RecipientProfileScreen = () => {
  const user = useAuthStore((state) => state.user);
  const [existingId, setExistingId] = useState<number | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { control, handleSubmit, reset } = useForm<RecipientFormValues>({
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
        const profile = await recipientProfileApi.getMine();
        setExistingId(profile.id);
        reset({
          fullName: profile.fullName,
          age: String(profile.age),
          gender: profile.gender,
          district: profile.district,
          bloodGroup: profile.bloodGroup,
          urgencyLevel: profile.urgencyLevel,
          hlaData: profile.hlaData,
          crossmatchStatus: profile.crossmatchStatus,
          dialysisStatus: profile.dialysisStatus,
          waitingTimeMonths: String(profile.waitingTimeMonths),
          medicalReadinessStatus: profile.medicalReadinessStatus,
          hospitalName: profile.hospitalName,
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
      urgencyLevel: values.urgencyLevel,
      hlaData: values.hlaData,
      crossmatchStatus: values.crossmatchStatus,
      dialysisStatus: values.dialysisStatus.trim(),
      waitingTimeMonths: Number(values.waitingTimeMonths),
      medicalReadinessStatus: values.medicalReadinessStatus,
      hospitalName: values.hospitalName.trim(),
      phone: values.phone.trim(),
    };

    try {
      const profile = existingId
        ? await recipientProfileApi.updateMine(payload)
        : await recipientProfileApi.createMine(payload);

      setExistingId(profile.id);
      setMessage(existingId ? "Recipient profile updated." : "Recipient profile created.");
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
        <Text style={styles.title}>Recipient Profile</Text>
        <Text style={styles.subtitle}>
          Record urgency, readiness, and other screening inputs used in the match score.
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
            onChange={(value) => field.onChange(value as RecipientFormValues["bloodGroup"])}
            options={["O", "A", "B", "AB"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="urgencyLevel"
        render={({ field }) => (
          <OptionSelector
            label="Urgency"
            onChange={(value) => field.onChange(value as RecipientFormValues["urgencyLevel"])}
            options={["critical", "high", "medium", "low"]}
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
            onChange={(value) => field.onChange(value as RecipientFormValues["hlaData"])}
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
            onChange={(value) =>
              field.onChange(value as RecipientFormValues["crossmatchStatus"])
            }
            options={["negative", "pending", "positive"]}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="dialysisStatus"
        render={({ field }) => (
          <FormField label="Dialysis Status" onChangeText={field.onChange} value={field.value} />
        )}
      />
      <Controller
        control={control}
        name="waitingTimeMonths"
        render={({ field }) => (
          <FormField
            keyboardType="numeric"
            label="Waiting Time (Months)"
            onChangeText={field.onChange}
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="medicalReadinessStatus"
        render={({ field }) => (
          <OptionSelector
            label="Medical Readiness"
            onChange={(value) =>
              field.onChange(value as RecipientFormValues["medicalReadinessStatus"])
            }
            options={["fit", "pending", "unfit"]}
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
