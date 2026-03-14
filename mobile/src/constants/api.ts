import { Platform } from "react-native";

export const API_BASE_URL = Platform.select({
  android: "http://10.0.2.2:4000/api",
  default: "http://localhost:4000/api",
}) as string;

