import type { TextInputProps } from "react-native";
import { StyleSheet, Text, TextInput, View } from "react-native";

type FormInputProps = TextInputProps & {
  label: string;
  error?: string;
  required?: boolean;
};

const FormInput = ({ label, error, required, ...props }: FormInputProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>

      <TextInput
        placeholderTextColor="#94A3B8"
        {...props}
        style={[
          styles.input,
          props.multiline && styles.multiline,
          error && styles.inputError,
        ]}
      />

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
  },

  required: {
    color: "#DC2626",
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1E293B",
    minHeight: 48,
  },

  multiline: {
    minHeight: 120,
    textAlignVertical: "top",
  },

  inputError: {
    borderColor: "#DC2626",
  },

  errorText: {
    color: "#DC2626",
    fontSize: 13,
    marginTop: 5,
  },
});

export default FormInput;
