import { useState } from "react";
import {
  ScrollView,
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { Keyboard, TouchableWithoutFeedback } from "react-native";
import { createClient } from "@supabase/supabase-js";
import { Ionicons } from "@expo/vector-icons";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@env";
import { useRouter } from "expo-router";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function Login() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [formErrors, setFormErrors] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    let isValid = true;
    const errors = {
      email: "",
      password: "",
    };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      errors.email = "Email is required";
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Please enter a valid email";
      isValid = false;
    }

    if (!formData.password) {
      errors.password = "Password is required";
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) throw error;

      if (data.user) {
        setSuccess(true);
        setError(null);
        Alert.alert("Success", "Login successful!");

        // Clear form and navigate after 2 seconds
        setTimeout(() => {
          setFormData({ email: "", password: "" });
          setFormErrors({ email: "", password: "" });
          router.push("/");
        }, 500);
      }
    } catch (err) {
      setSuccess(false);
      setError("Invalid email or password. Please try again.");
      Alert.alert("Error", "Login failed. Please check your credentials.");
    }
  };

  return (
  
      <View style={styles.container}>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Login to get Started</Text>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.inputGroup}>
            <TextInput
              style={[styles.input, formErrors.email && styles.inputError]}
              placeholder="Enter your email address"
              value={formData.email}
              onChangeText={(text) => {
                setFormData({ ...formData, email: text });
                setFormErrors({ ...formErrors, email: "" });
                setError(null);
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
                placeholder="Enter your password"
                value={formData.password}
                onChangeText={(text) => {
                  setFormData({ ...formData, password: text });
                  setFormErrors({ ...formErrors, password: "" });
                  setError(null);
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

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Log In</Text>
          </TouchableOpacity>

          <View style={styles.createAccountContainer}>
            <Text style={styles.createAccountText}>
              Don't have an account? Don't worry.
            </Text>
            <Text style={styles.createAccountText}>
              Just one click create a new account
            </Text>
            <TouchableOpacity
              style={styles.createAccountButton}
              onPress={() => router.push("/signup")}
            >
              <Text style={styles.createAccountButtonText}>Create Account</Text>
            </TouchableOpacity>

            {/*
                 <TouchableOpacity
              style={styles.createAccountButton}
              onPress={() => router.push("/signup")}
            >
              <Text style={styles.createAccountButtonText}>
                Forgot Password
              </Text>
            </TouchableOpacity>
              */}
          </View>
        </View>
      </View>
   
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width:"100%",
    backgroundColor: "white",
  },
  formContainer: {
    padding: 20,
    borderRadius: 10,
  },
  title: {
    fontSize: 29,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#333",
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
  createAccountContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  createAccountText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
  },
  createAccountButton: {
    borderRadius: 20,
    padding: 10,
    paddingHorizontal: 20,
  },
  createAccountButtonText: {
    color: "black",
    fontSize: 16,
    fontWeight: "600",
  },
});
