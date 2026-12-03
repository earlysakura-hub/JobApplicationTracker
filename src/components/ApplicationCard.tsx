import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Application } from "../storage/applicationStorage";

export const STATUS_COLORS = {
  Applied: "#2563EB",
  Interview: "#D97706",
  Offer: "#16A34A",
  Rejected: "#DC2626",
};

type ApplicationCardProps = {
  application: Application;
  onPress: () => void;
};

const ApplicationCard = ({ application, onPress }: ApplicationCardProps) => {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <Text style={styles.company}>{application.company}</Text>

        <View
          style={[
            styles.badge,
            {
              backgroundColor: STATUS_COLORS[application.status],
            },
          ]}
        >
          <Text style={styles.status}>{application.status}</Text>
        </View>
      </View>

      <Text style={styles.jobTitle}>{application.jobTitle}</Text>

      <Text style={styles.location}>{application.location}</Text>

      <Text style={styles.date}>Applied: {application.dateApplied}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    marginBottom: 12,
  },

  pressed: {
    opacity: 0.7,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },

  company: {
    flex: 1,
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },

  status: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },

  jobTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#334155",
    marginBottom: 6,
  },

  location: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 8,
  },

  date: {
    fontSize: 12,
    color: "#64748B",
  },
});

export default ApplicationCard;
