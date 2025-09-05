import { useState } from "react";
import {
  View,
  ScrollView,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Keyboard, TouchableWithoutFeedback } from "react-native";
import { createClient } from "@supabase/supabase-js";
import { Ionicons } from "@expo/vector-icons";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@env";
import { useRouter } from "expo-router";

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function SignUp() {

  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [formErrors, setFormErrors] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    let isValid = true;
    const errors = {
      fullName: "",
      email: "",
      password: "",
    };

    // Validate Full Name
    if (!formData.fullName.trim()) {
      errors.fullName = "Full name is required";
      isValid = false;
    } else if (formData.fullName.trim().length < 2) {
      errors.fullName = "Full name must be at least 2 characters";
      isValid = false;
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      errors.email = "Email is required";
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Please enter a valid email";
      isValid = false;
    }

    // Validate Password
    if (!formData.password) {
      errors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
          },
        },
      });

      if (error) throw error;

      if (user) {
        setSuccess(true);
        setError(null);
        setFormData({ fullName: "", email: "", password: "" });
        setFormErrors({ fullName: "", email: "", password: "" });
      }
    } catch (err) {
      setError(err.message);
      setSuccess(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        {/* 
          <TouchableOpacity
          onPress={() => router.replace("/signin")}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="grey" />
          <Text>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.replace("/")}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="grey" />
          <Text>home</Text>
        </TouchableOpacity> 
          */}

        <View style={styles.formContainer}>
          <Text style={styles.title}>Create your account</Text>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {success && (
            <View style={styles.successContainer}>
              <Text style={styles.successText}>
                Account created successfully! Please check your email for
                verification.
              </Text>
            </View>
          )}

          <View style={styles.inputGroup}>
            <TextInput
              style={[styles.input, formErrors.fullName && styles.inputError]}
              placeholder="Full Name"
              value={formData.fullName}
              onChangeText={(text) => {
                setFormData({ ...formData, fullName: text });
                setFormErrors({ ...formErrors, fullName: "" });
              }}
              autoCapitalize="words"
            />
            {formErrors.fullName ? (
              <Text style={styles.errorText}>{formErrors.fullName}</Text>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <TextInput
              style={[styles.input, formErrors.email && styles.inputError]}
              placeholder="Email"
              value={formData.email}
              onChangeText={(text) => {
                setFormData({ ...formData, email: text });
                setFormErrors({ ...formErrors, email: "" });
              }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {formErrors.email ? (
              <Text style={styles.errorText}>{formErrors.email}</Text>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <View
              style={[
                styles.passwordContainer,
                formErrors.password && styles.inputError,
              ]}
            >
              <TextInput
                style={styles.passwordInput}
                placeholder="Password"
                value={formData.password}
                onChangeText={(text) => {
                  setFormData({ ...formData, password: text });
                  setFormErrors({ ...formErrors, password: "" });
                }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={24}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
            {formErrors.password ? (
              <Text style={styles.errorText}>{formErrors.password}</Text>
            ) : null}
          </View>

          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Create Account</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.verifyuser}>
          After creating your account, please check your email for verification
          to activate your Haalu account. This confirms the email you provided
          belongs to you.
        </Text>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    alignItems: "center",
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  formContainer: {
    width: "100%",
    padding: 20,
    marginTop: "10%",
  },
  title: {
    fontSize: 29,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 2,
    borderColor: "black",
    padding: 15,
    borderRadius: 22,
    fontSize: 16,
  },
  inputError: {
    borderColor: "#DC2626",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "black",
    borderRadius: 22,
  },
  passwordInput: {
    flex: 1,
    padding: 15,
    fontSize: 16,
  },
  eyeIcon: {
    padding: 10,
  },
  button: {
    backgroundColor: "black",
    padding: 15,
    borderRadius: 22,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorContainer: {
    backgroundColor: "#FEE2E2",
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 12,
    marginTop: 5,
  },
  successContainer: {
    backgroundColor: "#D1FAE5",
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
  },
  successText: {
    color: "#059669",
  },
  verifyuser: {
    textAlign: "center",
    width: "90%",
  },
  backButton: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    //borderWidth:1,
    borderColor: "grey",
    width: "30%",
    borderRadius: 22,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignSelf:"flex-start",
    margin:15
  },
});
