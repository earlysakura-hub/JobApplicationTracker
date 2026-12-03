import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ApplicationValues } from "../schemas/applicationSchema";

export type Application = ApplicationValues & {
  id: string;
};

const STORAGE_KEY = "job_applications";

export const loadApplications = async (): Promise<Application[]> => {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      return [];
    }

    const data = JSON.parse(saved);

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Failed to load applications:", error);
    return [];
  }
};

export const saveApplications = async (
  applications: Application[],
): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
};
