import { Stack } from "expo-router";
import { ApplicationProvider } from "../context/ApplicationContext";

const RootLayout = () => {
  return (
    <ApplicationProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#1E3A5F",
          },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: {
            fontWeight: "bold",
          },
          headerBackTitle: "Back",
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Job Application Tracker",
          }}
        />
      </Stack>
    </ApplicationProvider>
  );
};

export default RootLayout;
