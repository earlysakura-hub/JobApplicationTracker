import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ApplicationCard, { STATUS_COLORS } from "../components/ApplicationCard";
import { useApplications } from "../context/ApplicationContext";
import { STATUSES } from "../schemas/applicationSchema";

type Filter = "All" | "Applied" | "Interview" | "Offer" | "Rejected";

const FILTERS: Filter[] = ["All", ...STATUSES];

const HomeScreen = () => {
  const router = useRouter();
  const { applications, loading } = useApplications();
  const [filter, setFilter] = useState<Filter>("All");

  const filteredApplications = applications
    .filter((application) => filter === "All" || application.status === filter)
    .sort((a, b) => b.dateApplied.localeCompare(a.dateApplied));

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#1E3A5F" />
        <Text style={styles.emptyText}>Loading applications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.summary}>
        <Text style={styles.sectionTitle}>Application Summary</Text>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Applications</Text>
          <Text style={styles.totalNumber}>{applications.length}</Text>
        </View>

        <View style={styles.stats}>
          {STATUSES.map((status) => (
            <View key={status} style={styles.statItem}>
              <Text
                style={[styles.statNumber, { color: STATUS_COLORS[status] }]}
              >
                {
                  applications.filter(
                    (application) => application.status === status,
                  ).length
                }
              </Text>

              <Text style={styles.statLabel}>{status}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.filterButton,
                filter === item && styles.selectedFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item && styles.selectedFilterText,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Applications</Text>

        <Text style={styles.resultCount}>
          {filteredApplications.length} results
        </Text>
      </View>

      <FlatList
        data={filteredApplications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ApplicationCard
            application={item}
            onPress={() =>
              router.push({
                pathname: "/application",
                params: { id: item.id },
              })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {applications.length === 0
                ? "No applications yet"
                : "No matching applications"}
            </Text>

            <Text style={styles.emptyText}>
              {applications.length === 0
                ? "Tap Add Application to create your first record."
                : "Try selecting a different status."}
            </Text>
          </View>
        }
      />

      <Pressable
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        onPress={() => router.push("/application")}
      >
        <Text style={styles.addButtonText}>+ Add Application</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    padding: 16,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F1F5F9",
  },

  summary: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 16,
  },

  totalLabel: {
    fontSize: 15,
    color: "#475569",
  },

  totalNumber: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1E3A5F",
  },

  stats: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 16,
  },

  statItem: {
    flex: 1,
    alignItems: "center",
  },

  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
  },

  statLabel: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },

  filterSection: {
    marginBottom: 16,
  },

  filters: {
    gap: 8,
  },

  filterButton: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  selectedFilter: {
    backgroundColor: "#1E3A5F",
    borderColor: "#1E3A5F",
  },

  filterText: {
    color: "#475569",
    fontSize: 14,
    fontWeight: "500",
  },

  selectedFilterText: {
    color: "#FFFFFF",
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  resultCount: {
    color: "#64748B",
    fontSize: 13,
  },

  list: {
    flexGrow: 1,
    paddingBottom: 12,
  },

  empty: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 16,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 8,
  },

  emptyText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 22,
  },

  addButton: {
    backgroundColor: "#1E3A5F",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },

  addButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  pressed: {
    opacity: 0.7,
  },
});

export default HomeScreen;
