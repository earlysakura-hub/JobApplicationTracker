import { zodResolver } from "@hookform/resolvers/zod";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { STATUS_COLORS } from "../components/ApplicationCard";
import FormInput from "../components/FormInput";
import { useApplications } from "../context/ApplicationContext";
import type { ApplicationValues } from "../schemas/applicationSchema";
import { applicationSchema, STATUSES } from "../schemas/applicationSchema";
import type { Application } from "../storage/applicationStorage";

const EMPTY_VALUES: ApplicationValues = {
  company: "",
  jobTitle: "",
  location: "",
  dateApplied: "",
  status: "Applied",
  salaryMin: "",
  salaryMax: "",
  interviewDate: "",
  offerAmount: "",
  contactEmail: "",
  notes: "",
};

const ApplicationForm = ({ application }: { application?: Application }) => {
  const router = useRouter();

  const { addApplication, updateApplication, removeApplication } =
    useApplications();

  const [deleting, setDeleting] = useState(false);
  const [operationError, setOperationError] = useState("");

  const isEditing = application !== undefined;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: application ?? EMPTY_VALUES,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const status = watch("status");
  const offerAmount = watch("offerAmount");
  const busy = isSubmitting || deleting;

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const onSubmit = async (values: ApplicationValues) => {
    setOperationError("");

    try {
      if (application) {
        await updateApplication(application.id, values);
      } else {
        await addApplication(values);
      }

      goBack();
    } catch {
      setOperationError("Unable to save the application. Please try again.");
    }
  };

  const deleteApplication = async () => {
    if (!application) {
      return;
    }

    setDeleting(true);
    setOperationError("");

    try {
      await removeApplication(application.id);
      goBack();
    } catch {
      setOperationError("Unable to delete the application. Please try again.");
      setDeleting(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      "Delete Application",
      "Are you sure you want to delete this application?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void deleteApplication();
          },
        },
      ],
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          {isEditing ? "Edit Application" : "New Application"}
        </Text>

        <Text style={styles.description}>
          Fields marked with * are required.
        </Text>

        <Text style={styles.sectionTitle}>Application Details</Text>

        <Controller
          control={control}
          name="company"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormInput
              label="Company Name"
              placeholder="Enter company name"
              required
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.company?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="jobTitle"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormInput
              label="Job Title"
              placeholder="Enter job title"
              required
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.jobTitle?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormInput
              label="Location"
              placeholder="Calgary or Remote"
              required
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.location?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="dateApplied"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormInput
              label="Date Applied"
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
              required
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.dateApplied?.message}
            />
          )}
        />

        <View style={styles.statusContainer}>
          <Text style={styles.label}>
            Application Status
            <Text style={styles.required}> *</Text>
          </Text>

          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <View
                style={[
                  styles.statusOptions,
                  errors.status && styles.statusError,
                ]}
              >
                {STATUSES.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => field.onChange(item)}
                    disabled={busy}
                    style={[
                      styles.statusButton,
                      field.value === item && {
                        backgroundColor: STATUS_COLORS[item],
                        borderColor: STATUS_COLORS[item],
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        field.value === item && styles.selectedStatusText,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          />

          {errors.status && (
            <Text style={styles.errorText}>{errors.status.message}</Text>
          )}
        </View>

        {status === "Interview" && (
          <Controller
            control={control}
            name="interviewDate"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormInput
                label="Interview Date"
                placeholder="YYYY-MM-DD"
                autoCapitalize="none"
                required
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.interviewDate?.message}
              />
            )}
          />
        )}

        {status !== "Interview" && errors.interviewDate && (
          <View style={styles.warningContainer}>
            <Text style={styles.errorText}>{errors.interviewDate.message}</Text>

            <Pressable
              onPress={() =>
                setValue("interviewDate", "", {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            >
              <Text style={styles.clearText}>Clear Interview Date</Text>
            </Pressable>
          </View>
        )}

        {status === "Offer" && (
          <Controller
            control={control}
            name="offerAmount"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormInput
                label="Offer Amount"
                placeholder="65000"
                keyboardType="number-pad"
                required
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.offerAmount?.message}
              />
            )}
          />
        )}

        {status !== "Offer" && offerAmount !== "" && (
          <View style={styles.warningContainer}>
            <Text style={styles.description}>
              A previous offer amount is still entered.
            </Text>

            {errors.offerAmount && (
              <Text style={styles.errorText}>{errors.offerAmount.message}</Text>
            )}

            <Pressable
              onPress={() =>
                setValue("offerAmount", "", {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            >
              <Text style={styles.clearText}>Clear Offer Amount</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>Salary Information</Text>

        <Controller
          control={control}
          name="salaryMin"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormInput
              label="Minimum Salary"
              placeholder="50000"
              keyboardType="number-pad"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.salaryMin?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="salaryMax"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormInput
              label="Maximum Salary"
              placeholder="80000"
              keyboardType="number-pad"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.salaryMax?.message}
            />
          )}
        />

        <Text style={styles.sectionTitle}>Additional Information</Text>

        <Controller
          control={control}
          name="contactEmail"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormInput
              label="Contact Email"
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.contactEmail?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormInput
              label="Notes"
              placeholder="Enter additional notes"
              multiline
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.notes?.message}
            />
          )}
        />

        <Text style={styles.characterCount}>
          {watch("notes").length}/500 characters
        </Text>

        {operationError !== "" && (
          <Text style={styles.errorText}>{operationError}</Text>
        )}

        <Pressable
          onPress={() => handleSubmit(onSubmit)()}
          disabled={busy}
          style={[styles.saveButton, busy && styles.disabled]}
        >
          <Text style={styles.saveButtonText}>
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Save Application"}
          </Text>
        </Pressable>

        {isEditing && (
          <Pressable
            onPress={confirmDelete}
            disabled={busy}
            style={[styles.deleteButton, busy && styles.disabled]}
          >
            <Text style={styles.deleteButtonText}>
              {deleting ? "Deleting..." : "Delete Application"}
            </Text>
          </Pressable>
        )}

        <Pressable onPress={goBack} disabled={busy} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const ApplicationScreen = () => {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { applications, loading } = useApplications();
  const router = useRouter();

  const application = applications.find((item) => item.id === id);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E3A5F" />
      </View>
    );
  }

  if (id && !application) {
    return (
      <View style={styles.center}>
        <Text style={styles.description}>Application not found.</Text>

        <Pressable onPress={() => router.replace("/")}>
          <Text style={styles.clearText}>Return to Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: id ? "Edit Application" : "Add Application",
        }}
      />

      <ApplicationForm key={id ?? "new"} application={application} />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
  },

  content: {
    padding: 16,
    paddingBottom: 40,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 20,
    marginBottom: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E3A5F",
    marginTop: 20,
    marginBottom: 16,
  },

  statusContainer: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
  },

  required: {
    color: "#DC2626",
  },

  statusOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  statusButton: {
    flexGrow: 1,
    flexBasis: "40%",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingVertical: 12,
  },

  statusText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },

  selectedStatusText: {
    color: "#FFFFFF",
  },

  statusError: {
    borderWidth: 1,
    borderColor: "#DC2626",
    borderRadius: 8,
    padding: 4,
  },

  errorText: {
    fontSize: 13,
    color: "#DC2626",
    marginTop: 5,
  },

  warningContainer: {
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FDBA74",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },

  clearText: {
    color: "#1E3A5F",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 8,
  },

  characterCount: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "right",
    marginTop: -8,
    marginBottom: 16,
  },

  saveButton: {
    backgroundColor: "#1E3A5F",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  deleteButton: {
    backgroundColor: "#DC2626",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  deleteButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  cancelButtonText: {
    fontSize: 16,
    color: "#475569",
    fontWeight: "600",
  },

  disabled: {
    opacity: 0.5,
  },
});

export default ApplicationScreen;
