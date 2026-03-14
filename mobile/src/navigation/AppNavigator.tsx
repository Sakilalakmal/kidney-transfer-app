import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useAuthStore } from "../store/authStore";
import type { MatchItem } from "../types/api";
import { DashboardScreen } from "../screens/DashboardScreen";
import { DonorProfileScreen } from "../screens/DonorProfileScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { MatchDetailsScreen } from "../screens/MatchDetailsScreen";
import { MatchesScreen } from "../screens/MatchesScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { RecipientProfileScreen } from "../screens/RecipientProfileScreen";
import { RegisterScreen } from "../screens/RegisterScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { SplashScreen } from "../screens/SplashScreen";

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppStackParamList = {
  Dashboard: undefined;
  DonorProfile: undefined;
  RecipientProfile: undefined;
  Matches: undefined;
  MatchDetails: { match: MatchItem };
  Settings: undefined;
};

type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
  DonorProfile: undefined;
  RecipientProfile: undefined;
  Matches: undefined;
  MatchDetails: { match: MatchItem };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  const bootstrapped = useAuthStore((state) => state.bootstrapped);
  const hasCompletedOnboarding = useAuthStore((state) => state.hasCompletedOnboarding);
  const user = useAuthStore((state) => state.user);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: "#F6F4EE",
        },
        contentStyle: {
          backgroundColor: "#F6F4EE",
        },
      }}
    >
      {!bootstrapped ? (
        <Stack.Screen
          component={SplashScreen}
          name="Splash"
          options={{ headerShown: false }}
        />
      ) : !hasCompletedOnboarding ? (
        <Stack.Screen
          component={OnboardingScreen}
          name="Onboarding"
          options={{ headerShown: false }}
        />
      ) : !user ? (
        <>
          <Stack.Screen
            component={LoginScreen}
            name="Login"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            component={RegisterScreen}
            name="Register"
            options={{ title: "Register" }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            component={DashboardScreen}
            name="Dashboard"
            options={{ title: "Dashboard" }}
          />
          <Stack.Screen
            component={DonorProfileScreen}
            name="DonorProfile"
            options={{ title: "Donor Profile" }}
          />
          <Stack.Screen
            component={RecipientProfileScreen}
            name="RecipientProfile"
            options={{ title: "Recipient Profile" }}
          />
          <Stack.Screen
            component={MatchesScreen}
            name="Matches"
            options={{ title: "Matches" }}
          />
          <Stack.Screen
            component={MatchDetailsScreen}
            name="MatchDetails"
            options={{ title: "Match Details" }}
          />
          <Stack.Screen
            component={SettingsScreen}
            name="Settings"
            options={{ title: "Settings" }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};
